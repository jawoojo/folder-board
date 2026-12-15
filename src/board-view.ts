// [ID 6.5] 2D 네이티브 폴더 탐색기 워크스페이스 뷰 (FolderBoardView extends ItemView)
// -> 2/3/4열 그리드 + 세로 펼침(가로 스크롤) 모드, DOM 파괴 없는 인플레이스 포커스 갱신(테마 깜빡임 방지),
// -> 예비 포커싱(밝은 테두리) + Shift 다중 선택 + Cmd+방향키 들고 이동(키 떼면 드롭)을 구현함.
import {
  EventRef,
  FileView,
  ItemView,
  MarkdownView,
  Menu,
  Notice,
  Platform,
  Scope,
  TAbstractFile,
  TFile,
  TFolder,
  WorkspaceLeaf,
  getIcon,
  normalizePath,
  setIcon
} from "obsidian";
import { i18n } from "./i18n";
import {
  PlainTextFileView,
  VIEW_TYPE_PLAIN_TEXT,
  VIEW_TYPE_UNSUPPORTED_PREVIEW,
  resolveFileOpenStrategy
} from "./file-preview-views";
import type FolderBoardPlugin from "./main";
import { NamePromptModal } from "./name-modal";
import { StartupCommandSuggestModal, StartupNoteSuggestModal } from "./settings";
import { ShortcutHelpModal } from "./shortcuts";
import {
  applyNativeDecoration,
  getFileByPath,
  getFolderByPath,
  invalidateNativeIconCache,
  openNativeFileMenu,
  reconcileRowPseudoIcons
} from "./native-sync";
import {
  HIGHLIGHT_COLORS,
  RECENT_CARD_ORDER_KEY,
  ROOT_CARD_ORDER_KEY,
  areFlowWindowSizeConfigsEqual,
  type BoardCardModel,
  type BoardUndoEntry,
  type CardTreeItem,
  type FlowWindowSizeConfig,
  type FlowWindowSizeSpec,
  type HighlightColor,
  type LayoutColumns,
  type MoveUndoEntry,
  type SortMode
} from "./types";

export const VIEW_TYPE_FOLDER_BOARD = "folder-board-view";
const DRAG_MIME = "application/x-obsidian-folder-board";
const CARD_REORDER_MIME = "application/x-obsidian-folder-board-card";
const CARD_HEADER_KEY = "__card_header__";
const FLOW_WINDOW_SIZE = 15;
const CARD_PAGE_JUMP_STEP = 15;
const FLOW_MAX_DRAG_ROWS = 200;
const FLOW_COL_GAP = 12;
const FLOW_CARD_GAP = 8;
const FLOW_FOOTER_HEIGHT = 21;
const FLOW_FOOTER_BASE_MARGIN_TOP = 2;
const FLOW_MIN_CUSTOM_COL_RATIO = 0.15;
const FLOW_MAX_CUSTOM_COL_RATIO = 8.0;
const FLOW_CANVAS_PAD_LEFT = 14;
const FLOW_COL_MIN_WIDTH = 180;
const FLOW_COL_MAX_WIDTH = 560;
const GRID_GAP = 10;
const GRID_CANVAS_PAD_X = 28;
const GRID_CANVAS_PAD_Y = 24;
const GRID_MIN_COLS = 1;
const GRID_MAX_COLS = 6;
const GRID_CARD_MIN_WIDTH = 160;
const GRID_CARD_MIN_HEIGHT = 150;
const GRID_ROW_UNITS_TOTAL = 12;
const GRID_ROW_SNAP_UNITS = [3, 4, 6, 8, 9, 12] as const;
const QL_SPLIT_MIN_RATIO = 0.18;
const QL_SPLIT_MAX_RATIO = 0.75;
// [ID 6.5.103] 다중 삭제 병렬 청크 크기 -> Windows Shell COM 휴지통 과부하 없이 직렬 지연을 단축함.
const DELETE_BATCH_CONCURRENCY = 5;
// [ID 6.5.104] 네이티브 탐색기 스타일 폴더 접기·펼치기 높이 슬라이드 상수 및 Flow 다단 튕김 방지 한계치
const SLIDE_EXPAND_DURATION_MS = 180;
const SLIDE_COLLAPSE_DURATION_MS = 175;
const SLIDE_FALLBACK_DURATION_MS = 125;
const SLIDE_MAX_ROWS = 60;
const SLIDE_MAX_FLOW_HEIGHT_PX = 1000;
const SLIDE_MAX_VISUAL_HEIGHT_PX = 480;
// [ID 6.5.106] Excalidraw·Canvas·React 기반 뷰어의 비동기 마운트 포커스 탈취 방어 창(ms) 및 회수 상한
const QUICK_EDIT_FOCUS_GUARD_MS = 1200;
const QUICK_EDIT_FOCUS_GUARD_MAX_RECLAIMS = 6;

interface WorkspaceSplitNodeLike {
  dimension?: number;
  setDimension?: (dim: number) => void;
  containerEl?: HTMLElement;
  children?: WorkspaceSplitNodeLike[];
  parent?: {
    children?: WorkspaceSplitNodeLike[];
    recomputeChildrenDimensions?: () => void;
  };
}

interface FolderBoardViewState {
  folderPath?: string;
  focusedCardIndex?: number;
  focusedItemKey?: string | null;
  quickEditLeafId?: string | null;
}

// [ID 6.5.109] Flow 열 양자화 높이 및 상·하단 크롬 분리 메트릭 (1/3·1/2·1열·수동 colRatio·고아 푸터 회피 공용)
interface FlowColumnMetrics {
  rowH: number;
  topChrome: number;
  bottomChrome: number;
  totalChrome: number;
  flowH: number;
  fullColRows: number;
  firstColRows: number;
  midColRows: number;
  lastColRows: number;
}

// [ID 6.5.95] 옵시디언 워크스페이스 Leaf 영속 ID 추출 (재시작 후 기존 우측 편집창 재연결용)
function getWorkspaceLeafId(leaf: WorkspaceLeaf | null | undefined): string | null {
  const id = (leaf as unknown as { id?: unknown } | null | undefined)?.id;
  return typeof id === "string" && id.length > 0 ? id : null;
}

// [ID 6.5.9] 옵시디언 루트 경로("/") 정규화
// -> Obsidian의 Vault Root는 path가 "/"이므로 ""로 통일해 브레드크럼 빈 세그먼트(> >)와 루트 이동 불일치를 방지함.
function normalizeFolderRef(folder: TFolder | null | undefined): string {
  if (!folder || folder.isRoot() || folder.path === "/") return "";
  return folder.path;
}

// [ID 6.5.85] OS별 주 보조키(macOS: ⌘ 단독, Windows/Linux: Ctrl 단독) 엄격 판별
// -> macOS에서 Ctrl이 섞인 시스템 단축키(Ctrl+⌘+F 전체화면, Ctrl+⌘+Space 이모지 등)와 사용자 커스텀 Ctrl 단축키를 절대 가로채지 않음.
function isPrimaryMod(e: KeyboardEvent | MouseEvent): boolean {
  return Platform.isMacOS ? e.metaKey && !e.ctrlKey : e.ctrlKey && !e.metaKey;
}

function hasForeignMod(e: KeyboardEvent): boolean {
  return Platform.isMacOS ? e.ctrlKey : e.metaKey;
}

function normalizeFolderStr(path: string | null | undefined): string {
  if (!path || path === "/") return "";
  return path.replace(/^\/+|\/+$/g, "");
}

function getParentFolderPath(path: string): string {
  const clean = normalizeFolderStr(path);
  const slashIdx = clean.lastIndexOf("/");
  return slashIdx >= 0 ? clean.slice(0, slashIdx) : "";
}

// [ID 6.5.79] 일반 파일 키("file:...")와 최근 파일 카드 가상 키("recent:...")에서 실제 볼트 경로 추출
function extractFilePathFromKey(key: string | null | undefined): string | null {
  if (!key) return null;
  if (key.startsWith("file:")) return key.slice(5);
  if (key.startsWith("recent:")) return key.slice(7);
  return null;
}

export class FolderBoardView extends ItemView {
  // [ID 6.5.15] 옵시디언 기본 뒤로가기(History) 활성화
  // -> navigation = true로 설정해야 노트 진입 후 뒤로가기(Cmd+Opt+Left / 마우스 뒤로가기)로 폴더 보드로 즉시 복귀할 수 있음.
  navigation = true;

  private plugin: FolderBoardPlugin;
  private currentFolderPath = "";
  private searchQuery = "";
  private focusedCardIndex = 0;
  private focusedItemKey: string | null = null;
  // [ID 6.5.10] 예비 포커싱(커서)과 다중 선택 분리
  // -> 단일 이동 시엔 밝은 테두리만 움직이고 selectedPaths는 비워 테마의 강렬한 선택 색상(갈색 등)을 방지함.
  private selectedPaths = new Set<string>();
  private selectionAnchorIndex: number | null = null;
  private undoStack: BoardUndoEntry[] = [];
  private quickLookOpen = false;
  private quickLookPath: string | null = null;
  // [ID 6.5.43 / 6.5.95] Space 네이티브 우측 분할 편집기(WorkspaceLeaf 1개 재사용) + 재시작 시 기존 편집창 자동 재연결
  // -> 진짜 옵시디언 MarkdownView 1개만 재사용해 토글 플러그인·라이브 프리뷰를 100% 지원하고, leaf id로 재시작 후에도 기존 분할창을 그대로 이어받음.
  private quickEditLeaf: WorkspaceLeaf | null = null;
  private pendingQuickEditLeafId: string | null = null;
  private splitSaveTimer: number | null = null;
  private splitApplyLockUntil = 0;
  private renderedCards: BoardCardModel[] = [];

  // [ID 6.5.11] Option(Alt)+방향키 들고 이동 & Cmd+C/X/V 복사·잘라내기·붙여넣기 클립보드 상태
  // -> cut은 이동(원본 반투명 표시), copy는 재귀 복제(여러 폴더에 반복 붙여넣기 가능)로 동작함.
  private carryPaths: string[] = [];
  private carryCardIndex = 0;
  private carryTargetFolderPath: string | null = null;
  private carryAnchorY: number | null = null;
  private carryAnchorX: number | null = null;
  private clipboardMode: "cut" | "copy" | null = null;
  private clipboardPaths: string[] = [];

  private activeDragPaths: string[] = [];
  private draggingCardPath: string | null = null;
  private reorderTargetEl: HTMLElement | null = null;
  private reorderPosition: "before" | "after" = "before";
  // [ID 6.5.96] 같은 폴더 내 핀 고정 항목끼리 드래그 순서 변경 하이라이트 상태
  private pinReorderTargetEl: HTMLElement | null = null;
  private pinReorderPosition: "before" | "after" = "before";
  private currentDropEl: HTMLElement | null = null;
  private isSubModalOpen = false;
  private isInlineRenaming = false;
  private renderedSortIcon: string | null = null;
  // [ID 6.5.41] 여러줄 모드 가상 슬라이딩 윈도우 스크롤 오프셋 & 휠 누적기
  // -> overflow: visible을 유지(하단 빈공간 0)하면서도 15개 초과 대용량 폴더 내부를 휠·방향키로 실시간 스크롤함.
  private flowScrollOffsets = new Map<string, number>();
  private flowWheelAccum = new Map<string, number>();
  // [ID 6.5.36] viewScope와 window capture 간 중복 실행 방지용 이벤트 추적기
  // -> e.defaultPrevented 대신 WeakSet을 사용해 옵시디언 기본 핫키(Cmd+D 등)가 preventDefault()를 걸어도 보드 동작이 정상 실행되게 함.
  private handledKeyEvents = new WeakSet<KeyboardEvent>();

  // DOM 레퍼런스
  private shellEl!: HTMLElement;
  private backBtnEl!: HTMLButtonElement;
  private breadcrumbEl!: HTMLElement;
  private searchInputEl!: HTMLInputElement;
  private clearSearchEl!: HTMLElement;
  private layoutBtns: Array<{ value: LayoutColumns; el: HTMLButtonElement }> = [];
  private sortBtnEl!: HTMLButtonElement;
  private folderSortBtnEl!: HTMLButtonElement;
  private batchCardSizeBtnEl!: HTMLButtonElement;
  private flowGuidesBtnEl!: HTMLButtonElement;
  private flowCardBordersBtnEl!: HTMLButtonElement;
  private flowSplitModeBtnEl!: HTMLButtonElement;
  private newNoteBtnEl!: HTMLButtonElement;
  private newFolderBtnEl!: HTMLButtonElement;
  private sidebarAutoCollapseBtnEl!: HTMLButtonElement;
  private pinBtnEl!: HTMLButtonElement;
  private startupBtnEl!: HTMLButtonElement;
  private qlBtnEl!: HTMLButtonElement;
  private canvasEl!: HTMLElement;
  private gridEl!: HTMLElement;
  private colResizersEl!: HTMLElement;
  private flowVertIndicatorEl!: HTMLElement;
  private selectionBarEl!: HTMLElement;
  private selectionCountEl!: HTMLElement;
  private carryPillEl!: HTMLElement;

  private vaultRefs: EventRef[] = [];
  private resizeObserver: ResizeObserver | null = null;
  private flowResizerRaf: number | null = null;
  private flowWheelRaf: number | null = null;
  private flowWheelPendingCards = new Set<number>();
  private flowVertFadeTimer: number | null = null;
  private flowVertActiveCardIdx: number | null = null;
  private flowVertLastColX: number | null = null;
  private hScrollFadeTimer: number | null = null;
  // [ID 6.5.93] 네이티브 CSS Scroll Snap 보조: 마우스 세로 휠/Shift+휠 1열 단위 스텝 상태 + 창 폭 변경 정렬 타이머
  private wheelColAccum = 0;
  private wheelColResetTimer: number | null = null;
  private wheelColCooldownUntil = 0;
  private wheelTargetScroll: number | null = null;
  private wheelTargetValidUntil = 0;
  private resizeSnapTimer: number | null = null;
  private resizeBadgeEl: HTMLElement | null = null;
  private highlightPaletteEl: HTMLElement | null = null;
  private highlightPaletteCleanup: (() => void) | null = null;
  // [ID 6.5.84] 전역 핫키(예: Ctrl+Shift+Enter)로 보드에 방금 복귀했을 때 동일 keydown 이벤트의 보드 관통 실행 차단
  private suppressKeydownUntil = 0;
  private lastCanvasHeight = 0;
  private lastCanvasWidth = 0;
  private cachedFlowRowH = 27;
  private cachedFlowHeaderH = 28;
  // [ID 6.5.32] 뷰 전용 Obsidian Scope -> 옵시디언 글로벌 Cmd+F/A/D 단축키보다 우선해 보드 활성 시 안전하게 가로챔
  private viewScope: Scope | null = null;
  private scopeActive = false;
  private boundKeydown: (e: KeyboardEvent) => void;
  private boundQuickEditEscKeydown: (e: KeyboardEvent) => void;
  private boundKeyup: (e: KeyboardEvent) => void;
  private boundWindowBlur: () => void;
  private boundQuickEditGuardPointerDown: (e: PointerEvent) => void;
  private boundQuickEditGuardFocusIn: (e: FocusEvent) => void;
  private boundDragOver: (e: DragEvent) => void;
  private boundDragLeave: (e: DragEvent) => void;
  private boundDrop: (e: DragEvent) => void;
  private boundDragEnd: () => void;
  private quickEditFocusGuardUntil = 0;
  private quickEditFocusGuardReclaims = 0;
  private refreshTimer: number | null = null;
  private suppressVaultRefresh = false;
  private isBatchDeleting = false;
  private activeSlideCleanups = new Map<number, () => void>();
  private lateIconSyncTimer: number | null = null;
  private recentFilesDirty = false;
  // [ID 6.5.102] 드래그 앤 드롭 확장: 하위 폴더 영역 블록 강조 · 접힌 폴더 자동 펼침(Spring-load) · 카드/보드 가장자리 자동 스크롤
  private currentDropSubfolderKey: string | null = null;
  private highlightedSubfolderRows: HTMLElement[] = [];
  private dragSpringTimer: number | null = null;
  private dragSpringTargetKey: string | null = null;
  private dragScrollRaf: number | null = null;
  private dragScrollLastTs = 0;
  private dragPointerX = 0;
  private dragPointerY = 0;
  private dragCardHoverEl: HTMLElement | null = null;
  private dragEdgeEnteredAt = 0;
  private dragFlowStepAccum = 0;

  constructor(leaf: WorkspaceLeaf, plugin: FolderBoardPlugin) {
    super(leaf);
    this.plugin = plugin;

    this.boundKeydown = this.handleKeydown.bind(this);
    this.boundQuickEditEscKeydown = this.handleQuickEditEscKeydown.bind(this);
    this.boundKeyup = this.handleKeyup.bind(this);
    this.boundWindowBlur = this.cancelCarryMode.bind(this);
    this.boundQuickEditGuardPointerDown = this.handleQuickEditGuardPointerDown.bind(this);
    this.boundQuickEditGuardFocusIn = this.handleQuickEditGuardFocusIn.bind(this);
    this.boundDragOver = this.handleDragOver.bind(this);
    this.boundDragLeave = this.handleDragLeave.bind(this);
    this.boundDrop = this.handleDrop.bind(this);
    this.boundDragEnd = this.handleDragEnd.bind(this);
  }

  getViewType(): string {
    return VIEW_TYPE_FOLDER_BOARD;
  }

  getDisplayText(): string {
    if (!this.currentFolderPath) return "Folder board";
    const parts = this.currentFolderPath.split("/").filter(Boolean);
    return parts[parts.length - 1] || "Folder board";
  }

  getIcon(): string {
    return "layout-grid";
  }

  getState(): Record<string, unknown> {
    const activeQuickId =
      this.quickLookOpen && this.isQuickEditLeafAlive()
        ? getWorkspaceLeafId(this.quickEditLeaf)
        : this.pendingQuickEditLeafId;
    return {
      folderPath: this.currentFolderPath,
      focusedCardIndex: this.focusedCardIndex,
      focusedItemKey: this.focusedItemKey,
      ...(activeQuickId ? { quickEditLeafId: activeQuickId } : {})
    };
  }

  async setState(state: FolderBoardViewState, result: { history: boolean }): Promise<void> {
    if (typeof state?.folderPath === "string") {
      this.currentFolderPath = normalizeFolderStr(state.folderPath);
    }
    if (typeof state?.focusedCardIndex === "number") {
      this.focusedCardIndex = state.focusedCardIndex;
    }
    if (state?.focusedItemKey !== undefined) {
      this.focusedItemKey = state.focusedItemKey;
    }
    if (typeof state?.quickEditLeafId === "string" && state.quickEditLeafId.length > 0) {
      this.pendingQuickEditLeafId = state.quickEditLeafId;
    } else if (state && "quickEditLeafId" in state) {
      this.pendingQuickEditLeafId = null;
    }
    await super.setState(state, result);
    if (this.shellEl) {
      this.renderAll();
      this.tryReattachSavedQuickEditLeaf();
      this.scrollFocusedIntoView();
      window.requestAnimationFrame(() => this.shellEl?.focus());
    }
  }

  setFolderPath(folderPath: string): void {
    this.currentFolderPath = normalizeFolderStr(folderPath);
    this.focusedCardIndex = 0;
    this.focusedItemKey = null;
    this.selectedPaths.clear();
    this.selectionAnchorIndex = null;
    this.renderAll();
    if (this.renderedCards[0]?.items[0]) {
      this.focusCardItem(0, 0);
    }
  }

  refresh(): void {
    if (this.shellEl) this.renderAll();
  }

  getQuickEditLeaf(): WorkspaceLeaf | null {
    return this.isQuickEditLeafAlive() ? this.quickEditLeaf : null;
  }

  private isLeafPinned(): boolean {
    const pinnedProp = (this.leaf as unknown as { pinned?: boolean }).pinned;
    return Boolean(pinnedProp ?? this.leaf.getViewState().pinned);
  }

  syncPinButtonState(): void {
    if (!this.pinBtnEl) return;
    const pinned = this.isLeafPinned();
    this.pinBtnEl.toggleClass("is-active", pinned);
    this.pinBtnEl.setAttr("aria-label", pinned ? i18n.pinTabOnAria() : i18n.pinTabOffAria());
  }

  syncSidebarCollapseButtonState(): void {
    if (!this.sidebarAutoCollapseBtnEl) return;
    const enabled = this.plugin.settings.autoCollapseLeftSidebar;
    this.sidebarAutoCollapseBtnEl.toggleClass("is-active", enabled);
    this.sidebarAutoCollapseBtnEl.setAttr(
      "aria-label",
      enabled ? i18n.autoCollapseSidebarOnAria() : i18n.autoCollapseSidebarOffAria()
    );
  }

  // [ID 6.5.78] 상단 툴바 시작 페이지 버튼 상태 동기화 및 원클릭 메뉴 (설정 탭과 양방향 동기화)
  private resolveCommandLabel(cmdId: string): string {
    if (!cmdId) return "";
    const cmds = (
      this.app as unknown as {
        commands?: { commands?: Record<string, { name?: string }> };
      }
    ).commands;
    return cmds?.commands?.[cmdId]?.name || cmdId;
  }

  syncStartupButtonState(): void {
    if (!this.startupBtnEl) return;
    const s = this.plugin.settings;
    const active = s.startupPageMode !== "none";
    this.startupBtnEl.toggleClass("is-active", active);
    let aria: string;
    if (s.startupPageMode === "folder-board") {
      aria = i18n.startupBtnAriaBoard();
    } else if (s.startupPageMode === "note") {
      aria = i18n.startupBtnAriaNote(s.startupNotePath);
    } else if (s.startupPageMode === "command") {
      aria = i18n.startupBtnAriaCommand(this.resolveCommandLabel(s.startupCommandId));
    } else {
      aria = i18n.startupBtnAriaOff();
    }
    this.startupBtnEl.setAttr("aria-label", aria);
  }

  private openStartupPageMenu(anchorEl: HTMLElement): void {
    const s = this.plugin.settings;
    const menu = new Menu();

    menu.addItem((item) =>
      item
        .setTitle(i18n.settingStartupOptNone())
        .setIcon("x-circle")
        .setChecked(s.startupPageMode === "none")
        .onClick(async () => {
          s.startupPageMode = "none";
          await this.plugin.saveSettings();
          this.plugin.syncOpenBoardStartupState();
        })
    );

    menu.addItem((item) =>
      item
        .setTitle(i18n.settingStartupOptBoard())
        .setIcon("layout-grid")
        .setChecked(s.startupPageMode === "folder-board")
        .onClick(async () => {
          s.startupPageMode = "folder-board";
          await this.plugin.saveSettings();
          this.plugin.syncOpenBoardStartupState();
        })
    );

    menu.addItem((item) =>
      item
        .setTitle(i18n.startupMenuChooseNote(s.startupNotePath))
        .setIcon("file-text")
        .setChecked(s.startupPageMode === "note")
        .onClick(() => {
          this.isSubModalOpen = true;
          this.syncScopeState();
          const modal = new StartupNoteSuggestModal(this.app, (file) => {
            s.startupPageMode = "note";
            s.startupNotePath = file.path;
            void this.plugin.saveSettings().then(() => {
              this.plugin.syncOpenBoardStartupState();
            });
          });
          const origOnClose = modal.onClose.bind(modal);
          modal.onClose = () => {
            origOnClose();
            this.isSubModalOpen = false;
            this.syncScopeState();
            window.requestAnimationFrame(() => this.shellEl?.focus());
          };
          modal.open();
        })
    );

    menu.addItem((item) =>
      item
        .setTitle(i18n.startupMenuChooseCmd(this.resolveCommandLabel(s.startupCommandId)))
        .setIcon("terminal")
        .setChecked(s.startupPageMode === "command")
        .onClick(() => {
          this.isSubModalOpen = true;
          this.syncScopeState();
          const modal = new StartupCommandSuggestModal(this.app, (cmd) => {
            s.startupPageMode = "command";
            s.startupCommandId = cmd.id;
            void this.plugin.saveSettings().then(() => {
              this.plugin.syncOpenBoardStartupState();
            });
          });
          const origOnClose = modal.onClose.bind(modal);
          modal.onClose = () => {
            origOnClose();
            this.isSubModalOpen = false;
            this.syncScopeState();
            window.requestAnimationFrame(() => this.shellEl?.focus());
          };
          modal.open();
        })
    );

    const rect = anchorEl.getBoundingClientRect();
    menu.showAtPosition({ x: Math.round(rect.left), y: Math.round(rect.bottom + 4) });
  }

  // [ID 6.5.70] 언어 설정 변경 시 상단 고정 툴바·검색창·바구니 라벨 즉시 동기화
  syncLocaleLabels(): void {
    this.backBtnEl?.setAttr("aria-label", i18n.parentFolderAria());
    if (this.searchInputEl) this.searchInputEl.placeholder = i18n.searchPlaceholder();
    this.clearSearchEl?.setAttr("aria-label", i18n.clearSearchAria());
    for (const { value, el } of this.layoutBtns) {
      el.setAttr(
        "aria-label",
        value === "flow"
          ? i18n.layoutFlowAria()
          : value === "vertical"
            ? i18n.layoutVerticalAria()
            : i18n.layoutHorizontalAria()
      );
    }
    this.folderSortBtnEl?.setAttr("aria-label", i18n.folderSortAria());
    this.batchCardSizeBtnEl?.setAttr("aria-label", i18n.batchCardSizeAria());
    this.qlBtnEl?.setAttr("aria-label", i18n.quickEditAria());
    this.selectionBarEl?.querySelector<HTMLElement>(".fb-tool-btn")?.setAttr("aria-label", i18n.clearSelectionAria());
    this.renderBreadcrumb();
    this.updateToolbarStates();
    this.renderSelectionBar();
    this.renderCarryPill();
  }

  // [ID 6.5.97] 텍스트 입력창 및 마크다운 편집기(.cm-editor / contenteditable) 키보드 포커스 가드
  // -> 포커스 전환 타이밍이 엇갈리더라도 편집기 내부에서 누른 Ctrl/⌘+C·V·Z·A·B·F 등이 보드로 새지 않도록 100% 양보함.
  private isEditorContentFocused(): boolean {
    const active = document.activeElement;
    if (!active?.instanceOf(HTMLElement)) return false;
    return active.isContentEditable || Boolean(active.closest('[contenteditable="true"], .cm-editor'));
  }

  private isInputFocused(): boolean {
    const active = document.activeElement;
    if (!active?.instanceOf(HTMLElement)) return false;
    return (
      active.isContentEditable ||
      Boolean(active.closest('input, textarea, select, [contenteditable="true"], .cm-editor'))
    );
  }

  private hasSelectedText(): boolean {
    const sel = window.getSelection();
    return Boolean(sel && sel.toString().length > 0);
  }

  private setupViewScope(): void {
    const scope = new Scope(this.app.scope);

    // [ID 6.5.34 / 6.5.85 / 6.5.99] OS 주 보조키(["Mod"] = macOS ⌘ / Windows·Linux Ctrl)만 등록 + 설정창/모달 포커스 누수 원천 차단
    const registerMod = (keys: string[], handler: (evt: KeyboardEvent) => boolean | void) => {
      for (const key of keys) {
        scope.register(["Mod"], key, (evt) => {
          if (hasForeignMod(evt) || !this.isViewActive(evt)) return true;
          return handler(evt);
        });
      }
    };

    // Cmd/Ctrl + F: 보드 검색창 포커스 (마크다운 편집기 본문에 키보드 커서가 있을 때는 노트 내 찾기에 양보)
    registerMod(["f", "ㄹ"], (evt) => {
      if (this.isEditorContentFocused()) return true;
      this.handledKeyEvents.add(evt);
      evt.preventDefault();
      evt.stopImmediatePropagation();
      this.focusSearchBox();
      return false;
    });

    // Cmd/Ctrl + A: 현재 카드 전체 선택
    registerMod(["a", "ㅁ"], (evt) => {
      if (this.isInputFocused()) return true;
      this.handledKeyEvents.add(evt);
      evt.preventDefault();
      evt.stopImmediatePropagation();
      this.selectAllInFocusedCard();
      return false;
    });

    // Cmd/Ctrl + C: 선택/포커스 파일·폴더 복사
    registerMod(["c", "ㅊ"], (evt) => {
      if (this.isInputFocused() || this.hasSelectedText()) return true;
      if (this.copySelectedOrFocused()) {
        this.handledKeyEvents.add(evt);
        evt.preventDefault();
        evt.stopImmediatePropagation();
        return false;
      }
      return true;
    });

    // Cmd/Ctrl + X: 선택/포커스 파일·폴더 잘라내기
    registerMod(["x", "ㅌ"], (evt) => {
      if (this.isInputFocused() || this.hasSelectedText()) return true;
      if (this.cutSelectedOrFocused()) {
        this.handledKeyEvents.add(evt);
        evt.preventDefault();
        evt.stopImmediatePropagation();
        return false;
      }
      return true;
    });

    // Cmd/Ctrl + V: 복사/잘라낸 항목을 현재 포커스 폴더에 붙여넣기
    registerMod(["v", "ㅍ"], (evt) => {
      if (this.isInputFocused()) return true;
      if (this.clipboardPaths.length > 0 && this.clipboardMode) {
        this.handledKeyEvents.add(evt);
        evt.preventDefault();
        evt.stopImmediatePropagation();
        void this.pasteClipboardToFocusedFolder();
        return false;
      }
      return true;
    });

    // [ID 6.5.82] Cmd/Ctrl + Z: 이동 · 형광펜 · 굵게 변경 실행 취소 (Obsidian/Electron 기본 Undo보다 우선 가로챔)
    registerMod(["z", "ㅋ"], (evt) => {
      if (this.isInputFocused() || this.highlightPaletteEl || this.handledKeyEvents.has(evt)) return true;
      if (this.undoStack.length > 0) {
        this.handledKeyEvents.add(evt);
        evt.preventDefault();
        evt.stopImmediatePropagation();
        void this.undoLastMove();
        return false;
      }
      return true;
    });

    // [ID 6.5.81] Cmd/Ctrl + B: 파일·폴더 이름 굵게(Bold) 토글 / Cmd/Ctrl + Shift + H: 형광펜 팔레트(연타 시 최근 색 토글)
    registerMod(["b", "ㅠ"], (evt) => {
      if (this.isInputFocused() || this.handledKeyEvents.has(evt)) return true;
      if (this.getStyleTargetPaths().length > 0) {
        this.handledKeyEvents.add(evt);
        evt.preventDefault();
        evt.stopImmediatePropagation();
        void this.toggleBoldForTargets();
        return false;
      }
      return true;
    });

    for (const key of ["h", "ㅗ"]) {
      scope.register(["Mod", "Shift"], key, (evt) => {
        if (hasForeignMod(evt) || !this.isViewActive(evt) || this.isInputFocused() || this.handledKeyEvents.has(evt)) {
          return true;
        }
        if (this.highlightPaletteEl || this.getStyleTargetPaths().length > 0) {
          this.handledKeyEvents.add(evt);
          evt.preventDefault();
          evt.stopImmediatePropagation();
          this.triggerHighlightShortcut();
          return false;
        }
        return true;
      });
    }

    // [ID 6.5.27 / 6.5.86] Cmd/Ctrl + 방향키(및 Shift+↑↓): 보드 활성 시 옵시디언 글로벌 키맵보다 우선 실행
    // -> e.defaultPrevented 가드 도입 후 글로벌 키맵이 Mod+↑↓를 먼저 소비해 보드 점프가 막히던 문제를 해결함.
    for (const dirKey of ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"] as const) {
      scope.register(["Mod"], dirKey, (evt) => {
        if (
          hasForeignMod(evt) ||
          !this.isViewActive(evt) ||
          this.isInputFocused() ||
          this.highlightPaletteEl ||
          this.handledKeyEvents.has(evt)
        ) {
          return true;
        }
        if (this.renderedCards.length === 0) return true;
        this.handledKeyEvents.add(evt);
        evt.preventDefault();
        evt.stopImmediatePropagation();
        this.handleModArrowJump(dirKey, false);
        return false;
      });
    }
    for (const dirKey of ["ArrowUp", "ArrowDown"] as const) {
      scope.register(["Mod", "Shift"], dirKey, (evt) => {
        if (
          hasForeignMod(evt) ||
          !this.isViewActive(evt) ||
          this.isInputFocused() ||
          this.highlightPaletteEl ||
          this.handledKeyEvents.has(evt)
        ) {
          return true;
        }
        if (this.renderedCards.length === 0) return true;
        this.handledKeyEvents.add(evt);
        evt.preventDefault();
        evt.stopImmediatePropagation();
        this.handleModArrowJump(dirKey, true);
        return false;
      });
    }

    // [ID 6.5.87] F2(이름 바꾸기) · ⌘/Ctrl+⌫·Delete(삭제) · ⌘/Ctrl+Enter(새 탭 열기) · Option/Alt+방향키(들고 이동)도 보드 viewScope에 등록
    // -> 옵시디언 글로벌 키맵(F2, Alt+←/→ 등)이 먼저 소비해 handleKeydown의 e.defaultPrevented에 걸리는 현상 원천 차단.
    const carryDirMap = {
      ArrowLeft: "left",
      ArrowRight: "right",
      ArrowUp: "up",
      ArrowDown: "down"
    } as const;
    for (const dirKey of ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"] as const) {
      scope.register(["Alt"], dirKey, (evt) => {
        if (
          hasForeignMod(evt) ||
          !this.isViewActive(evt) ||
          isPrimaryMod(evt) ||
          evt.shiftKey ||
          this.isInputFocused() ||
          this.highlightPaletteEl ||
          this.handledKeyEvents.has(evt)
        ) {
          return true;
        }
        if (this.renderedCards.length === 0) return true;
        this.handledKeyEvents.add(evt);
        evt.preventDefault();
        evt.stopImmediatePropagation();
        this.beginOrStepCarry(carryDirMap[dirKey]);
        return false;
      });
    }

    scope.register([], "F2", (evt) => {
      if (
        hasForeignMod(evt) ||
        !this.isViewActive(evt) ||
        this.isInputFocused() ||
        this.highlightPaletteEl ||
        this.handledKeyEvents.has(evt)
      ) {
        return true;
      }
      this.handledKeyEvents.add(evt);
      evt.preventDefault();
      evt.stopImmediatePropagation();
      this.renameFocusedItem();
      return false;
    });

    const handleDeleteScope = (evt: KeyboardEvent) => {
      if (
        hasForeignMod(evt) ||
        !this.isViewActive(evt) ||
        this.isInputFocused() ||
        this.highlightPaletteEl ||
        this.handledKeyEvents.has(evt)
      ) {
        return true;
      }
      this.handledKeyEvents.add(evt);
      evt.preventDefault();
      evt.stopImmediatePropagation();
      void this.deleteFocusedOrSelected();
      return false;
    };
    scope.register(["Mod"], "Backspace", handleDeleteScope);
    scope.register([], "Delete", handleDeleteScope);

    scope.register(["Mod"], "Enter", (evt) => {
      if (
        hasForeignMod(evt) ||
        !this.isViewActive(evt) ||
        this.isInputFocused() ||
        this.highlightPaletteEl ||
        this.handledKeyEvents.has(evt)
      ) {
        return true;
      }
      const { item } = this.findFocusedCardAndIndex();
      if (item?.type === "file") {
        const file = getFileByPath(this.app, item.path);
        if (file) {
          this.handledKeyEvents.add(evt);
          evt.preventDefault();
          evt.stopImmediatePropagation();
          void this.openFile(file, true);
          return false;
        }
      }
      return true;
    });

    this.viewScope = scope;
  }

  private isModalOrOverlayOpen(): boolean {
    return Boolean(
      document.querySelector(".modal-container, .modal, .prompt, .menu, .suggestion-container")
    );
  }

  private syncScopeState(): void {
    const shouldBeActive =
      !this.isSubModalOpen &&
      !this.isInlineRenaming &&
      !this.isModalOrOverlayOpen() &&
      this.app.workspace.getActiveViewOfType(FolderBoardView) === this;

    if (shouldBeActive && !this.scopeActive && this.viewScope) {
      this.app.keymap.pushScope(this.viewScope);
      this.scopeActive = true;
    } else if (!shouldBeActive && this.scopeActive && this.viewScope) {
      this.app.keymap.popScope(this.viewScope);
      this.scopeActive = false;
    }
  }

  private openShortcutHelpModal(): void {
    this.isSubModalOpen = true;
    this.syncScopeState();
    const modal = new ShortcutHelpModal(this.app);
    const origOnClose = modal.onClose.bind(modal);
    modal.onClose = () => {
      origOnClose();
      this.isSubModalOpen = false;
      this.syncScopeState();
      window.requestAnimationFrame(() => this.shellEl?.focus());
    };
    modal.open();
  }

  private focusSearchBox(): void {
    this.searchInputEl?.focus();
    this.searchInputEl?.select();
  }

  async onOpen(): Promise<void> {
    this.contentEl.empty();
    this.contentEl.addClass("fb-view-content");

    this.buildShell();
    this.setupViewScope();
    this.bindVaultEvents();
    this.bindInteractionEvents();
    this.renderAll();

    if (!this.findFocusedCardAndIndex().item && this.renderedCards[0]?.items[0]) {
      this.focusCardItem(0, 0);
    }

    if (this.plugin.settings.autoPinTab && !this.isLeafPinned()) {
      this.leaf.setPinned(true);
    }
    this.syncPinButtonState();

    this.syncScopeState();
    // 리로드 직후 이미 활성 탭인 경우 active-leaf-change가 안 뜰 수 있으므로 layoutReady 시점에도 동기화 + 저장된 우측 편집창 재연결
    this.app.workspace.onLayoutReady(() => {
      this.syncScopeState();
      this.tryReattachSavedQuickEditLeaf();
    });
    window.requestAnimationFrame(() => {
      this.tryReattachSavedQuickEditLeaf();
      this.shellEl?.focus();
      this.syncScopeState();
    });
    // [ID 6.5.56] 앱 시작 직후 커뮤니티 아이콘 플러그인이 file-explorer를 뒤늦게 꾸미는 타이밍 보완 (1회 인플레이스 갱신)
    this.lateIconSyncTimer = window.setTimeout(() => {
      this.lateIconSyncTimer = null;
      this.refreshNativeDecorationsInPlace();
    }, 800);
  }

  async onClose(): Promise<void> {
    this.cancelAllCardSlides();
    this.closeHighlightPalette(false);
    this.closeQuickEditLeaf(false, false);
    if (this.scopeActive && this.viewScope) {
      this.app.keymap.popScope(this.viewScope);
      this.scopeActive = false;
    }
    this.viewScope = null;
    this.unbindVaultEvents();
    window.removeEventListener("keydown", this.boundKeydown, true);
    window.removeEventListener("keydown", this.boundQuickEditEscKeydown, true);
    document.removeEventListener("keyup", this.boundKeyup, true);
    window.removeEventListener("blur", this.boundWindowBlur);
    document.removeEventListener("pointerdown", this.boundQuickEditGuardPointerDown, true);
    document.removeEventListener("focusin", this.boundQuickEditGuardFocusIn, true);
    this.contentEl.removeEventListener("dragover", this.boundDragOver);
    this.contentEl.removeEventListener("dragleave", this.boundDragLeave);
    this.contentEl.removeEventListener("drop", this.boundDrop);
    document.removeEventListener("dragend", this.boundDragEnd);

    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    if (this.refreshTimer !== null) {
      window.clearTimeout(this.refreshTimer);
      this.refreshTimer = null;
    }
    if (this.lateIconSyncTimer !== null) {
      window.clearTimeout(this.lateIconSyncTimer);
      this.lateIconSyncTimer = null;
    }
    if (this.splitSaveTimer !== null) {
      window.clearTimeout(this.splitSaveTimer);
      this.splitSaveTimer = null;
    }
    if (this.flowResizerRaf !== null) {
      window.cancelAnimationFrame(this.flowResizerRaf);
      this.flowResizerRaf = null;
    }
    if (this.flowWheelRaf !== null) {
      window.cancelAnimationFrame(this.flowWheelRaf);
      this.flowWheelRaf = null;
    }
    this.flowWheelPendingCards.clear();
    if (this.flowVertFadeTimer !== null) {
      window.clearTimeout(this.flowVertFadeTimer);
      this.flowVertFadeTimer = null;
    }
    if (this.hScrollFadeTimer !== null) {
      window.clearTimeout(this.hScrollFadeTimer);
      this.hScrollFadeTimer = null;
    }
    if (this.wheelColResetTimer !== null) {
      window.clearTimeout(this.wheelColResetTimer);
      this.wheelColResetTimer = null;
    }
    if (this.resizeSnapTimer !== null) {
      window.clearTimeout(this.resizeSnapTimer);
      this.resizeSnapTimer = null;
    }
    this.stopDragAutoScroll();
    this.clearDragSpringTimer();
    this.clearSubfolderDropHighlight();
    this.hideResizeBadge();
    this.contentEl.empty();
  }

  private buildShell(): void {
    this.shellEl = this.contentEl.createDiv({
      cls: "fb-shell",
      attr: { tabindex: "-1" }
    });
    this.shellEl.addEventListener("mousedown", () => this.syncScopeState());
    this.shellEl.addEventListener("focusin", () => this.syncScopeState());

    // 상단 미니멀 툴바
    const header = this.shellEl.createDiv({ cls: "fb-header" });
    const navLeft = header.createDiv({ cls: "fb-nav-left" });

    this.backBtnEl = navLeft.createEl("button", {
      cls: "clickable-icon fb-tool-btn",
      attr: { "aria-label": i18n.parentFolderAria() }
    });
    setIcon(this.backBtnEl, "arrow-left");
    this.backBtnEl.addEventListener("click", () => this.goUp());

    this.breadcrumbEl = navLeft.createDiv({ cls: "fb-breadcrumb" });

    const controls = header.createDiv({ cls: "fb-controls" });

    // 옵시디언 네이티브 검색창
    const searchWrap = controls.createDiv({ cls: "search-input-container fb-search-wrap" });
    this.searchInputEl = searchWrap.createEl("input", {
      type: "search",
      cls: "fb-search-input",
      placeholder: i18n.searchPlaceholder()
    });
    this.clearSearchEl = searchWrap.createDiv({
      cls: "search-input-clear-button is-hidden",
      attr: { "aria-label": i18n.clearSearchAria() }
    });

    this.searchInputEl.addEventListener("input", () => {
      this.searchQuery = this.searchInputEl.value;
      this.clearSearchEl.toggleClass("is-hidden", !this.searchQuery);
      this.renderGridAndHeader();
    });
    this.searchInputEl.addEventListener("keydown", (e) => {
      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.key === "Escape") {
        e.preventDefault();
        this.searchInputEl.blur();
        this.shellEl?.focus();
      } else if (e.key === "ArrowDown" || e.key === "Enter") {
        e.preventDefault();
        this.searchInputEl.blur();
        this.shellEl?.focus();
        if (this.renderedCards[0]?.items[0]) {
          this.focusCardItem(0, 0);
        }
      }
    });
    this.clearSearchEl.addEventListener("click", () => {
      this.searchQuery = "";
      this.searchInputEl.value = "";
      this.clearSearchEl.addClass("is-hidden");
      this.renderGridAndHeader();
    });

    // [ID 6.5.12 / 6.5.99] 3대 레이아웃 세그먼트 (Flow 기본 → Horizontal 가로 → Vertical 세로 순서)
    const colGroup = controls.createDiv({ cls: "fb-segmented" });
    const layoutOptions: Array<{ value: LayoutColumns; label: string; aria: string; icon?: string }> = [
      { value: "flow", label: "", aria: i18n.layoutFlowAria(), icon: "list-tree" },
      { value: "horizontal", label: "", aria: i18n.layoutHorizontalAria(), icon: "columns" },
      { value: "vertical", label: "", aria: i18n.layoutVerticalAria(), icon: "layout-grid" }
    ];

    this.layoutBtns = layoutOptions.map((opt) => {
      const btn = colGroup.createEl("button", {
        cls: "clickable-icon fb-seg-btn",
        text: opt.label,
        attr: { "aria-label": opt.aria }
      });
      if (opt.icon) setIcon(btn, opt.icon);
      btn.addEventListener("click", () => {
        this.plugin.settings.gridCols = opt.value;
        void this.plugin.saveSettings().then(() => {
          this.renderGridAndHeader();
        });
      });
      return { value: opt.value, el: btn };
    });

    // 파일 정렬 토글
    this.sortBtnEl = controls.createEl("button", { cls: "clickable-icon fb-tool-btn" });
    this.sortBtnEl.addEventListener("click", () => {
      this.plugin.settings.sortBy = this.plugin.settings.sortBy === "name" ? "mtime" : "name";
      void this.plugin.saveSettings().then(() => {
        this.renderGridAndHeader();
      });
    });

    // [ID 6.5.66] 현재 레이아웃 모드 폴더 순서 1회 정렬 버튼 (고정 없음 · 정렬 직후 자유 드래그 가능)
    this.folderSortBtnEl = controls.createEl("button", {
      cls: "clickable-icon fb-tool-btn",
      attr: { "aria-label": i18n.folderSortAria() }
    });
    setIcon(
      this.folderSortBtnEl,
      this.pickAvailableIcon(["arrow-down-az", "arrow-down-a-z", "arrow-up-narrow-wide", "sort-asc", "list-ordered"])
    );
    this.folderSortBtnEl.addEventListener("click", () => {
      this.openFolderSortMenu(this.folderSortBtnEl);
    });

    // [ID 6.5.90] 현재 화면 카드 크기 일괄 적용 버튼 (Flow · Vertical · Horizontal 전 모드 지원 + Cmd+Z 실행 취소)
    this.batchCardSizeBtnEl = controls.createEl("button", {
      cls: "clickable-icon fb-tool-btn",
      attr: { "aria-label": i18n.batchCardSizeAria() }
    });
    setIcon(
      this.batchCardSizeBtnEl,
      this.pickAvailableIcon(["scaling", "chevrons-up-down", "move-vertical", "sliders-horizontal"])
    );
    this.batchCardSizeBtnEl.addEventListener("click", () => {
      this.openBatchCardSizeMenu(this.batchCardSizeBtnEl);
    });

    // [ID 6.5.101] 전 모드(Flow · Horizontal · Vertical) 하위 폴더 세로 가이드선 표시(호버·선택 시) 일괄 토글 버튼
    this.flowGuidesBtnEl = controls.createEl("button", {
      cls: "clickable-icon fb-tool-btn",
      attr: { "aria-label": i18n.flowSubfolderGuidesOffAria() }
    });
    setIcon(
      this.flowGuidesBtnEl,
      this.pickAvailableIcon(["indent-increase", "list-indent-increase", "git-branch", "align-left"], "list-tree")
    );
    this.flowGuidesBtnEl.addEventListener("click", () => {
      void this.plugin.setShowFlowSubfolderGuides(!this.plugin.settings.showFlowSubfolderGuides);
    });

    // [ID 6.5.107] Flow 모드 카드 상시 테두리·배경 표시 토글 버튼 (우측 상단 툴바에서 즉시 비교 전환)
    this.flowCardBordersBtnEl = controls.createEl("button", {
      cls: "clickable-icon fb-tool-btn",
      attr: { "aria-label": i18n.flowCardBordersOnAria() }
    });
    setIcon(
      this.flowCardBordersBtnEl,
      this.pickAvailableIcon(["square", "frame", "app-window", "layout-template"], "layout-grid")
    );
    this.flowCardBordersBtnEl.addEventListener("click", () => {
      void this.plugin.setShowFlowCardBorders(!this.plugin.settings.showFlowCardBorders);
    });

    // [ID 6.5.108] Flow 열 분할 스냅 모드 ↔ 자유 너비 모드 비교 토글 버튼 (Flow 모드 전용)
    this.flowSplitModeBtnEl = controls.createEl("button", {
      cls: "clickable-icon fb-tool-btn",
      attr: { "aria-label": i18n.flowSplitModeOnAria(this.plugin.settings.flowCols) }
    });
    setIcon(
      this.flowSplitModeBtnEl,
      this.pickAvailableIcon(["columns-3", "columns-4", "align-horizontal-distribute-center", "move-horizontal"], "sliders-horizontal")
    );
    this.flowSplitModeBtnEl.addEventListener("click", () => {
      void this.plugin.setFlowSplitMode(!this.plugin.settings.flowSplitMode);
    });

    controls.createDiv({ cls: "fb-divider" });

    // 포커싱된 폴더에 새 노트 / 새 폴더 생성
    this.newNoteBtnEl = controls.createEl("button", { cls: "clickable-icon fb-tool-btn" });
    setIcon(this.newNoteBtnEl, "file-plus");
    this.newNoteBtnEl.addEventListener("click", () => this.promptCreateNote());

    this.newFolderBtnEl = controls.createEl("button", { cls: "clickable-icon fb-tool-btn" });
    setIcon(this.newFolderBtnEl, "folder-plus");
    this.newFolderBtnEl.addEventListener("click", () => this.promptCreateFolder());

    controls.createDiv({ cls: "fb-divider" });

    // [ID 6.5.62] 보드 상단 좌측 패널 자동 접기 토글 (설정 탭과 양방향 동기화)
    this.sidebarAutoCollapseBtnEl = controls.createEl("button", {
      cls: "clickable-icon fb-tool-btn",
      attr: { "aria-label": i18n.autoCollapseSidebarAria() }
    });
    setIcon(this.sidebarAutoCollapseBtnEl, "panel-left-close");
    this.sidebarAutoCollapseBtnEl.addEventListener("click", () => {
      void this.plugin.setAutoCollapseLeftSidebar(!this.plugin.settings.autoCollapseLeftSidebar);
    });

    // [ID 6.5.61] 보드 상단 원클릭 탭 고정(Pin) 토글 -> 설정 탭에 가지 않고 즉시 고정/해제 및 설정 기억
    this.pinBtnEl = controls.createEl("button", {
      cls: "clickable-icon fb-tool-btn",
      attr: { "aria-label": i18n.pinTabAria() }
    });
    setIcon(this.pinBtnEl, "pin");
    this.pinBtnEl.addEventListener("click", () => {
      const nextPinned = !this.isLeafPinned();
      this.leaf.setPinned(nextPinned);
      this.plugin.settings.autoPinTab = nextPinned;
      void this.plugin.saveSettings();
      this.syncPinButtonState();
    });

    // [ID 6.5.78] 보드 상단 시작 페이지 원클릭 선택 버튼 (폴더 보드 · 지정 노트 · 타 플러그인 명령어)
    this.startupBtnEl = controls.createEl("button", {
      cls: "clickable-icon fb-tool-btn",
      attr: { "aria-label": i18n.startupBtnAriaOff() }
    });
    setIcon(this.startupBtnEl, this.pickAvailableIcon(["home", "house"], "compass"));
    this.startupBtnEl.addEventListener("click", () => {
      this.openStartupPageMenu(this.startupBtnEl);
    });

    // Quick Edit / Quick Look 토글
    this.qlBtnEl = controls.createEl("button", {
      cls: "clickable-icon fb-tool-btn",
      attr: { "aria-label": i18n.quickEditAria() }
    });
    setIcon(this.qlBtnEl, "panel-right");
    this.qlBtnEl.addEventListener("click", () => {
      this.quickLookOpen = !this.quickLookOpen;
      void this.updateQuickLook();
      this.updateToolbarStates();
    });

    // 메인 바디
    const body = this.shellEl.createDiv({ cls: "fb-body" });
    this.canvasEl = body.createDiv({ cls: "fb-canvas" });
    this.gridEl = this.canvasEl.createDiv({ cls: "fb-grid" });
    this.colResizersEl = this.canvasEl.createDiv({ cls: "fb-col-resizers" });
    this.flowVertIndicatorEl = this.canvasEl.createDiv({ cls: "fb-flow-vscroll-indicator" });

    // [ID 6.5.68 / 6.5.99] 스크롤 중일 때만 초슬림 스크롤바 썸을 은은하게 표시 (Flow/Horizontal 가로 + Vertical 세로 공용)
    this.canvasEl.addEventListener(
      "scroll",
      () => {
        const scrollCls = this.canvasEl.hasClass("is-horizontal-scroll") ? "is-hscrolling" : "is-vscrolling";
        this.canvasEl.addClass(scrollCls);
        if (this.hScrollFadeTimer !== null) window.clearTimeout(this.hScrollFadeTimer);
        this.hScrollFadeTimer = window.setTimeout(() => {
          this.hScrollFadeTimer = null;
          this.canvasEl?.removeClass("is-hscrolling");
          this.canvasEl?.removeClass("is-vscrolling");
        }, 800);
      },
      { passive: true }
    );

    // [ID 6.5.19 / 6.5.92] 창 크기·우측 편집기 분할 폭 변경 시 열 폭/행 높이 동기화 + 포커스 열 시작선 자동 재정렬
    this.resizeObserver = new ResizeObserver(() => {
      if (this.renderedCards.length === 0) return;
      const mode = this.plugin.settings.gridCols;
      const nextW = this.canvasEl.clientWidth;
      const widthChanged = Math.abs(nextW - this.lastCanvasWidth) >= 8;
      if (widthChanged) {
        this.lastCanvasWidth = nextW;
      }

      if (mode === "vertical" || mode === "horizontal") {
        this.applyGridLayoutClasses(this.renderedCards.length);
        this.syncCardRowSpansInPlace();
        this.scheduleFlowColResizersSync();
        if (mode === "horizontal" && widthChanged) {
          this.scheduleAlignAfterResize();
        }
      } else if (mode === "flow") {
        // [ID 6.5.108] Flow 분할 모드에서 창·편집창 폭 변화 시 N분할 열 폭을 즉시 재계산
        if (this.plugin.settings.flowSplitMode) {
          this.applyGridLayoutClasses(this.renderedCards.length);
          this.syncFlowSplitModeState(false);
        }
        const nextH = this.canvasEl.clientHeight;
        if (
          Math.abs(nextH - this.lastCanvasHeight) >= 12 &&
          this.plugin.hasAnyDynamicFlowWindow()
        ) {
          this.lastCanvasHeight = nextH;
          this.renderGridAndHeader();
          if (widthChanged) this.scheduleAlignAfterResize();
          return;
        }
        this.lastCanvasHeight = nextH;
        this.scheduleFlowColResizersSync();
        if (widthChanged) {
          this.scheduleAlignAfterResize();
        }
      }
    });
    this.resizeObserver.observe(this.canvasEl);

    // [ID 6.5.93 / 6.5.99] 3대 모드 휠 처리
    // -> Vertical: 카드 위에서도 가로 휠(deltaX) 또는 Shift+휠로 전체 보드 위아래 스크롤 지원.
    // -> Horizontal/Flow: 우측 빠른 편집(Space) 시 1열 단위 스텝 + CSS Scroll Snap, 평소엔 자유 가로 스크롤.
    this.canvasEl.addEventListener(
      "wheel",
      (e: WheelEvent) => {
        const mode = this.plugin.settings.gridCols;
        if (mode === "vertical") {
          if (e.shiftKey) {
            const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
            if (delta !== 0) {
              this.canvasEl.scrollTop += delta;
              e.preventDefault();
            }
            return;
          }
          if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 0) {
            this.canvasEl.scrollTop += e.deltaX;
            e.preventDefault();
          }
          return;
        }
        if (mode !== "horizontal" && mode !== "flow") return;
        const snapMode = this.isQuickEditSnapActive();

        if (e.shiftKey) {
          const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
          if (delta !== 0) {
            if (snapMode) this.stepHorizontalColumnByWheel(delta);
            else this.canvasEl.scrollLeft += delta;
            e.preventDefault();
          }
          return;
        }

        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
          this.wheelTargetScroll = null;
          return;
        }

        const target = e.target as HTMLElement | null;
        if (mode === "horizontal") {
          const cardBody = target?.closest<HTMLElement>(".fb-card-body");
          if (cardBody && cardBody.scrollHeight > cardBody.clientHeight + 1) return;
        }
        if (mode === "flow" && target?.closest('.fb-card[data-windowed="true"]')) return;
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
          if (snapMode) this.stepHorizontalColumnByWheel(e.deltaY);
          else this.canvasEl.scrollLeft += e.deltaY;
          e.preventDefault();
        }
      },
      { passive: false }
    );

    // 다중 선택 플로팅 바
    this.selectionBarEl = this.shellEl.createDiv({ cls: "fb-selection-bar is-hidden" });
    this.selectionCountEl = this.selectionBarEl.createSpan({ cls: "fb-selection-count" });

    const selClearBtn = this.selectionBarEl.createEl("button", {
      cls: "clickable-icon fb-tool-btn",
      attr: { "aria-label": i18n.clearSelectionAria() }
    });
    setIcon(selClearBtn, "x");
    selClearBtn.addEventListener("click", () => {
      this.selectedPaths.clear();
      this.selectionAnchorIndex = null;
      this.syncFocusAndSelectionDOM();
      this.renderSelectionBar();
    });

    // Cmd+방향키 들고 이동 플로팅 상태 표시
    this.carryPillEl = this.shellEl.createDiv({ cls: "fb-carry-pill is-hidden" });
  }

  private bindVaultEvents(): void {
    const scheduleRefresh = () => {
      // [ID 6.5.103] 일괄 삭제 진행 중에는 개별 delete 이벤트마다 60ms 디바운스를 뚫고 연쇄 renderAll()이 돌지 않도록 보류함.
      if (this.suppressVaultRefresh) return;
      if (this.refreshTimer !== null) window.clearTimeout(this.refreshTimer);
      this.refreshTimer = window.setTimeout(() => {
        this.refreshTimer = null;
        this.renderAll();
      }, 60);
    };

    this.vaultRefs.push(this.app.vault.on("create", scheduleRefresh));
    this.vaultRefs.push(this.app.vault.on("delete", scheduleRefresh));
    // [ID 6.5.79] 최근 파일 카드 실시간 반영 -> 이미 최상단(0번)인 파일의 연속 타이핑은 무시하고, 백그라운드 탭에서는 지연 갱신해 성능 보호
    this.vaultRefs.push(
      this.app.vault.on("modify", (file) => {
        if (!(file instanceof TFile)) return;
        if (!this.plugin.settings.showRecentFilesCard || this.currentFolderPath !== "") return;
        const recentCard = this.renderedCards.find((c) => c.isRecentCard);
        if (recentCard && recentCard.items[0]?.path === file.path) return;
        if (this.containerEl.isConnected && this.containerEl.offsetParent !== null) {
          scheduleRefresh();
        } else {
          this.recentFilesDirty = true;
        }
      })
    );
    this.vaultRefs.push(
      this.app.workspace.on("active-leaf-change", (leaf) => {
        if (leaf && this.quickEditLeaf && leaf === this.quickEditLeaf) {
          if (this.reclaimFocusFromQuickEditIfGuarded()) {
            return;
          }
        } else if (leaf && leaf !== this.leaf) {
          this.disarmQuickEditFocusGuard();
        }
        this.syncScopeState();
        if (this.recentFilesDirty && this.containerEl.isConnected && this.containerEl.offsetParent !== null) {
          this.recentFilesDirty = false;
          scheduleRefresh();
        }
      })
    );
    this.vaultRefs.push(
      this.app.workspace.on("layout-change", () => {
        this.syncPinButtonState();
        if (!this.quickEditLeaf && this.pendingQuickEditLeafId) {
          this.tryReattachSavedQuickEditLeaf();
        }
        if (this.quickLookOpen && !this.isQuickEditLeafAlive()) {
          this.quickLookOpen = false;
          this.quickLookPath = null;
          this.pendingQuickEditLeafId = null;
          this.updateToolbarStates();
          this.app.workspace.requestSaveLayout();
        } else if (this.quickLookOpen) {
          this.scheduleCaptureSplitRatio();
        }
      })
    );
    this.vaultRefs.push(
      this.app.workspace.on("resize", () => {
        if (this.quickLookOpen && this.isQuickEditLeafAlive()) {
          this.scheduleCaptureSplitRatio();
        }
      })
    );
    // [ID 6.5.94] 뷰 로컬 경로 추적(영속 경로 갱신은 main.ts 전역 리스너가 보드 개폐와 무관하게 통합 처리)
    // -> 상위 폴더 이름 변경·이동 시 현재 보고 있는 하위 폴더 및 Quick Edit 경로도 함께 따라가도록 접두사까지 갱신함.
    this.vaultRefs.push(
      this.app.vault.on("rename", (file, oldPath) => {
        const cleanOld = normalizeFolderStr(oldPath);
        const cleanNew = normalizeFolderStr(file.path);
        const prefix = cleanOld ? `${cleanOld}/` : "";
        if (this.currentFolderPath === cleanOld) {
          this.currentFolderPath = cleanNew;
        } else if (prefix && this.currentFolderPath.startsWith(prefix)) {
          this.currentFolderPath = `${cleanNew}/${this.currentFolderPath.slice(prefix.length)}`;
        }
        if (this.quickLookPath === oldPath) {
          this.quickLookPath = file.path;
        } else if (prefix && this.quickLookPath && this.quickLookPath.startsWith(prefix)) {
          this.quickLookPath = `${cleanNew}/${this.quickLookPath.slice(prefix.length)}`;
        }
        scheduleRefresh();
      })
    );
  }

  private unbindVaultEvents(): void {
    this.vaultRefs.forEach((ref) => {
      this.app.vault.offref(ref);
      this.app.workspace.offref(ref);
    });
    this.vaultRefs = [];
  }

  private bindInteractionEvents(): void {
    window.addEventListener("keydown", this.boundKeydown, true);
    window.addEventListener("keydown", this.boundQuickEditEscKeydown, true);
    document.addEventListener("keyup", this.boundKeyup, true);
    window.addEventListener("blur", this.boundWindowBlur);
    document.addEventListener("pointerdown", this.boundQuickEditGuardPointerDown, true);
    document.addEventListener("focusin", this.boundQuickEditGuardFocusIn, true);
    this.contentEl.addEventListener("dragover", this.boundDragOver);
    this.contentEl.addEventListener("dragleave", this.boundDragLeave);
    this.contentEl.addEventListener("drop", this.boundDrop);
    document.addEventListener("dragend", this.boundDragEnd);
  }

  // =========================================================
  // 데이터 모델 구성 (1번 카드 = 직속 노트, 나머지 = 하위 폴더)
  // =========================================================
  // [ID 6.5.110] 폴더별 개별 파일 정렬 키 정규화 (볼트 루트는 __root__ 가상 키 사용)
  private getCardSortKey(folderPath: string): string {
    return folderPath || ROOT_CARD_ORDER_KEY;
  }

  private getSortedChildren(folder: TFolder, inheritedSort?: SortMode): { folders: TFolder[]; files: TFile[] } {
    const folders: TFolder[] = [];
    const files: TFile[] = [];

    for (const child of folder.children) {
      if (child instanceof TFolder) folders.push(child);
      else if (child instanceof TFile) files.push(child);
    }

    folders.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));

    // [ID 6.5.30] 현재 레이아웃 모드별 독립 폴더 카드 순서 우선 적용 (미지정 신규 폴더는 뒤쪽에 이름순 배치)
    const customOrder = this.plugin.getFolderOrder(this.plugin.settings.gridCols, normalizeFolderRef(folder));
    if (customOrder.length > 0) {
      const rank = new Map(customOrder.map((p, idx) => [p, idx]));
      folders.sort((a, b) => {
        const ra = rank.get(normalizeFolderRef(a)) ?? Number.MAX_SAFE_INTEGER;
        const rb = rank.get(normalizeFolderRef(b)) ?? Number.MAX_SAFE_INTEGER;
        if (ra !== rb) return ra - rb;
        return a.name.localeCompare(b.name, undefined, { numeric: true });
      });
    }

    const folderSortKey = this.getCardSortKey(normalizeFolderRef(folder));
    const effectiveSort = this.plugin.getFolderSortMode(folderSortKey) ?? inheritedSort ?? this.plugin.settings.sortBy;
    if (effectiveSort === "mtime") {
      files.sort((a, b) => b.stat.mtime - a.stat.mtime);
    } else {
      files.sort((a, b) => a.basename.localeCompare(b.basename, undefined, { numeric: true }));
    }

    return { folders, files };
  }

  private countFilesRecursive(folder: TFolder): number {
    let count = 0;
    for (const child of folder.children) {
      if (child instanceof TFile) count++;
      else if (child instanceof TFolder) count += this.countFilesRecursive(child);
    }
    return count;
  }

  // [ID 6.5.96 / 6.5.110] 폴더 내 핀 고정 최상단 배치 + 폴더별 개별 파일 정렬 오버라이드 하위 상속
  private collectCardTreeItems(
    folder: TFolder,
    depth: number,
    out: CardTreeItem[],
    includeSubfolders: boolean,
    inheritedSort?: SortMode
  ): void {
    const q = this.searchQuery.trim().toLowerCase();
    const folderSortKey = this.getCardSortKey(normalizeFolderRef(folder));
    const cardSort = this.plugin.getFolderSortMode(folderSortKey) ?? inheritedSort ?? this.plugin.settings.sortBy;
    const { folders, files } = this.getSortedChildren(folder, cardSort);

    const emitFolder = (sub: TFolder) => {
      const subPath = normalizeFolderRef(sub);
      const expanded = q ? true : this.plugin.isFolderExpanded(subPath);
      const childOut: CardTreeItem[] = [];
      if (expanded) {
        this.collectCardTreeItems(sub, depth + 1, childOut, true, cardSort);
      }
      const nameMatch = !q || sub.name.toLowerCase().includes(q);
      if (!q || nameMatch || childOut.length > 0) {
        out.push({
          type: "folder",
          key: `folder:${subPath}`,
          path: subPath,
          name: sub.name,
          depth,
          expanded,
          childCount: this.countFilesRecursive(sub)
        });
        if (expanded) out.push(...childOut);
      }
    };

    const emitFile = (file: TFile) => {
      const displayName = file.extension === "md" ? file.basename : file.name;
      if (q && !displayName.toLowerCase().includes(q) && !file.path.toLowerCase().includes(q)) {
        return;
      }
      out.push({
        type: "file",
        key: `file:${file.path}`,
        path: file.path,
        name: displayName,
        depth,
        mtime: file.stat.mtime
      });
    };

    type PinnedCandidate =
      | { kind: "folder"; folder: TFolder; order: number }
      | { kind: "file"; file: TFile; order: number };

    const pinnedEntries: PinnedCandidate[] = [];
    const unpinnedFolders: TFolder[] = [];
    const unpinnedFiles: TFile[] = [];

    if (includeSubfolders) {
      for (const sub of folders) {
        const order = this.plugin.getItemPinOrder(normalizeFolderRef(sub));
        if (order >= 0) pinnedEntries.push({ kind: "folder", folder: sub, order });
        else unpinnedFolders.push(sub);
      }
    }

    for (const file of files) {
      const order = this.plugin.getItemPinOrder(file.path);
      if (order >= 0) pinnedEntries.push({ kind: "file", file, order });
      else unpinnedFiles.push(file);
    }

    if (pinnedEntries.length > 1) {
      pinnedEntries.sort((a, b) => a.order - b.order);
    }

    for (const entry of pinnedEntries) {
      if (entry.kind === "folder") emitFolder(entry.folder);
      else emitFile(entry.file);
    }
    for (const sub of unpinnedFolders) emitFolder(sub);
    for (const file of unpinnedFiles) emitFile(file);
  }

  // [ID 6.5.79] 볼트 전체 최근 수정 파일 Top-K 단일 패스 수집 (가상 키 "recent:..." 부여로 원래 폴더 카드와 포커스 충돌 차단)
  // -> 전체 배열 복사·정렬(O(N log N)) 대신 상위 K개 슬롯만 유지해 대용량 볼트에서도 메모리 복사 없이 1회 순회로 완료함.
  private collectRecentFileItems(queryLower: string): CardTreeItem[] {
    const limit = Math.max(1, Math.min(50, this.plugin.settings.recentFilesCount || 15));
    const files = this.app.vault.getFiles();
    const top: TFile[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const mtime = file.stat.mtime;
      // 상위 K개가 채워진 뒤 현재 K번째보다 오래된 파일은 문자열 검사·삽입 없이 즉시 건너뜀
      if (top.length === limit && mtime <= top[limit - 1].stat.mtime) {
        continue;
      }
      if (queryLower) {
        const displayName = file.extension === "md" ? file.basename : file.name;
        if (!displayName.toLowerCase().includes(queryLower) && !file.name.toLowerCase().includes(queryLower)) {
          continue;
        }
      }
      let pos = top.length;
      while (pos > 0 && top[pos - 1].stat.mtime < mtime) {
        pos--;
      }
      if (pos < limit) {
        top.splice(pos, 0, file);
        if (top.length > limit) top.pop();
      }
    }

    return top.map((file) => ({
      type: "file",
      key: `recent:${file.path}`,
      path: file.path,
      name: file.extension === "md" ? file.basename : file.name,
      depth: 0,
      mtime: file.stat.mtime
    }));
  }

  private buildBoardCards(): BoardCardModel[] {
    this.currentFolderPath = normalizeFolderStr(this.currentFolderPath);
    let currentFolder = getFolderByPath(this.app, this.currentFolderPath);
    if (!currentFolder) {
      this.currentFolderPath = "";
      currentFolder = this.app.vault.getRoot();
    }

    const q = this.searchQuery.trim().toLowerCase();
    const cards: BoardCardModel[] = [];
    const { folders: childFolders, files: directFiles } = this.getSortedChildren(currentFolder);
    const isFlowMode = this.plugin.settings.gridCols === "flow";

    // 1) 첫 번째 카드: 현재 경로 직속 파일
    const directItems: CardTreeItem[] = [];
    this.collectCardTreeItems(currentFolder, 0, directItems, false);
    if (!q || directItems.length > 0) {
      cards.push({
        isRootCard: true,
        folderPath: normalizeFolderRef(currentFolder),
        title: currentFolder.isRoot() ? this.app.vault.getName() : currentFolder.name,
        totalCount: directFiles.length,
        items: directItems
      });
    }

    // [ID 6.5.79] 1.5) 볼트 루트 전용 최근 수정 파일 가상 카드 (A안: 하위 폴더 진입 시 미표시)
    if (currentFolder.isRoot() && this.plugin.settings.showRecentFilesCard) {
      const isRecentCollapsed = isFlowMode && !q && this.plugin.isFlowSectionCollapsed(RECENT_CARD_ORDER_KEY);
      const recentItems = isRecentCollapsed ? [] : this.collectRecentFileItems(q);
      const recentTotal = isRecentCollapsed
        ? Math.min(this.app.vault.getFiles().length, Math.max(1, Math.min(50, this.plugin.settings.recentFilesCount || 15)))
        : recentItems.length;
      if (!q || recentItems.length > 0) {
        cards.push({
          isRootCard: false,
          isRecentCard: true,
          folderPath: RECENT_CARD_ORDER_KEY,
          title: i18n.recentFilesCardTitle(),
          totalCount: recentTotal,
          items: recentItems,
          isCollapsedSection: isRecentCollapsed
        });
      }
    }

    // 2) 하위 폴더 카드/섹션들
    for (const sub of childFolders) {
      const subPath = normalizeFolderRef(sub);
      const isCollapsedSection = isFlowMode && !q && this.plugin.isFlowSectionCollapsed(subPath);
      const items: CardTreeItem[] = [];
      if (!isCollapsedSection) {
        this.collectCardTreeItems(sub, 0, items, true);
      }
      const nameMatch = !q || sub.name.toLowerCase().includes(q);
      if (q && !nameMatch && items.length === 0) continue;

      cards.push({
        isRootCard: false,
        folderPath: subPath,
        title: sub.name,
        totalCount: this.countFilesRecursive(sub),
        items,
        isCollapsedSection
      });
    }

    // [ID 6.5.58] 직속·최근 파일 카드 포함 현재 레이아웃 모드별 독립 카드 순서 반영
    const customOrder = this.plugin.getFolderOrder(this.plugin.settings.gridCols, normalizeFolderRef(currentFolder));
    if (customOrder.includes(ROOT_CARD_ORDER_KEY) || customOrder.includes(RECENT_CARD_ORDER_KEY)) {
      const rank = new Map(customOrder.map((k, idx) => [k, idx]));
      const fallbackRank = new Map(cards.map((c, idx) => [this.getCardOrderKey(c), idx]));
      cards.sort((a, b) => {
        const ka = this.getCardOrderKey(a);
        const kb = this.getCardOrderKey(b);
        const ra = rank.get(ka) ?? Number.MAX_SAFE_INTEGER;
        const rb = rank.get(kb) ?? Number.MAX_SAFE_INTEGER;
        if (ra !== rb) return ra - rb;
        return (fallbackRank.get(ka) ?? 0) - (fallbackRank.get(kb) ?? 0);
      });
    }

    if (cards.length === 0) {
      this.focusedCardIndex = 0;
      this.focusedItemKey = null;
    } else {
      this.focusedCardIndex = Math.max(0, Math.min(this.focusedCardIndex, cards.length - 1));
    }

    this.renderedCards = cards;
    return cards;
  }

  private getCardOrderKey(card: BoardCardModel): string {
    if (card.isRootCard) return ROOT_CARD_ORDER_KEY;
    if (card.isRecentCard) return RECENT_CARD_ORDER_KEY;
    return card.folderPath;
  }

  private getFocusedTargetFolderPath(): string {
    const curCard = this.renderedCards[this.focusedCardIndex];
    if (curCard?.isRecentCard) {
      return this.currentFolderPath;
    }
    if (this.focusedItemKey) {
      if (this.focusedItemKey.startsWith("folder:")) {
        const path = normalizeFolderStr(this.focusedItemKey.slice(7));
        if (getFolderByPath(this.app, path)) return path;
      } else {
        const filePath = extractFilePathFromKey(this.focusedItemKey);
        if (filePath) {
          const file = getFileByPath(this.app, filePath);
          if (file?.parent) return normalizeFolderRef(file.parent);
        }
      }
    }
    if (curCard) return normalizeFolderStr(curCard.folderPath);
    return this.currentFolderPath;
  }

  private getFocusedFolderDisplayName(): string {
    const targetPath = this.getFocusedTargetFolderPath();
    return targetPath || this.app.vault.getName();
  }

  private findFocusedCardAndIndex(): {
    card: BoardCardModel | null;
    itemIndex: number;
    item: CardTreeItem | null;
  } {
    const card = this.renderedCards[this.focusedCardIndex] || null;
    if (!card || !this.focusedItemKey) return { card, itemIndex: -1, item: null };
    const idx = card.items.findIndex((it) => it.key === this.focusedItemKey);
    return { card, itemIndex: idx, item: idx >= 0 ? card.items[idx] : null };
  }

  private getFocusedFile(): TFile | null {
    const filePath = extractFilePathFromKey(this.focusedItemKey);
    if (filePath) {
      const f = getFileByPath(this.app, filePath);
      if (f) return f;
    }
    return null;
  }

  // =========================================================
  // 렌더링 & DOM 무파괴 인플레이스 포커스 동기화
  // =========================================================
  private renderAll(): void {
    this.renderGridAndHeader();
    this.renderSelectionBar();
    this.renderCarryPill();
    // [ID 6.5.75] 백그라운드 볼트 변경(타 플러그인 노트 생성/삭제)으로 재렌더링될 때는 포커스를 보드로 강탈하지 않음
    if (this.quickLookOpen) void this.updateQuickLook(undefined, this.isViewActive());
  }

  private renderGridAndHeader(): void {
    this.cancelAllCardSlides();
    const cards = this.buildBoardCards();
    this.renderBreadcrumb();
    this.renderGrid(cards);
    this.syncFocusAndSelectionDOM();
    this.updateToolbarStates();
    (this.leaf as unknown as { updateHeader?: () => void }).updateHeader?.();
  }

  // [ID 6.5.13 / 6.5.105] DOM 무파괴 포커스/선택 인플레이스 갱신 (O(1) 타겟 쿼리 최적화)
  // -> 전체 카드·행 수백~수천 개를 매 클릭/방향키마다 전수 순회하지 않고, 기존 활성 요소만 해제한 뒤
  // -> 새 포커스·선택·잘라내기·캐리 대상 요소만 직접 갱신해 저사양 Windows 클릭·키보드 지연을 제거함.
  private escapeAttrSelector(value: string): string {
    return typeof CSS !== "undefined" && typeof CSS.escape === "function"
      ? CSS.escape(value)
      : value.replace(/["\\]/g, "\\$&");
  }

  private syncFocusAndSelectionDOM(): void {
    const isCarrying = this.carryPaths.length > 0;
    const cutSet = new Set(this.clipboardMode === "cut" ? this.clipboardPaths : []);

    // 1) 기존에 활성 클래스가 붙어 있던 소수 요소만 초기화 (잔상 0%)
    this.gridEl
      .querySelectorAll<HTMLElement>(
        ".is-focused-card, .is-header-focused, .is-focused, .is-selected, .is-cut, .is-carry-target"
      )
      .forEach((el) => {
        el.removeClass("is-focused-card");
        el.removeClass("is-header-focused");
        el.removeClass("is-focused");
        el.removeClass("is-selected");
        el.removeClass("is-cut");
        el.removeClass("is-carry-target");
      });

    // 2) 포커스 카드 · 헤더 · 행 (O(1) 단일 대상)
    if (!isCarrying) {
      const focusCardEl = this.gridEl.querySelector<HTMLElement>(
        `.fb-card[data-card-index="${this.focusedCardIndex}"]`
      );
      if (focusCardEl) {
        focusCardEl.addClass("is-focused-card");
        if (this.focusedItemKey === CARD_HEADER_KEY) {
          focusCardEl.querySelector<HTMLElement>(".fb-card-header")?.addClass("is-header-focused");
        } else if (this.focusedItemKey) {
          focusCardEl
            .querySelector<HTMLElement>(`.fb-row[data-item-key="${this.escapeAttrSelector(this.focusedItemKey)}"]`)
            ?.addClass("is-focused");
        }
      }
    } else if (this.carryTargetFolderPath !== null) {
      const carryCardEl = this.gridEl.querySelector<HTMLElement>(
        `.fb-card[data-card-index="${this.carryCardIndex}"]`
      );
      if (carryCardEl) {
        if (carryCardEl.dataset.dropFolder === this.carryTargetFolderPath) {
          carryCardEl.addClass("is-carry-target");
        }
        carryCardEl
          .querySelector<HTMLElement>(
            `.fb-row[data-drop-folder="${this.escapeAttrSelector(this.carryTargetFolderPath)}"]`
          )
          ?.addClass("is-carry-target");
      }
    }

    // 3) 다중 선택 / 잘라내기 표시 (소수는 타겟 쿼리, 대량은 1회 스캔으로 최근 파일 카드 중복 경로까지 일괄 동기화)
    if (this.selectedPaths.size > 0) {
      if (this.selectedPaths.size <= 24) {
        for (const p of this.selectedPaths) {
          if (!p) continue;
          this.gridEl
            .querySelectorAll<HTMLElement>(`.fb-row[data-drag-path="${this.escapeAttrSelector(p)}"]`)
            .forEach((rowEl) => rowEl.addClass("is-selected"));
        }
      } else {
        this.gridEl.querySelectorAll<HTMLElement>(".fb-row").forEach((rowEl) => {
          const itemPath = rowEl.dataset.dragPath || "";
          if (itemPath && this.selectedPaths.has(itemPath)) {
            rowEl.addClass("is-selected");
          }
        });
      }
    }

    if (cutSet.size > 0) {
      if (cutSet.size <= 24) {
        for (const p of cutSet) {
          if (!p) continue;
          const esc = this.escapeAttrSelector(p);
          this.gridEl
            .querySelectorAll<HTMLElement>(`.fb-card[data-drop-folder="${esc}"], .fb-row[data-drag-path="${esc}"]`)
            .forEach((el) => el.addClass("is-cut"));
        }
      } else {
        this.gridEl.querySelectorAll<HTMLElement>(".fb-card").forEach((cardEl) => {
          const dropFolder = cardEl.dataset.dropFolder;
          if (dropFolder && cutSet.has(dropFolder)) cardEl.addClass("is-cut");
        });
        this.gridEl.querySelectorAll<HTMLElement>(".fb-row").forEach((rowEl) => {
          const itemPath = rowEl.dataset.dragPath || "";
          if (itemPath && cutSet.has(itemPath)) rowEl.addClass("is-cut");
        });
      }
    }

    this.updateActionTooltipsOnly();
  }

  private updateActionTooltipsOnly(): void {
    const targetLabel = this.getFocusedFolderDisplayName();
    this.newNoteBtnEl.setAttr("aria-label", i18n.newNoteAria(targetLabel));
    this.newFolderBtnEl.setAttr("aria-label", i18n.newFolderAria(targetLabel));
  }

  private updateToolbarStates(): void {
    const s = this.plugin.settings;
    this.backBtnEl.disabled = !this.currentFolderPath;

    this.layoutBtns.forEach(({ value, el }) => {
      el.toggleClass("is-active", s.gridCols === value);
    });

    // 정렬 아이콘은 실제 아이콘이 바뀔 때만 setIcon 호출 (불필요한 SVG 재생성 및 테마 깜빡임 방지)
    const nextSortIcon = s.sortBy === "name" ? "arrow-up-down" : "clock";
    if (this.renderedSortIcon !== nextSortIcon) {
      this.renderedSortIcon = nextSortIcon;
      this.sortBtnEl.empty();
      setIcon(this.sortBtnEl, nextSortIcon);
    }
    this.sortBtnEl.setAttr(
      "aria-label",
      s.sortBy === "name" ? i18n.fileSortNameAria() : i18n.fileSortMtimeAria()
    );

    this.updateActionTooltipsOnly();
    this.syncFlowSubfolderGuidesState();
    this.syncFlowCardBordersState();
    this.syncFlowSplitModeState(false);
    this.syncSidebarCollapseButtonState();
    this.syncPinButtonState();
    this.syncStartupButtonState();
    this.qlBtnEl.toggleClass("is-active", this.quickLookOpen);
    this.canvasEl?.toggleClass("is-quick-edit-open", this.isQuickEditSnapActive());
  }

  syncFlowSubfolderGuidesState(): void {
    const enabled = this.plugin.settings.showFlowSubfolderGuides;
    this.shellEl?.toggleClass("has-flow-subfolder-guides", enabled);
    if (!this.flowGuidesBtnEl) return;
    this.flowGuidesBtnEl.toggleClass("is-active", enabled);
    this.flowGuidesBtnEl.setAttr(
      "aria-label",
      enabled ? i18n.flowSubfolderGuidesOnAria() : i18n.flowSubfolderGuidesOffAria()
    );
  }

  // [ID 6.5.107] Flow 카드 상시 테두리·배경 상태 동기화 (Flow 모드에서만 버튼 노출)
  syncFlowCardBordersState(): void {
    const enabled = this.plugin.settings.showFlowCardBorders;
    this.shellEl?.toggleClass("has-flow-card-borders", enabled);
    if (!this.flowCardBordersBtnEl) return;
    const isFlow = this.plugin.settings.gridCols === "flow";
    this.flowCardBordersBtnEl.toggleClass("is-hidden", !isFlow);
    this.flowCardBordersBtnEl.toggleClass("is-active", enabled);
    this.flowCardBordersBtnEl.setAttr(
      "aria-label",
      enabled ? i18n.flowCardBordersOnAria() : i18n.flowCardBordersOffAria()
    );
  }

  // [ID 6.5.108] Flow 열 분할 스냅 모드 상태 동기화 (버튼 표시·툴팁 및 즉시 레이아웃 반영)
  syncFlowSplitModeState(relayout = false): void {
    const enabled = this.plugin.settings.flowSplitMode;
    const isFlow = this.plugin.settings.gridCols === "flow";
    if (this.flowSplitModeBtnEl) {
      this.flowSplitModeBtnEl.toggleClass("is-hidden", !isFlow);
      this.flowSplitModeBtnEl.toggleClass("is-active", enabled);
      const effectiveCols = this.getEffectiveFlowCols(this.getCardGridAvailWidth());
      this.flowSplitModeBtnEl.setAttr(
        "aria-label",
        enabled ? i18n.flowSplitModeOnAria(effectiveCols) : i18n.flowSplitModeOffAria()
      );
    }
    if (relayout && isFlow && this.renderedCards.length > 0) {
      this.applyGridLayoutClasses(this.renderedCards.length);
      this.scheduleFlowColResizersSync();
      this.scheduleAlignAfterResize();
    }
  }

  private renderBreadcrumb(): void {
    this.breadcrumbEl.empty();

    const segments: Array<{ path: string; name: string }> = [
      { path: "", name: this.app.vault.getName() }
    ];

    const parts = this.currentFolderPath.split("/").filter(Boolean);
    let acc = "";
    for (const part of parts) {
      acc = acc ? `${acc}/${part}` : part;
      segments.push({ path: acc, name: part });
    }

    segments.forEach((seg, idx) => {
      if (idx > 0) {
        const sep = this.breadcrumbEl.createSpan({ cls: "fb-crumb-sep" });
        setIcon(sep, "chevron-right");
      }
      const isLast = idx === segments.length - 1;
      const isVaultRoot = idx === 0;

      // [ID 6.5.72] 볼트 이름에 네이티브 볼트 전환기 통합 -> 루트에서는 볼트명 클릭, 하위 폴더에서는 우측 ⌄ 클릭으로 즉시 볼트 전환
      if (isVaultRoot && isLast) {
        const btn = this.breadcrumbEl.createEl("button", {
          cls: "clickable-icon fb-crumb-btn is-current is-vault-root",
          attr: {
            "data-drop-folder": seg.path,
            "aria-label": i18n.vaultSwitcherAria()
          }
        });
        btn.createSpan({ text: seg.name });
        const caret = btn.createSpan({ cls: "fb-vault-caret" });
        setIcon(caret, "chevron-down");
        btn.addEventListener("click", () => this.openVaultSwitcher());
        return;
      }

      const btn = this.breadcrumbEl.createEl("button", {
        cls: "clickable-icon fb-crumb-btn" + (isLast ? " is-current" : ""),
        text: seg.name,
        attr: { "data-drop-folder": seg.path }
      });
      if (!isLast) {
        btn.addEventListener("click", () => this.navigateToFolder(seg.path));
      }

      if (isVaultRoot && !isLast) {
        const caretBtn = this.breadcrumbEl.createEl("button", {
          cls: "clickable-icon fb-vault-caret-btn",
          attr: { "aria-label": i18n.vaultSwitcherAria() }
        });
        setIcon(caretBtn, "chevron-down");
        caretBtn.addEventListener("click", (e: MouseEvent) => {
          e.stopPropagation();
          this.openVaultSwitcher();
        });
      }
    });
  }

  // [ID 6.5.72] 네이티브 볼트 전환기 및 북마크 파일 열기 브리지 (공용 실행기는 FolderBoardPlugin으로 통합)
  private openVaultSwitcher(): void {
    this.plugin.openVaultSwitcher();
  }

  openBookmarkedFile(file: TFile): Promise<void> {
    return this.openFile(file, false);
  }

  private clampFlowColWidth(width: number): number {
    return Math.max(FLOW_COL_MIN_WIDTH, Math.min(Math.round(width), FLOW_COL_MAX_WIDTH));
  }

  // [ID 6.5.108] Flow N분할 최대 분할 수(초광폭 6분할 초과 허용, 최소 폭 160px 하한 엄수) 및 유효 열 폭 계산
  // -> Math.floor로 소수점 픽셀 누적을 잘라내 CSS Multi-Column 우측 끝 열 밀림을 방지함.
  private getFlowSplitMaxCols(availW: number): number {
    return Math.max(
      GRID_MIN_COLS,
      Math.floor((availW + FLOW_COL_GAP) / (GRID_CARD_MIN_WIDTH + FLOW_COL_GAP))
    );
  }

  private getEffectiveFlowCols(availW: number): number {
    const pref = Math.max(GRID_MIN_COLS, Math.round(this.plugin.settings.flowCols || 4));
    return Math.max(GRID_MIN_COLS, Math.min(pref, this.getFlowSplitMaxCols(availW)));
  }

  private getEffectiveFlowColWidth(availW?: number): number {
    if (!this.plugin.settings.flowSplitMode) {
      return this.clampFlowColWidth(this.plugin.settings.flowColumnWidth);
    }
    const w = availW ?? this.getCardGridAvailWidth();
    const cols = this.getEffectiveFlowCols(w);
    return Math.max(GRID_CARD_MIN_WIDTH, Math.floor((w - (cols - 1) * FLOW_COL_GAP) / cols));
  }

  // [ID 6.5.64] Vertical/Horizontal 공용 12분할 카드 그리드 계산 · 드래그 리사이즈 · 플로팅 배지
  // -> 가로 폭은 1~6열 분할(최소 160px), 세로 높이는 12단위 화면 분수(1/4~전체, 최소 150px)로 통일하고
  // -> Vertical과 Horizontal은 넘쳤을 때 스크롤 방향(세로 vs 가로)만 다르게 동작하도록 일원화함.
  private getCardGridColsSetting(): number {
    const raw =
      this.plugin.settings.gridCols === "horizontal"
        ? this.plugin.settings.horizontalCols
        : this.plugin.settings.verticalCols;
    return Math.max(GRID_MIN_COLS, Math.min(GRID_MAX_COLS, Math.round(raw || 3)));
  }

  private setCardGridColsSetting(cols: number): void {
    const clamped = Math.max(GRID_MIN_COLS, Math.min(GRID_MAX_COLS, Math.round(cols)));
    if (this.plugin.settings.gridCols === "horizontal") {
      this.plugin.settings.horizontalCols = clamped;
    } else {
      this.plugin.settings.verticalCols = clamped;
    }
  }

  private getCardGridAvailWidth(): number {
    return Math.max(GRID_CARD_MIN_WIDTH, (this.canvasEl?.clientWidth || 960) - GRID_CANVAS_PAD_X);
  }

  private getCardGridAvailHeight(): number {
    return Math.max(320, (this.canvasEl?.clientHeight || 680) - GRID_CANVAS_PAD_Y);
  }

  private getCardGridMaxCols(availW: number): number {
    return Math.min(
      GRID_MAX_COLS,
      Math.max(GRID_MIN_COLS, Math.floor((availW + GRID_GAP) / (GRID_CARD_MIN_WIDTH + GRID_GAP)))
    );
  }

  private getEffectiveCardGridCols(availW: number): number {
    const pref = this.getCardGridColsSetting();
    return Math.max(GRID_MIN_COLS, Math.min(pref, this.getCardGridMaxCols(availW)));
  }

  private computeUnitRowHeight(availH: number): number {
    return Math.max(12, (availH - (GRID_ROW_UNITS_TOTAL - 1) * GRID_GAP) / GRID_ROW_UNITS_TOTAL);
  }

  private getCardHeightForUnits(units: number, unitRowH: number): number {
    return units * unitRowH + (units - 1) * GRID_GAP;
  }

  private getAllowedCardRowUnits(availH: number): number[] {
    const unitRowH = this.computeUnitRowHeight(availH);
    const allowed = GRID_ROW_SNAP_UNITS.filter(
      (u) => this.getCardHeightForUnits(u, unitRowH) >= GRID_CARD_MIN_HEIGHT
    );
    return allowed.length > 0 ? [...allowed] : [GRID_ROW_UNITS_TOTAL];
  }

  private getActiveCardGridMode(): "vertical" | "horizontal" {
    return this.plugin.settings.gridCols === "horizontal" ? "horizontal" : "vertical";
  }

  private resolveCardRowUnits(cardKey: string, cardCount: number): number {
    const availH = this.getCardGridAvailHeight();
    const allowed = this.getAllowedCardRowUnits(availH);
    const saved = this.plugin.getCardRowUnits(this.getActiveCardGridMode(), cardKey);
    if (saved !== null) {
      const match = allowed.find((u) => u >= saved);
      return match ?? allowed[allowed.length - 1];
    }
    const effectiveCols = this.getEffectiveCardGridCols(this.getCardGridAvailWidth());
    const target = cardCount <= effectiveCols ? GRID_ROW_UNITS_TOTAL : 6;
    const match = allowed.find((u) => u >= target);
    return match ?? allowed[allowed.length - 1];
  }

  private formatCardRowUnitsLabel(units: number): string {
    return i18n.cardRowUnitsLabel(units);
  }

  private showResizeBadge(text: string, clientX: number, clientY: number): void {
    if (!this.resizeBadgeEl) {
      this.resizeBadgeEl = document.body.createDiv({ cls: "fb-resize-badge" });
    }
    this.resizeBadgeEl.textContent = text;
    this.resizeBadgeEl.style.left = `${Math.round(clientX + 14)}px`;
    this.resizeBadgeEl.style.top = `${Math.round(clientY - 26)}px`;
  }

  private hideResizeBadge(): void {
    if (this.resizeBadgeEl) {
      this.resizeBadgeEl.remove();
      this.resizeBadgeEl = null;
    }
  }

  // [ID 6.5.88] Vertical(화면 단위 열 우선 순차 배치) · Horizontal(열 우선 순차 배치) 카드 좌표/높이 인플레이스 동기화
  // -> 후순위 작은 카드가 빈틈으로 새치기하는 순서 역전을 막고, 남는 공간이 부족하면 아래를 비운 뒤 다음 열(N열 초과 시 다음 화면 1열)로 진행함.
  private syncCardRowSpansInPlace(override?: { cardKey: string; units: number }): void {
    const mode = this.plugin.settings.gridCols;
    if (mode === "flow") return;
    const cardCount = this.renderedCards.length;
    const cardEls = Array.from(this.gridEl.querySelectorAll<HTMLElement>(".fb-card"));

    if (mode === "horizontal") {
      for (const cardEl of cardEls) {
        const cardKey = cardEl.dataset.orderKey;
        if (!cardKey) continue;
        const units =
          override && override.cardKey === cardKey
            ? override.units
            : this.resolveCardRowUnits(cardKey, cardCount);
        cardEl.style.setProperty("--fb-card-row-span", String(units));
        cardEl.style.removeProperty("--fb-card-col-start");
        cardEl.style.removeProperty("--fb-card-row-start");
      }
      return;
    }

    const effectiveCols = this.getEffectiveCardGridCols(this.getCardGridAvailWidth());
    let bandIndex = 0;
    let colIndex = 0;
    let usedInCol = 0;

    for (const cardEl of cardEls) {
      const cardKey = cardEl.dataset.orderKey;
      if (!cardKey) continue;
      const units =
        override && override.cardKey === cardKey
          ? override.units
          : this.resolveCardRowUnits(cardKey, cardCount);

      if (usedInCol > 0 && usedInCol + units > GRID_ROW_UNITS_TOTAL) {
        colIndex++;
        usedInCol = 0;
        if (colIndex >= effectiveCols) {
          colIndex = 0;
          bandIndex++;
        }
      }

      const colStart = colIndex + 1;
      const rowStart = bandIndex * GRID_ROW_UNITS_TOTAL + usedInCol + 1;
      cardEl.style.setProperty("--fb-card-col-start", String(colStart));
      cardEl.style.setProperty("--fb-card-row-start", String(rowStart));
      cardEl.style.setProperty("--fb-card-row-span", String(units));

      usedInCol += units;
      if (usedInCol >= GRID_ROW_UNITS_TOTAL) {
        colIndex++;
        usedInCol = 0;
        if (colIndex >= effectiveCols) {
          colIndex = 0;
          bandIndex++;
        }
      }
    }
  }

  private applyGridLayoutClasses(cardCount: number): void {
    const prefLayout = this.plugin.settings.gridCols;
    const isHorizontalCanvas = prefLayout === "horizontal" || prefLayout === "flow";
    this.canvasEl.toggleClass("is-horizontal-scroll", isHorizontalCanvas);

    if (prefLayout === "flow") {
      const colW = this.getEffectiveFlowColWidth();
      const metrics = this.computeFlowColumnMetrics(false);
      this.gridEl.style.setProperty("--fb-flow-col-width", `${colW}px`);
      this.gridEl.style.setProperty("--fb-flow-row-h", `${metrics.rowH}px`);
      if (cardCount > 0) {
        this.gridEl.style.setProperty("--fb-flow-h", `${metrics.flowH}px`);
      } else {
        this.gridEl.style.removeProperty("--fb-flow-h");
      }
      this.gridEl.style.removeProperty("--fb-grid-cols");
      this.gridEl.style.removeProperty("--fb-grid-col-w");
      this.gridEl.style.removeProperty("--fb-unit-row-h");
      this.gridEl.className = cardCount === 0 ? "fb-grid fb-layout-flow is-empty" : "fb-grid fb-layout-flow";
      return;
    }

    this.gridEl.style.removeProperty("--fb-flow-col-width");
    this.gridEl.style.removeProperty("--fb-flow-h");
    this.gridEl.style.removeProperty("--fb-flow-row-h");
    const availW = this.getCardGridAvailWidth();
    const availH = this.getCardGridAvailHeight();
    const effectiveCols = this.getEffectiveCardGridCols(availW);
    const unitRowH = this.computeUnitRowHeight(availH);
    const colW = Math.max(GRID_CARD_MIN_WIDTH, (availW - (effectiveCols - 1) * GRID_GAP) / effectiveCols);

    this.gridEl.style.setProperty("--fb-grid-cols", String(effectiveCols));
    this.gridEl.style.setProperty("--fb-grid-col-w", `${colW.toFixed(2)}px`);
    this.gridEl.style.setProperty("--fb-unit-row-h", `${unitRowH.toFixed(3)}px`);

    if (prefLayout === "horizontal") {
      this.gridEl.className = "fb-grid fb-layout-horizontal";
    } else {
      this.gridEl.className = "fb-grid fb-layout-vertical";
    }
  }

  private openContextMenu(e: MouseEvent, target: TAbstractFile, allowPin = false): void {
    e.preventDefault();
    e.stopPropagation();
    // [ID 6.5.103] 다중 선택된 항목 중 하나를 우클릭한 경우 선택 전체 일괄 삭제(개수 라벨 명시), 선택 밖 항목은 단일 삭제 유지
    const isTargetInMultiSelection =
      !(target instanceof TFolder && target.isRoot()) &&
      this.selectedPaths.size > 1 &&
      this.selectedPaths.has(target.path);
    const deletePaths = isTargetInMultiSelection ? [...this.selectedPaths] : [target.path];

    openNativeFileMenu(this.app, e, target, {
      leaf: this.leaf,
      onMutated: () => this.renderAll(),
      onRequestRename: (file) => this.promptRename(file),
      onRequestCreateNote: (folderPath) => this.promptCreateNote(folderPath),
      onRequestCreateFolder: (folderPath) => this.promptCreateFolder(folderPath),
      deleteLabel: isTargetInMultiSelection ? i18n.deleteCount(deletePaths.length) : undefined,
      onRequestDelete: () => this.deleteTargetPaths(deletePaths),
      onPopulateCustomItems: (menu) => this.populateStyleContextMenu(menu, target, allowPin)
    });
  }

  // [ID 6.5.81] 파일·폴더 이름 텍스트 전용 형광펜(6색 + 지우기) & 굵게(Bold) 강조 시스템
  // -> 인플레이스 DOM 갱신으로 깜빡임 없이 반영하고, 다중 선택 일괄 적용 · 우클릭 메뉴 · 키보드 팔레트(= / ⌘+Shift+H)를 지원함.
  private applyItemTextStyle(el: HTMLElement, path: string): void {
    for (const c of HIGHLIGHT_COLORS) {
      el.removeClass(`fb-hl-${c}`);
    }
    const hl = this.plugin.getItemHighlight(path);
    if (hl) {
      el.addClass(`fb-hl-${hl}`);
    }
    el.toggleClass("fb-item-bold", this.plugin.isItemBold(path));
  }

  private syncItemStylesInPlace(targetPaths?: string[]): void {
    if (!this.gridEl) return;
    const filterSet = targetPaths ? new Set(targetPaths.map((p) => normalizeFolderStr(p))) : null;

    this.gridEl.querySelectorAll<HTMLElement>(".fb-card:not(.is-root-card)").forEach((cardEl) => {
      const folderPath = normalizeFolderStr(cardEl.dataset.dropFolder);
      if (!folderPath || (filterSet && !filterSet.has(folderPath))) return;
      const titleEl = cardEl.querySelector<HTMLElement>(".fb-card-header .fb-card-title");
      if (titleEl) this.applyItemTextStyle(titleEl, folderPath);
    });

    this.gridEl.querySelectorAll<HTMLElement>(".fb-row").forEach((rowEl) => {
      const rawPath = rowEl.dataset.path;
      if (!rawPath) return;
      const cleanPath = normalizeFolderStr(rawPath);
      if (filterSet && !filterSet.has(cleanPath)) return;
      const labelEl = rowEl.querySelector<HTMLElement>(".fb-name-label");
      if (labelEl) this.applyItemTextStyle(labelEl, cleanPath);
    });
  }

  private getStyleTargetPaths(): string[] {
    if (this.selectedPaths.size > 0) {
      return [...this.selectedPaths].filter(Boolean);
    }
    const { card, item } = this.findFocusedCardAndIndex();
    if (!card) return [];
    if (this.focusedItemKey === CARD_HEADER_KEY) {
      if (!card.isRootCard && !card.isRecentCard && card.folderPath) {
        return [card.folderPath];
      }
      return [];
    }
    return item?.path ? [item.path] : [];
  }

  private getStyleAnchorElement(): HTMLElement | null {
    const focusedRow = this.gridEl?.querySelector<HTMLElement>(".fb-row.is-focused");
    if (focusedRow) return focusedRow;
    const focusedHeader = this.gridEl?.querySelector<HTMLElement>(".fb-card-header.is-header-focused");
    if (focusedHeader) return focusedHeader;
    const focusedCard = this.gridEl?.querySelector<HTMLElement>(
      `.fb-card[data-card-index="${this.focusedCardIndex}"]`
    );
    return focusedCard ?? this.shellEl ?? null;
  }

  private pushUndoEntry(entry: BoardUndoEntry): void {
    this.undoStack.push(entry);
    if (this.undoStack.length > 40) this.undoStack.shift();
  }

  private async applyHighlightToTargets(paths: string[], color: HighlightColor | null): Promise<void> {
    const cleaned = [...new Set(paths.map((p) => normalizeFolderStr(p)).filter(Boolean))];
    if (cleaned.length === 0) return;
    const changedItems = cleaned
      .filter((p) => this.plugin.getItemHighlight(p) !== color)
      .map((p) => ({
        path: p,
        prevHighlight: this.plugin.getItemHighlight(p),
        prevBold: this.plugin.isItemBold(p)
      }));
    if (changedItems.length > 0) {
      this.pushUndoEntry({ kind: "style", items: changedItems });
    }
    await this.plugin.setItemsHighlight(cleaned, color);
    this.syncItemStylesInPlace(cleaned);
  }

  private async toggleBoldForTargets(explicitPaths?: string[]): Promise<void> {
    const rawPaths = explicitPaths ?? this.getStyleTargetPaths();
    const cleaned = [...new Set(rawPaths.map((p) => normalizeFolderStr(p)).filter(Boolean))];
    if (cleaned.length === 0) return;
    this.pushUndoEntry({
      kind: "style",
      items: cleaned.map((p) => ({
        path: p,
        prevHighlight: this.plugin.getItemHighlight(p),
        prevBold: this.plugin.isItemBold(p)
      }))
    });
    await this.plugin.toggleItemsBold(cleaned);
    this.syncItemStylesInPlace(cleaned);
  }

  private triggerHighlightShortcut(): void {
    const targets = this.getStyleTargetPaths();
    if (this.highlightPaletteEl) {
      // [ID 6.5.81] 팔레트가 열린 상태에서 = / ⌘+Shift+H 연타 시 최근 사용 색상을 즉시 적용(이미 같은 색이면 해제)
      const lastColor = this.plugin.settings.lastHighlightColor;
      const allSame = targets.length > 0 && targets.every((p) => this.plugin.getItemHighlight(p) === lastColor);
      this.closeHighlightPalette(true);
      if (targets.length > 0) {
        void this.applyHighlightToTargets(targets, allSame ? null : lastColor);
      }
      return;
    }
    if (targets.length === 0) return;
    const anchor = this.getStyleAnchorElement();
    if (!anchor) return;
    this.openHighlightPalette(targets, anchor);
  }

  private closeHighlightPalette(restoreFocus = true): void {
    if (this.highlightPaletteCleanup) {
      this.highlightPaletteCleanup();
      this.highlightPaletteCleanup = null;
    }
    if (this.highlightPaletteEl) {
      this.highlightPaletteEl.remove();
      this.highlightPaletteEl = null;
    }
    if (restoreFocus) {
      window.requestAnimationFrame(() => this.shellEl?.focus());
    }
  }

  private openHighlightPalette(targets: string[], anchorEl: HTMLElement): void {
    this.closeHighlightPalette(false);

    const palette = document.body.createDiv({ cls: "fb-hl-palette" });
    const row = palette.createDiv({ cls: "fb-hl-palette-row" });

    const firstColor = this.plugin.getItemHighlight(targets[0]);
    const commonColor =
      firstColor && targets.every((p) => this.plugin.getItemHighlight(p) === firstColor) ? firstColor : null;

    const options: Array<HighlightColor | null> = [...HIGHLIGHT_COLORS, null];
    const buttons: HTMLButtonElement[] = [];

    let cursorIdx = commonColor
      ? HIGHLIGHT_COLORS.indexOf(commonColor)
      : HIGHLIGHT_COLORS.indexOf(this.plugin.settings.lastHighlightColor);
    if (cursorIdx < 0) cursorIdx = 0;

    const syncCursor = () => {
      buttons.forEach((btn, idx) => {
        btn.toggleClass("is-cursor", idx === cursorIdx);
      });
    };

    const commitChoice = (choice: HighlightColor | null) => {
      this.closeHighlightPalette(true);
      void this.applyHighlightToTargets(targets, choice);
    };

    options.forEach((opt, idx) => {
      const isClear = opt === null;
      const btn = row.createEl("button", {
        cls:
          "fb-hl-swatch " +
          (isClear ? "is-clear" : `is-${opt}`) +
          (!isClear && commonColor === opt ? " is-current" : ""),
        text: isClear ? "0" : String(idx + 1),
        attr: {
          type: "button",
          "aria-label": isClear ? `${i18n.highlightClear()} (0 / ⌫)` : `${i18n.highlightColorName(opt)} (${idx + 1})`
        }
      });
      btn.addEventListener("mouseenter", () => {
        cursorIdx = idx;
        syncCursor();
      });
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        commitChoice(opt);
      });
      buttons.push(btn);
    });

    palette.createDiv({ cls: "fb-hl-palette-hint", text: i18n.highlightPaletteHint() });
    syncCursor();

    // 포커스 항목 근처에 배치하고 뷰포트 밖으로 나가지 않도록 클램프
    const anchorRect = anchorEl.getBoundingClientRect();
    const palRect = palette.getBoundingClientRect();
    const margin = 8;
    const left = Math.max(
      margin,
      Math.min(anchorRect.left + 12, window.innerWidth - palRect.width - margin)
    );
    const spaceBelow = window.innerHeight - anchorRect.bottom;
    const top =
      spaceBelow >= palRect.height + 10
        ? anchorRect.bottom + 4
        : Math.max(margin, anchorRect.top - palRect.height - 4);
    palette.style.left = `${Math.round(left)}px`;
    palette.style.top = `${Math.round(top)}px`;

    const onKeydown = (e: KeyboardEvent) => {
      if (this.handledKeyEvents.has(e) || hasForeignMod(e)) return;
      const meta = isPrimaryMod(e);
      const code = e.code;

      if (!meta && !e.shiftKey && !e.altKey && e.key === "Escape") {
        this.handledKeyEvents.add(e);
        e.preventDefault();
        e.stopImmediatePropagation();
        this.closeHighlightPalette(true);
        return;
      }
      if ((!meta && !e.shiftKey && !e.altKey && code === "Equal") || (meta && e.shiftKey && !e.altKey && code === "KeyH")) {
        this.handledKeyEvents.add(e);
        e.preventDefault();
        e.stopImmediatePropagation();
        const lastColor = this.plugin.settings.lastHighlightColor;
        const allSame = targets.every((p) => this.plugin.getItemHighlight(p) === lastColor);
        commitChoice(allSame ? null : lastColor);
        return;
      }
      if (!meta && !e.altKey && (/^Digit[1-9]$/.test(code) || /^Numpad[1-9]$/.test(code))) {
        const num = Number(code.slice(-1));
        if (num >= 1 && num <= HIGHLIGHT_COLORS.length) {
          this.handledKeyEvents.add(e);
          e.preventDefault();
          e.stopImmediatePropagation();
          commitChoice(HIGHLIGHT_COLORS[num - 1]);
          return;
        }
      }
      if (
        !meta &&
        !e.altKey &&
        (code === "Digit0" || code === "Numpad0" || e.key === "Backspace" || e.key === "Delete")
      ) {
        this.handledKeyEvents.add(e);
        e.preventDefault();
        e.stopImmediatePropagation();
        commitChoice(null);
        return;
      }
      if (!meta && !e.altKey && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
        this.handledKeyEvents.add(e);
        e.preventDefault();
        e.stopImmediatePropagation();
        const dir = e.key === "ArrowRight" ? 1 : -1;
        cursorIdx = (cursorIdx + dir + options.length) % options.length;
        syncCursor();
        return;
      }
      if (!meta && !e.altKey && (e.key === "ArrowUp" || e.key === "ArrowDown" || e.key === "Tab")) {
        this.handledKeyEvents.add(e);
        e.preventDefault();
        e.stopImmediatePropagation();
        return;
      }
      if (!meta && !e.altKey && (e.key === "Enter" || e.code === "Space")) {
        this.handledKeyEvents.add(e);
        e.preventDefault();
        e.stopImmediatePropagation();
        commitChoice(options[cursorIdx]);
        return;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.target instanceof Node && palette.contains(e.target)) return;
      this.closeHighlightPalette(false);
    };

    const onWindowBlur = () => {
      this.closeHighlightPalette(false);
    };

    window.addEventListener("keydown", onKeydown, true);
    window.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("blur", onWindowBlur);

    this.highlightPaletteEl = palette;
    this.highlightPaletteCleanup = () => {
      window.removeEventListener("keydown", onKeydown, true);
      window.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("blur", onWindowBlur);
    };
  }

  // [ID 6.5.96] 폴더 내 항목 상단 고정(Pin) 토글 대상 수집 및 Cmd+Z 연동 실행
  private getPinTargetPaths(): string[] {
    const curCard = this.renderedCards[this.focusedCardIndex];
    if (curCard?.isRecentCard) return [];
    if (this.selectedPaths.size > 0) {
      return [...this.selectedPaths];
    }
    if (this.focusedItemKey === CARD_HEADER_KEY) return [];
    if (this.focusedItemKey?.startsWith("folder:")) {
      return [this.focusedItemKey.slice(7)];
    }
    const filePath = extractFilePathFromKey(this.focusedItemKey);
    return filePath ? [filePath] : [];
  }

  private async togglePinForTargets(explicitPaths?: string[]): Promise<void> {
    const targets = explicitPaths ?? this.getPinTargetPaths();
    if (targets.length === 0) return;

    const prevPinnedItems = [...this.plugin.getPinnedItems()];
    await this.plugin.toggleItemsPinned(targets);
    this.pushUndoEntry({ kind: "pin", prevPinnedItems });
    this.renderAll();
    this.scrollFocusedIntoView();
  }

  private populateStyleContextMenu(menu: Menu, target: TAbstractFile, allowPin = false): void {
    const targets =
      this.selectedPaths.size > 0 && this.selectedPaths.has(target.path)
        ? [...this.selectedPaths]
        : [target.path];

    if (allowPin && !(target instanceof TFolder && target.isRoot())) {
      const allPinned = targets.every((p) => this.plugin.isItemPinned(p));
      menu.addItem((item) =>
        item
          .setTitle(allPinned ? i18n.pinRemoveMenu() : i18n.pinAddMenu())
          .setIcon("pin")
          .setChecked(allPinned)
          .setSection("folder-board-style")
          .onClick(() => {
            void this.togglePinForTargets(targets);
          })
      );
    }

    const firstColor = this.plugin.getItemHighlight(targets[0]);
    const commonColor =
      firstColor && targets.every((p) => this.plugin.getItemHighlight(p) === firstColor) ? firstColor : null;
    const anyHighlighted = targets.some((p) => this.plugin.getItemHighlight(p) !== null);
    const allBold = targets.every((p) => this.plugin.isItemBold(p));

    const populateColorItems = (targetMenu: Menu) => {
      for (const color of HIGHLIGHT_COLORS) {
        targetMenu.addItem((mi) => {
          mi.setTitle(i18n.highlightColorName(color))
            .setChecked(commonColor === color)
            .onClick(() => {
              void this.applyHighlightToTargets(targets, commonColor === color ? null : color);
            });
          const iconEl = (mi as unknown as { iconEl?: HTMLElement }).iconEl;
          if (iconEl) {
            iconEl.empty();
            iconEl.createSpan({ cls: `fb-menu-swatch is-${color}` });
          }
        });
      }
      if (anyHighlighted) {
        targetMenu.addSeparator();
        targetMenu.addItem((mi) =>
          mi
            .setTitle(i18n.highlightClear())
            .setIcon("x")
            .onClick(() => {
              void this.applyHighlightToTargets(targets, null);
            })
        );
      }
    };

    menu.addItem((item) => {
      item.setTitle(i18n.highlightAction()).setIcon("highlighter").setSection("folder-board-style");
      const sub = (item as unknown as { setSubmenu?: () => Menu }).setSubmenu?.();
      if (sub) {
        populateColorItems(sub);
      } else {
        item.onClick(() => {
          const anchor = this.getStyleAnchorElement();
          if (anchor) this.openHighlightPalette(targets, anchor);
        });
      }
    });

    menu.addItem((item) =>
      item
        .setTitle(allBold ? i18n.boldRemove() : i18n.boldAction())
        .setIcon("bold")
        .setChecked(allBold)
        .setSection("folder-board-style")
        .onClick(() => {
          void this.toggleBoldForTargets(targets);
        })
    );
  }

  private refreshNativeDecorationsInPlace(): void {
    if (!this.gridEl) return;
    invalidateNativeIconCache();

    this.gridEl.querySelectorAll<HTMLElement>(".fb-card:not(.is-root-card)").forEach((cardEl) => {
      const folderPath = normalizeFolderStr(cardEl.dataset.dropFolder);
      const iconEl = cardEl.querySelector<HTMLElement>(".fb-card-header .fb-native-icon");
      const titleEl = cardEl.querySelector<HTMLElement>(".fb-card-header .fb-card-title");
      const isExpanded = !cardEl.hasClass("is-section-collapsed");
      if (folderPath && iconEl && titleEl) {
        applyNativeDecoration(this.app, folderPath, iconEl, titleEl, "folder", isExpanded);
      }
    });

    this.gridEl.querySelectorAll<HTMLElement>(".fb-row").forEach((rowEl) => {
      const itemPath = rowEl.dataset.path;
      const iconEl = rowEl.querySelector<HTMLElement>(".fb-native-icon");
      const titleEl = rowEl.querySelector<HTMLElement>(".tree-item-inner");
      if (!itemPath || !iconEl || !titleEl) return;
      const isFolder = rowEl.classList.contains("nav-folder-title");
      const isExpanded = isFolder ? !rowEl.querySelector(".collapse-icon")?.hasClass("is-collapsed") : undefined;
      applyNativeDecoration(this.app, itemPath, iconEl, titleEl, isFolder ? "folder" : "file-text", isExpanded);
    });
  }

  private renderGrid(cards: BoardCardModel[]): void {
    invalidateNativeIconCache();
    this.hideFlowVertIndicator();
    // [ID 6.5.109] gridEl.empty() 직전 현재 테마의 실측 행·헤더 높이를 캐싱해 첫 계산부터 정확한 양자화 높이를 유지함
    if (this.plugin.settings.gridCols === "flow") {
      this.measureFlowRowHeight();
      this.measureFlowHeaderHeight();
    }
    this.gridEl.empty();
    this.applyGridLayoutClasses(cards.length);

    if (cards.length === 0) {
      this.gridEl.createDiv({ cls: "fb-empty-grid", text: i18n.noMatches() });
      this.colResizersEl?.empty();
      return;
    }

    const isCarrying = this.carryPaths.length > 0;
    const isFlowMode = this.plugin.settings.gridCols === "flow";

    // [ID 6.5.39] 여러줄 모드도 카드를 쪼개지 않고 CSS Multi-Column(column-fill: auto)에 직접 배치해 하단 빈공간을 0으로 만듦
    cards.forEach((cardModel, cardIdx) => {
      this.renderCardElement(this.gridEl, cardModel, cardIdx, isCarrying, isFlowMode);
    });

    this.lastCanvasWidth = this.canvasEl.clientWidth;
    if (isFlowMode) {
      this.lastCanvasHeight = this.canvasEl.clientHeight;
      const prevRowH = this.cachedFlowRowH;
      const prevHeaderH = this.cachedFlowHeaderH;
      const liveRowH = this.measureFlowRowHeight();
      const liveHeaderH = this.measureFlowHeaderHeight();
      if (liveRowH !== prevRowH || liveHeaderH !== prevHeaderH) {
        this.applyGridLayoutClasses(cards.length);
        cards.forEach((_, idx) => this.updateFlowWindowDOM(idx));
      }
      this.reconcileFlowCardColumnBreaks();
    } else {
      this.syncCardRowSpansInPlace();
    }
    this.scheduleFlowColResizersSync();
  }

  // [ID 6.5.46] Flow 다단 너비 조절 바 + Vertical/Horizontal 열 분할 드래그 바 통합 동기화
  // -> 열 사이 여백에만 투명 히트존을 배치해 카드 스크롤바와 겹치지 않고,
  // -> Flow는 픽셀 단위 폭, Vertical/Horizontal은 1~6열 분할 스냅 + 플로팅 배지로 직관 조절함.
  private scheduleFlowColResizersSync(): void {
    if (this.flowResizerRaf !== null) {
      window.cancelAnimationFrame(this.flowResizerRaf);
    }
    this.flowResizerRaf = window.requestAnimationFrame(() => {
      this.flowResizerRaf = null;
      if (this.plugin.settings.gridCols === "flow") {
        this.syncFlowColResizers();
      } else {
        this.syncCardGridColResizers();
      }
    });
  }

  private positionCardGridColResizer(handleEl: HTMLElement, colIndex: number, colWidth: number): void {
    const gapCenter = FLOW_CANVAS_PAD_LEFT + colIndex * colWidth + (colIndex - 1) * GRID_GAP + GRID_GAP / 2;
    handleEl.style.left = `${Math.round(gapCenter - 7)}px`;
  }

  private syncCardGridColResizers(): void {
    if (!this.colResizersEl) return;
    this.colResizersEl.empty();
    const mode = this.plugin.settings.gridCols;
    if ((mode !== "vertical" && mode !== "horizontal") || this.renderedCards.length === 0) return;

    const availW = this.getCardGridAvailWidth();
    const effectiveCols = this.getEffectiveCardGridCols(availW);
    const colW = Math.max(GRID_CARD_MIN_WIDTH, (availW - (effectiveCols - 1) * GRID_GAP) / effectiveCols);
    const gridRect = this.gridEl.getBoundingClientRect();

    let numCols = effectiveCols;
    if (mode === "horizontal") {
      let maxRight = gridRect.left + colW;
      this.gridEl.querySelectorAll<HTMLElement>(".fb-card").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.right > maxRight) maxRight = r.right;
      });
      const totalSpan = Math.max(colW, maxRight - gridRect.left);
      numCols = Math.max(1, Math.round((totalSpan + GRID_GAP) / (colW + GRID_GAP)));
    } else {
      numCols = Math.max(1, Math.min(effectiveCols, this.renderedCards.length));
    }

    // 세로 스크롤 모드에서는 colResizersEl 높이를 그리드 전체 높이에 맞춰 아래쪽 카드 사이도 드래그 가능하게 함
    const targetH = Math.max(this.canvasEl.clientHeight, this.gridEl.scrollHeight + GRID_CANVAS_PAD_Y);
    this.colResizersEl.style.height = `${Math.round(targetH)}px`;

    // [ID 6.5.93] Horizontal 모드 각 열 시작선에 네이티브 CSS Scroll Snap 앵커 배치
    if (mode === "horizontal") {
      const pitch = colW + GRID_GAP;
      for (let colIdx = 0; colIdx < numCols; colIdx++) {
        const anchor = this.colResizersEl.createDiv({ cls: "fb-col-snap-anchor" });
        anchor.style.left = `${Math.round(FLOW_CANVAS_PAD_LEFT + colIdx * pitch)}px`;
      }
    }

    for (let k = 1; k <= numCols; k++) {
      const handle = this.colResizersEl.createDiv({
        cls: "fb-col-resizer",
        attr: {
          "data-col-index": String(k),
          "aria-label": i18n.colResizeAria()
        }
      });
      this.positionCardGridColResizer(handle, k, colW);

      handle.addEventListener("pointerdown", (e: PointerEvent) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();

        const startX = e.clientX;
        const startAvailW = this.getCardGridAvailWidth();
        const maxCols = this.getCardGridMaxCols(startAvailW);
        const startCols = this.getEffectiveCardGridCols(startAvailW);
        const startColW = Math.max(
          GRID_CARD_MIN_WIDTH,
          (startAvailW - (startCols - 1) * GRID_GAP) / startCols
        );
        const handleLeft = FLOW_CANVAS_PAD_LEFT + k * startColW + (k - 1) * GRID_GAP;
        const visualK = Math.max(
          1,
          Math.min(3, Math.round((handleLeft - this.canvasEl.scrollLeft) / (startColW + GRID_GAP)))
        );

        let latestCols = startCols;
        handle.addClass("is-dragging");
        this.canvasEl.addClass("is-col-resizing");
        document.body.addClass("fb-cursor-col-resize");
        this.showResizeBadge(i18n.colSplitBadge(latestCols), e.clientX, e.clientY);

        const allHandles = Array.from(this.colResizersEl.querySelectorAll<HTMLElement>(".fb-col-resizer"));

        const onMove = (ev: PointerEvent) => {
          const dx = ev.clientX - startX;
          const desiredW = Math.max(GRID_CARD_MIN_WIDTH, startColW + dx / visualK);
          const nextCols = Math.max(
            GRID_MIN_COLS,
            Math.min(maxCols, Math.round((startAvailW + GRID_GAP) / (desiredW + GRID_GAP)))
          );
          if (nextCols !== latestCols) {
            latestCols = nextCols;
            this.setCardGridColsSetting(latestCols);
            this.applyGridLayoutClasses(this.renderedCards.length);
            this.syncCardRowSpansInPlace();
            const nextColW = Math.max(
              GRID_CARD_MIN_WIDTH,
              (startAvailW - (latestCols - 1) * GRID_GAP) / latestCols
            );
            for (const h of allHandles) {
              const idx = Number(h.dataset.colIndex) || 1;
              this.positionCardGridColResizer(h, idx, nextColW);
            }
          }
          this.showResizeBadge(i18n.colSplitBadge(latestCols), ev.clientX, ev.clientY);
        };

        const onUp = () => {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          window.removeEventListener("pointercancel", onUp);
          handle.removeClass("is-dragging");
          this.canvasEl.removeClass("is-col-resizing");
          document.body.removeClass("fb-cursor-col-resize");
          this.hideResizeBadge();

          this.setCardGridColsSetting(latestCols);
          void this.plugin.saveSettings();
          this.scheduleFlowColResizersSync();
        };

        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
        window.addEventListener("pointercancel", onUp);
      });
    }
  }

  private positionFlowColResizer(handleEl: HTMLElement, colIndex: number, colWidth: number): void {
    const gapCenter = FLOW_CANVAS_PAD_LEFT + colIndex * colWidth + (colIndex - 1) * FLOW_COL_GAP + FLOW_COL_GAP / 2;
    handleEl.style.left = `${Math.round(gapCenter - 7)}px`;
  }

  private syncFlowColResizers(): void {
    if (!this.colResizersEl) return;
    this.colResizersEl.empty();
    this.colResizersEl.style.removeProperty("height");
    if (this.plugin.settings.gridCols !== "flow" || this.renderedCards.length === 0) return;

    this.reconcileFlowCardColumnBreaks();
    const colW = this.getEffectiveFlowColWidth();
    const gridRect = this.gridEl.getBoundingClientRect();
    const probes = Array.from(
      this.gridEl.querySelectorAll<HTMLElement>(".fb-row, .fb-card-header, .fb-empty-card")
    );
    let maxRight = gridRect.left + colW;
    for (const el of probes) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.right > maxRight) {
        maxRight = r.right;
      }
    }

    const totalSpan = Math.max(colW, maxRight - gridRect.left);
    const numCols = Math.max(1, Math.round((totalSpan + FLOW_COL_GAP) / (colW + FLOW_COL_GAP)));

    // [ID 6.5.93] Flow 모드 각 열 시작선에 네이티브 CSS Scroll Snap 앵커 배치
    const flowPitch = colW + FLOW_COL_GAP;
    for (let colIdx = 0; colIdx < numCols; colIdx++) {
      const anchor = this.colResizersEl.createDiv({ cls: "fb-col-snap-anchor" });
      anchor.style.left = `${Math.round(FLOW_CANVAS_PAD_LEFT + colIdx * flowPitch)}px`;
    }

    for (let k = 1; k <= numCols; k++) {
      const handle = this.colResizersEl.createDiv({
        cls: "fb-col-resizer",
        attr: {
          "data-col-index": String(k),
          "aria-label": this.plugin.settings.flowSplitMode ? i18n.colResizeAria() : i18n.flowColResizeAria()
        }
      });
      this.positionFlowColResizer(handle, k, colW);

      handle.addEventListener("pointerdown", (e: PointerEvent) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();

        const startX = e.clientX;
        const allHandles = Array.from(this.colResizersEl.querySelectorAll<HTMLElement>(".fb-col-resizer"));

        // [ID 6.5.108] Flow 열 분할 스냅 모드 드래그 -> 최소 폭(160px) 하한만 두고 초광폭 모니터에서 6분할 이상까지 자유 스냅
        if (this.plugin.settings.flowSplitMode) {
          const startAvailW = this.getCardGridAvailWidth();
          const maxCols = this.getFlowSplitMaxCols(startAvailW);
          const startCols = this.getEffectiveFlowCols(startAvailW);
          const startColW = this.getEffectiveFlowColWidth(startAvailW);
          const handleLeft = FLOW_CANVAS_PAD_LEFT + k * startColW + (k - 1) * FLOW_COL_GAP;
          const visualK = Math.max(
            1,
            Math.min(startCols, Math.round((handleLeft - this.canvasEl.scrollLeft) / (startColW + FLOW_COL_GAP)))
          );

          let latestCols = startCols;
          handle.addClass("is-dragging");
          this.canvasEl.addClass("is-col-resizing");
          document.body.addClass("fb-cursor-col-resize");
          this.showResizeBadge(i18n.colSplitBadge(latestCols), e.clientX, e.clientY);

          const onMove = (ev: PointerEvent) => {
            const dx = ev.clientX - startX;
            const desiredW = Math.max(GRID_CARD_MIN_WIDTH, startColW + dx / visualK);
            const nextCols = Math.max(
              GRID_MIN_COLS,
              Math.min(maxCols, Math.round((startAvailW + FLOW_COL_GAP) / (desiredW + FLOW_COL_GAP)))
            );
            if (nextCols !== latestCols) {
              latestCols = nextCols;
              this.plugin.settings.flowCols = latestCols;
              const nextColW = this.getEffectiveFlowColWidth(startAvailW);
              this.gridEl.style.setProperty("--fb-flow-col-width", `${nextColW}px`);
              for (const h of allHandles) {
                const idx = Number(h.dataset.colIndex) || 1;
                this.positionFlowColResizer(h, idx, nextColW);
              }
            }
            this.showResizeBadge(i18n.colSplitBadge(latestCols), ev.clientX, ev.clientY);
          };

          const onUp = () => {
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerup", onUp);
            window.removeEventListener("pointercancel", onUp);
            handle.removeClass("is-dragging");
            this.canvasEl.removeClass("is-col-resizing");
            document.body.removeClass("fb-cursor-col-resize");
            this.hideResizeBadge();

            this.plugin.settings.flowCols = latestCols;
            void this.plugin.saveSettings();
            this.syncFlowSplitModeState(false);
            this.scheduleFlowColResizersSync();
          };

          window.addEventListener("pointermove", onMove);
          window.addEventListener("pointerup", onUp);
          window.addEventListener("pointercancel", onUp);
          return;
        }

        const startW = this.clampFlowColWidth(this.plugin.settings.flowColumnWidth);
        let latestW = startW;

        handle.addClass("is-dragging");
        this.canvasEl.addClass("is-col-resizing");
        document.body.addClass("fb-cursor-col-resize");

        const onMove = (ev: PointerEvent) => {
          const dx = ev.clientX - startX;
          latestW = this.clampFlowColWidth(startW + dx / k);
          this.gridEl.style.setProperty("--fb-flow-col-width", `${latestW}px`);
          for (const h of allHandles) {
            const idx = Number(h.dataset.colIndex) || 1;
            this.positionFlowColResizer(h, idx, latestW);
          }
        };

        const onUp = () => {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          window.removeEventListener("pointercancel", onUp);
          handle.removeClass("is-dragging");
          this.canvasEl.removeClass("is-col-resizing");
          document.body.removeClass("fb-cursor-col-resize");

          this.plugin.settings.flowColumnWidth = latestW;
          void this.plugin.saveSettings();
          this.scheduleFlowColResizersSync();
        };

        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
        window.addEventListener("pointercancel", onUp);
      });
    }
  }

  private getFlowWindowKey(cardModel: BoardCardModel): string {
    return this.getCardOrderKey(cardModel);
  }

  // [ID 6.5.47] Flow 모드 카드 1열 꽉 찬 최대 행 수 정밀 산출
  // -> 다단 분할로 .fb-card-header/.fb-row의 BoundingRect 높이가 열 전체로 부풀어 오르는 오차를 막기 위해
  // -> 정상 범위(행 18~42px, 헤더 20~48px) 샘플만 채택하고 canvasEl 실측 높이를 안전 반영함.
  private measureFlowRowHeight(): number {
    if (this.gridEl) {
      const rows = this.gridEl.querySelectorAll<HTMLElement>(".fb-row");
      for (const r of Array.from(rows)) {
        const h = r.offsetHeight || r.getBoundingClientRect().height;
        if (h >= 18 && h <= 42) {
          this.cachedFlowRowH = Math.max(22, Math.min(38, h));
          return this.cachedFlowRowH;
        }
      }
    }
    return this.cachedFlowRowH;
  }

  private measureFlowHeaderHeight(): number {
    if (this.gridEl) {
      const headers = this.gridEl.querySelectorAll<HTMLElement>(".fb-card-header");
      for (const h of Array.from(headers)) {
        const rectH = h.offsetHeight || h.getBoundingClientRect().height;
        if (rectH >= 20 && rectH <= 48) {
          this.cachedFlowHeaderH = Math.ceil(rectH);
          return this.cachedFlowHeaderH;
        }
      }
    }
    return this.cachedFlowHeaderH;
  }

  // [ID 6.5.109] 옵시디언 테마 실측 행·헤더 높이 기반 양자화 Flow 열 높이 및 상·하단 크롬 분리 메트릭 계산
  // -> .fb-layout-flow 높이를 1열 카드 정확 높이(totalChrome + N*rowH)로 양자화해 1/3·1/2·1열·다열 하단선 정렬과 고아 푸터 방어를 달성함.
  private computeFlowColumnMetrics(isRootUnmoved = false): FlowColumnMetrics {
    const rowH = this.measureFlowRowHeight();
    const headerH = isRootUnmoved ? 0 : this.measureFlowHeaderHeight();
    // topChrome: border-top(1) + card pad-top(3) + header + body pad-top(2)
    const topChrome = isRootUnmoved ? 5 : headerH + 6;
    // bottomChrome: footer margin-top(2) + footer(21) + body pad-bottom(1) + card pad-bottom(3) + border-bottom(1) + DPI여유(2)
    const bottomChrome = FLOW_FOOTER_BASE_MARGIN_TOP + FLOW_FOOTER_HEIGHT + 7;
    const totalChrome = topChrome + bottomChrome;
    // canvasEl 상하 패딩(12+6) + 가로 스크롤바(8) 여유 반영
    const availH = Math.max(200, (this.canvasEl?.clientHeight || 720) - 26);
    const fullColRows = Math.max(6, Math.floor((availH - totalChrome) / rowH));
    const flowH = totalChrome + fullColRows * rowH;
    const firstColRows = Math.max(1, Math.floor((flowH - topChrome) / rowH));
    const midColRows = Math.max(1, Math.floor(flowH / rowH));
    const lastColRows = Math.max(1, Math.floor((flowH - bottomChrome) / rowH));
    return { rowH, topChrome, bottomChrome, totalChrome, flowH, fullColRows, firstColRows, midColRows, lastColRows };
  }

  // [ID 6.5.109] 푸터만 단독으로 다음 열 꼭대기에 삐져나가는 고아 푸터(orphan footer) 행 수 자동 회피
  private avoidOrphanFooterRows(rows: number, metrics: FlowColumnMetrics, preferDown = false): number {
    const clamped = Math.max(2, Math.min(FLOW_MAX_DRAG_ROWS, Math.round(rows)));
    if (clamped <= metrics.fullColRows) return clamped;

    if (clamped <= metrics.firstColRows) {
      return preferDown ? Math.min(FLOW_MAX_DRAG_ROWS, metrics.firstColRows + 1) : metrics.fullColRows;
    }

    let rem = clamped - metrics.firstColRows;
    let fullExtra = 0;
    while (rem > metrics.midColRows) {
      rem -= metrics.midColRows;
      fullExtra += 1;
    }
    if (rem > metrics.lastColRows) {
      const fitInCurrentCol = metrics.firstColRows + fullExtra * metrics.midColRows + metrics.lastColRows;
      const startNextColWithRow = metrics.firstColRows + (fullExtra + 1) * metrics.midColRows + 1;
      return preferDown ? Math.min(FLOW_MAX_DRAG_ROWS, startNextColWithRow) : fitInCurrentCol;
    }
    return clamped;
  }

  private colRatioToRows(colRatio: number, metrics: FlowColumnMetrics): number {
    const ratio = Math.max(FLOW_MIN_CUSTOM_COL_RATIO, Math.min(FLOW_MAX_CUSTOM_COL_RATIO, colRatio));
    if (ratio <= 1.0) {
      if (ratio >= 0.985) return metrics.fullColRows;
      const targetH = metrics.flowH * ratio;
      const rows = Math.round((targetH - metrics.totalChrome) / metrics.rowH);
      return Math.max(2, Math.min(metrics.fullColRows, rows));
    }

    const fullCols = Math.floor(ratio);
    const frac = ratio - fullCols;
    if (frac < 0.02) {
      const exactMulti =
        metrics.firstColRows + Math.max(0, fullCols - 2) * metrics.midColRows + metrics.lastColRows;
      return Math.max(2, Math.min(FLOW_MAX_DRAG_ROWS, exactMulti));
    }

    const baseRows = metrics.firstColRows + Math.max(0, fullCols - 1) * metrics.midColRows;
    const partialH = metrics.flowH * frac;
    const partialRows = Math.max(
      1,
      Math.min(metrics.lastColRows, Math.round((partialH - metrics.bottomChrome) / metrics.rowH))
    );
    return this.avoidOrphanFooterRows(baseRows + partialRows, metrics, false);
  }

  private rowsToColRatio(rows: number, metrics: FlowColumnMetrics): number {
    const safeRows = this.avoidOrphanFooterRows(rows, metrics, false);
    if (safeRows <= metrics.fullColRows) {
      if (safeRows === metrics.fullColRows) return 1.0;
      const raw = (safeRows * metrics.rowH + metrics.totalChrome) / metrics.flowH;
      return Math.max(FLOW_MIN_CUSTOM_COL_RATIO, Math.min(0.98, Math.round(raw * 1000) / 1000));
    }

    let rem = safeRows - metrics.firstColRows;
    let colIdx = 1;
    while (rem > metrics.lastColRows) {
      rem -= metrics.midColRows;
      colIdx += 1;
    }

    if (rem >= metrics.lastColRows) {
      return Math.min(FLOW_MAX_CUSTOM_COL_RATIO, colIdx + 1);
    }
    const frac = Math.max(
      0.05,
      Math.min(0.98, (rem * metrics.rowH + metrics.bottomChrome) / metrics.flowH)
    );
    return Math.min(FLOW_MAX_CUSTOM_COL_RATIO, Math.round((colIdx + frac) * 1000) / 1000);
  }

  // [ID 6.5.109] 2열·3열 정수 다열 마감 카드의 마지막 열 잔여 여백을 푸터 상단에 보정해 1열 바닥선과 일직선 정렬
  private computeMultiColFooterPadPx(renderedRows: number, metrics: FlowColumnMetrics): number {
    if (!Number.isFinite(renderedRows) || renderedRows <= metrics.fullColRows) return 0;
    let rem = renderedRows - metrics.firstColRows;
    while (rem > metrics.lastColRows) {
      rem -= metrics.midColRows;
    }
    if (rem !== metrics.lastColRows) return 0;
    const actualColH = rem * metrics.rowH + (metrics.bottomChrome - 2);
    const targetColH = metrics.flowH - 2;
    return Math.max(0, targetColH - actualColH);
  }

  private formatColRatio(ratio: number): string {
    const rounded = Math.round(ratio * 10) / 10;
    const numStr = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
    return i18n.flowColRatioUnit(numStr);
  }

  // [ID 6.5.109] Chromium CSS Multi-Column 드래그 리사이즈 중 뒤쪽 열 fragment 캐시 겹침 방지 (린트 안전 클래스 토글)
  private forceCleanFlowReflow(): void {
    if (!this.gridEl || !this.canvasEl) return;
    const savedScrollLeft = this.canvasEl.scrollLeft;
    this.gridEl.addClass("is-reflow-reset");
    void this.gridEl.offsetHeight;
    this.gridEl.removeClass("is-reflow-reset");
    void this.gridEl.offsetHeight;
    this.canvasEl.scrollLeft = savedScrollLeft;
  }

  // [ID 6.5.112] Flow 열 경계 빈 뚜껑·외로운 헤더 차단 -> 헤더 + 최소 1줄 이상 들어갈 때만 앞 열에 이어 붙이고, 부족하면 다음 열 꼭대기로 넘김
  private reconcileFlowCardColumnBreaks(): void {
    if (!this.gridEl || this.plugin.settings.gridCols !== "flow") return;
    const cardEls = Array.from(this.gridEl.querySelectorAll<HTMLElement>(".fb-card"));
    if (cardEls.length <= 1) return;

    for (const el of cardEls) {
      el.removeClass("is-flow-col-break");
    }

    for (let i = 1; i < cardEls.length; i++) {
      const cardEl = cardEls[i];
      const cardRects = Array.from(cardEl.getClientRects()).filter((r) => r.width > 0 && r.height > 0);
      if (cardRects.length === 0) continue;
      const firstCardRect = cardRects[0];

      const headerEl = cardEl.querySelector<HTMLElement>(".fb-card-header");
      const headerRects = headerEl
        ? Array.from(headerEl.getClientRects()).filter((r) => r.width > 0 && r.height > 0)
        : [];
      const headerRect = headerRects[0] ?? null;

      let shouldBreak = false;

      // 1) 빈 뚜껑 잘림: 카드 상단 테두리·패딩만 앞 열 바닥에 그려지고 헤더가 다음 열로 넘어간 경우
      if (headerRect && headerRect.left - firstCardRect.left > 20) {
        shouldBreak = true;
      }

      // 2) 외로운 헤더: 펼친 카드의 헤더만 앞 열 바닥에 남고 첫 번째 항목 줄이 다음 열로 넘어간 경우
      if (!shouldBreak && !cardEl.hasClass("is-section-collapsed")) {
        const firstRowEl = cardEl.querySelector<HTMLElement>(
          ".fb-card-body .fb-row, .fb-card-body .fb-empty-card, .fb-card-body .fb-spacer-row"
        );
        if (firstRowEl) {
          const rowRect = firstRowEl.getBoundingClientRect();
          if (rowRect.width > 0 && rowRect.height > 0) {
            const anchorLeft = headerRect ? headerRect.left : firstCardRect.left;
            if (rowRect.left - anchorLeft > 20) {
              shouldBreak = true;
            }
          }
        }
      }

      if (shouldBreak) {
        cardEl.addClass("is-flow-col-break");
      }
    }
  }

  private getFlowWindowLimitForConfig(cfg: FlowWindowSizeConfig, metrics: FlowColumnMetrics): number {
    switch (cfg.preset) {
      case "sm": {
        const slotH = (metrics.flowH - FLOW_CARD_GAP * 2) / 3;
        return Math.max(2, Math.floor((slotH - metrics.totalChrome) / metrics.rowH));
      }
      case "md": {
        const slotH = (metrics.flowH - FLOW_CARD_GAP) / 2;
        return Math.max(3, Math.floor((slotH - metrics.totalChrome) / metrics.rowH));
      }
      case "lg":
        return metrics.fullColRows;
      case "custom":
        if (typeof cfg.colRatio === "number" && Number.isFinite(cfg.colRatio) && cfg.colRatio > 0) {
          return this.colRatioToRows(cfg.colRatio, metrics);
        }
        return this.avoidOrphanFooterRows(cfg.rows ?? FLOW_WINDOW_SIZE, metrics, false);
      case "inf":
        return Number.POSITIVE_INFINITY;
    }
  }

  // [ID 6.5.109] Flow 카드의 설정된 표시 행 한도 반환 (inf는 Infinity · 파일 수 클램핑은 호출부에서 처리해 잠금 스페이서 지원)
  private getFlowWindowLimit(cardModel: BoardCardModel, cardIdx?: number): number {
    const key = this.getFlowWindowKey(cardModel);
    const cfg = this.plugin.getFlowWindowConfig(key);
    const isRootUnmoved =
      cardModel.isRootCard && (cardIdx === undefined ? this.renderedCards[0] === cardModel : cardIdx === 0);
    const metrics = this.computeFlowColumnMetrics(isRootUnmoved);
    return this.getFlowWindowLimitForConfig(cfg, metrics);
  }

  private getFlowWindowOffset(cardModel: BoardCardModel): number {
    const limit = this.getFlowWindowLimit(cardModel);
    const maxOffset = Number.isFinite(limit) ? Math.max(0, cardModel.items.length - limit) : 0;
    const saved = this.flowScrollOffsets.get(this.getFlowWindowKey(cardModel)) || 0;
    const clamped = Math.max(0, Math.min(saved, maxOffset));
    if (clamped !== saved) {
      this.flowScrollOffsets.set(this.getFlowWindowKey(cardModel), clamped);
    }
    return clamped;
  }

  private appendFlowLockSpacers(
    listEl: HTMLElement,
    renderedRowCount: number,
    limit: number,
    locked: boolean
  ): void {
    if (!locked || !Number.isFinite(limit)) return;
    const effectiveRendered = Math.max(1, renderedRowCount);
    const padRows = Math.max(0, limit - effectiveRendered);
    if (padRows <= 0) return;
    const frag = createFragment();
    for (let i = 0; i < padRows; i++) {
      frag.createDiv({ cls: "fb-spacer-row" });
    }
    listEl.appendChild(frag);
  }

  private syncCardLockBadge(cardEl: HTMLElement, cardIdx: number, locked: boolean): void {
    cardEl.toggleClass("is-height-locked", locked);
    const metaEl = cardEl.querySelector<HTMLElement>(".fb-card-header .fb-card-meta");
    if (!metaEl) return;
    const existing = metaEl.querySelector<HTMLElement>(".fb-card-lock-badge");
    if (locked) {
      if (!existing) {
        const badge = createSpan({
          cls: "fb-card-lock-badge",
          attr: { "aria-label": i18n.flowLockBadgeAria() }
        });
        setIcon(badge, "lock");
        badge.addEventListener("click", (e) => {
          e.stopPropagation();
          void this.toggleFlowCardHeightLock(cardIdx);
        });
        metaEl.prepend(badge);
      }
    } else if (existing) {
      existing.remove();
    }
  }

  // [ID 6.5.111] Flow 카드 높이 강제 고정(자물쇠) 토글 (푸터 버튼 · 헤더 배지 · L 단축키 공용)
  private async toggleFlowCardHeightLock(cardIdx: number): Promise<void> {
    if (this.plugin.settings.gridCols !== "flow") return;
    const cardModel = this.renderedCards[cardIdx];
    if (!cardModel || cardModel.isCollapsedSection) return;
    const winKey = this.getFlowWindowKey(cardModel);
    const cur = this.plugin.getFlowWindowConfig(winKey);
    const nextLocked = !cur.locked;
    const nextPreset = nextLocked && cur.preset === "inf" ? "lg" : cur.preset;
    await this.plugin.setFlowWindowConfig(winKey, {
      preset: nextPreset,
      colRatio: cur.colRatio,
      rows: cur.rows,
      locked: nextLocked
    });
    this.patchCardInPlace(cardIdx);
    this.scrollFocusedIntoView();
  }

  // [ID 6.5.110] 폴더별 개별 정렬(최신순↔이름순) 전환 및 기본값 복귀 (Shift+클릭·우클릭)
  private async toggleCardSortMode(cardIdx: number, resetToDefault: boolean): Promise<void> {
    const cardModel = this.renderedCards[cardIdx];
    if (!cardModel || cardModel.isRecentCard) return;
    const sortKey = this.getCardSortKey(cardModel.folderPath);
    if (resetToDefault) {
      await this.plugin.setFolderSortMode(sortKey, null);
    } else {
      const curSort = this.plugin.resolveFolderSortMode(sortKey);
      const nextSort: SortMode = curSort === "mtime" ? "name" : "mtime";
      await this.plugin.setFolderSortMode(sortKey, nextSort);
    }
    this.patchCardInPlace(cardIdx);
  }

  // [ID 6.5.59] 카드 헤더 카운트 간소화 -> 범위(1–15/41) 대신 폴더 전체 파일 수 숫자 1개만 표시해 제목 잘림과 시각적 잡음을 제거함
  private formatFlowCountLabel(cardModel: BoardCardModel, _isScrollableWindow: boolean): string {
    return String(cardModel.totalCount);
  }

  private updateFlowWindowDOM(cardIdx: number): void {
    const cardModel = this.renderedCards[cardIdx];
    if (!cardModel || this.plugin.settings.gridCols !== "flow" || cardModel.isCollapsedSection) return;
    const winKey = this.getFlowWindowKey(cardModel);
    const sizeCfg = this.plugin.getFlowWindowConfig(winKey);
    const isRootUnmoved = cardModel.isRootCard && cardIdx === 0;
    const metrics = this.computeFlowColumnMetrics(isRootUnmoved);
    const limit = this.getFlowWindowLimitForConfig(sizeCfg, metrics);
    const isScrollable = Number.isFinite(limit) && cardModel.items.length > limit;

    const cardEl = this.gridEl.querySelector<HTMLElement>(`.fb-card[data-card-index="${cardIdx}"]`);
    if (!cardEl) return;
    const listEl = cardEl.querySelector<HTMLElement>(".fb-card-body");
    if (!listEl) return;

    if (isScrollable) cardEl.setAttribute("data-windowed", "true");
    else cardEl.removeAttribute("data-windowed");

    const offset = isScrollable ? this.getFlowWindowOffset(cardModel) : 0;
    const endIdx = isScrollable ? Math.min(cardModel.items.length, offset + limit) : cardModel.items.length;
    const isCarrying = this.carryPaths.length > 0;
    const hasMore = isScrollable && endIdx < cardModel.items.length;
    cardEl.setAttribute("data-has-more", hasMore ? "true" : "false");

    // [ID 6.5.69] 증분 DOM 시프트 -> 1~4행 이동 시 기존 행·아이콘 DOM을 재사용하고 진입 행만 추가해 120fps 부드러운 스크롤 구현
    const prevStart = listEl.dataset.winStart !== undefined ? Number(listEl.dataset.winStart) : NaN;
    const prevEnd = listEl.dataset.winEnd !== undefined ? Number(listEl.dataset.winEnd) : NaN;
    const delta = offset - prevStart;
    const hasSpacers = listEl.querySelector(".fb-spacer-row") !== null;
    const sameSpan =
      !hasSpacers &&
      cardModel.items.length > 0 &&
      Number.isFinite(prevStart) &&
      Number.isFinite(prevEnd) &&
      endIdx - offset === prevEnd - prevStart &&
      listEl.children.length === prevEnd - prevStart;

    if (sameSpan && delta > 0 && delta <= 4) {
      for (let i = 0; i < delta; i++) {
        listEl.firstElementChild?.remove();
      }
      this.renderCardRows(listEl, cardModel, cardIdx, isCarrying, prevEnd, endIdx);
    } else if (sameSpan && delta < 0 && delta >= -4) {
      const count = -delta;
      for (let i = 0; i < count; i++) {
        listEl.lastElementChild?.remove();
      }
      const fragHost = createDiv();
      this.renderCardRows(fragHost, cardModel, cardIdx, isCarrying, offset, prevStart);
      listEl.prepend(...Array.from(fragHost.children));
    } else {
      listEl.empty();
      if (cardModel.items.length === 0) {
        listEl.createDiv({ cls: "fb-empty-card", text: i18n.emptyCard() });
      } else {
        this.renderCardRows(listEl, cardModel, cardIdx, isCarrying, offset, endIdx);
      }
      this.appendFlowLockSpacers(listEl, endIdx - offset, limit, Boolean(sizeCfg.locked));
    }
    listEl.dataset.winStart = String(offset);
    listEl.dataset.winEnd = String(endIdx);

    const countEl = cardEl.querySelector<HTMLElement>(".fb-count");
    if (countEl) {
      countEl.setText(this.formatFlowCountLabel(cardModel, isScrollable));
    }

    const footerEl = cardEl.querySelector<HTMLElement>(".fb-flow-scroll-footer");
    if (footerEl) {
      footerEl.toggleClass("is-unscrolled", !isScrollable);
      const renderedRowsForPad =
        sizeCfg.locked && Number.isFinite(limit)
          ? limit
          : Math.max(1, Math.min(cardModel.items.length, limit));
      const padPx = this.computeMultiColFooterPadPx(renderedRowsForPad, metrics);
      if (padPx > 0) footerEl.style.setProperty("--fb-footer-extra-gap", `${padPx}px`);
      else footerEl.style.removeProperty("--fb-footer-extra-gap");
    }

    if (isScrollable) {
      this.showFlowVertIndicator(cardIdx, true);
    } else if (this.flowVertActiveCardIdx === cardIdx) {
      this.hideFlowVertIndicator();
    }
  }

  private scheduleFlowWheelCommit(cardIdx: number): void {
    this.flowWheelPendingCards.add(cardIdx);
    if (this.flowWheelRaf !== null) return;
    this.flowWheelRaf = window.requestAnimationFrame(() => {
      this.flowWheelRaf = null;
      const batch = Array.from(this.flowWheelPendingCards);
      this.flowWheelPendingCards.clear();
      for (const idx of batch) {
        this.updateFlowWindowDOM(idx);
      }
    });
  }

  // [ID 6.5.67] Flow 모드 분할 열을 넘나드는 초슬림 세로 스크롤 인디케이터
  // -> 서브-행 분수 오프셋(accum/stepPx)과 동일 열 transform 이징(열 이동 시 순간 점프)을 결합해 끊김 없이 부드럽게 이동함.
  private hideFlowVertIndicator(): void {
    if (this.flowVertFadeTimer !== null) {
      window.clearTimeout(this.flowVertFadeTimer);
      this.flowVertFadeTimer = null;
    }
    this.flowVertActiveCardIdx = null;
    this.flowVertLastColX = null;
    this.flowVertIndicatorEl?.removeClass("is-visible");
    this.flowVertIndicatorEl?.removeClass("is-active");
  }

  private showFlowVertIndicator(cardIdx: number, isActiveScroll: boolean): void {
    if (!this.flowVertIndicatorEl || this.plugin.settings.gridCols !== "flow") return;
    const cardModel = this.renderedCards[cardIdx];
    if (!cardModel || cardModel.isCollapsedSection) {
      this.hideFlowVertIndicator();
      return;
    }
    const limit = this.getFlowWindowLimit(cardModel, cardIdx);
    const total = cardModel.items.length;
    if (!Number.isFinite(limit) || total <= limit) {
      if (this.flowVertActiveCardIdx === cardIdx) this.hideFlowVertIndicator();
      return;
    }

    const cardEl = this.gridEl.querySelector<HTMLElement>(`.fb-card[data-card-index="${cardIdx}"]`);
    if (!cardEl) return;
    const rows = Array.from(cardEl.querySelectorAll<HTMLElement>(".fb-row"));
    if (rows.length === 0) return;

    const canvasRect = this.canvasEl.getBoundingClientRect();
    const scrollL = this.canvasEl.scrollLeft;
    const scrollT = this.canvasEl.scrollTop;

    // 다단(column-fill: auto)으로 쪼개진 행들을 열 단위 세그먼트로 묶음
    const segments: Array<{ left: number; right: number; top: number; bottom: number; height: number }> = [];
    for (const row of rows) {
      const r = row.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) continue;
      const prev = segments[segments.length - 1];
      if (prev && Math.abs(r.left - prev.left) <= 18) {
        prev.top = Math.min(prev.top, r.top);
        prev.bottom = Math.max(prev.bottom, r.bottom);
        prev.right = Math.max(prev.right, r.right);
        prev.height = prev.bottom - prev.top;
      } else {
        segments.push({
          left: r.left,
          right: r.right,
          top: r.top,
          bottom: r.bottom,
          height: r.height
        });
      }
    }
    if (segments.length === 0) return;

    const totalTrackLen = segments.reduce((sum, s) => sum + s.height, 0);
    const winKey = this.getFlowWindowKey(cardModel);
    const offset = this.getFlowWindowOffset(cardModel);
    const maxOffset = Math.max(1, total - limit);
    const stepPx = Math.max(18, this.measureFlowRowHeight());
    const subFrac = (this.flowWheelAccum.get(winKey) || 0) / stepPx;
    const exactOffset = Math.max(0, Math.min(maxOffset, offset + subFrac));
    const ratio = exactOffset / maxOffset;

    const thumbH = Math.min(30, Math.max(18, Math.round(totalTrackLen * 0.16)));
    let remaining = ratio * totalTrackLen;
    let targetSeg = segments[segments.length - 1];
    for (const seg of segments) {
      if (remaining <= seg.height || seg === targetSeg) {
        targetSeg = seg;
        break;
      }
      remaining -= seg.height;
    }

    const localT = targetSeg.height > 0 ? Math.max(0, Math.min(1, remaining / targetSeg.height)) : 0;
    const clampedThumbH = Math.min(thumbH, Math.max(12, Math.round(targetSeg.height - 2)));
    const x = Math.round(targetSeg.right - canvasRect.left + scrollL + 2);
    const y = Math.round(
      targetSeg.top - canvasRect.top + scrollT + localT * Math.max(0, targetSeg.height - clampedThumbH)
    );

    const wasVisible = this.flowVertIndicatorEl.hasClass("is-visible");
    const jumpedColumn =
      !wasVisible ||
      this.flowVertActiveCardIdx !== cardIdx ||
      this.flowVertLastColX === null ||
      Math.abs(x - this.flowVertLastColX) > 20;

    this.flowVertActiveCardIdx = cardIdx;
    this.flowVertLastColX = x;
    this.flowVertIndicatorEl.style.height = `${clampedThumbH}px`;

    if (jumpedColumn) {
      // 첫 노출 또는 열을 건널 때는 대각선 비행을 막기 위해 transform만 즉시 점프
      this.flowVertIndicatorEl.addClass("is-jumping");
      this.flowVertIndicatorEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      void this.flowVertIndicatorEl.offsetWidth;
      this.flowVertIndicatorEl.removeClass("is-jumping");
    } else {
      this.flowVertIndicatorEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }

    this.flowVertIndicatorEl.addClass("is-visible");
    this.flowVertIndicatorEl.toggleClass("is-active", isActiveScroll);

    if (this.flowVertFadeTimer !== null) {
      window.clearTimeout(this.flowVertFadeTimer);
      this.flowVertFadeTimer = null;
    }
    if (isActiveScroll) {
      this.flowVertFadeTimer = window.setTimeout(() => {
        this.flowVertFadeTimer = null;
        this.flowVertIndicatorEl?.removeClass("is-active");
        this.flowVertIndicatorEl?.removeClass("is-visible");
        this.flowVertActiveCardIdx = null;
        this.flowVertLastColX = null;
      }, 850);
    }
  }

  private ensureFlowWindowIncludes(cardIdx: number, itemIndex: number): void {
    if (this.plugin.settings.gridCols !== "flow") return;
    const cardModel = this.renderedCards[cardIdx];
    if (!cardModel || cardModel.isCollapsedSection) return;
    const limit = this.getFlowWindowLimit(cardModel, cardIdx);
    if (!Number.isFinite(limit) || cardModel.items.length <= limit) return;

    const key = this.getFlowWindowKey(cardModel);
    const curOffset = this.getFlowWindowOffset(cardModel);
    let nextOffset = curOffset;

    if (itemIndex < curOffset) {
      nextOffset = itemIndex;
    } else if (itemIndex >= curOffset + limit) {
      nextOffset = itemIndex - limit + 1;
    }

    const maxOffset = Math.max(0, cardModel.items.length - limit);
    nextOffset = Math.max(0, Math.min(nextOffset, maxOffset));

    if (nextOffset !== curOffset) {
      this.flowScrollOffsets.set(key, nextOffset);
      this.updateFlowWindowDOM(cardIdx);
    }
  }

  private renderCardElement(
    parentEl: HTMLElement,
    cardModel: BoardCardModel,
    cardIdx: number,
    isCarrying: boolean,
    isFlowMode: boolean
  ): void {
    const isFocusedCard = !isCarrying && cardIdx === this.focusedCardIndex;
    const isCarryCard =
      isCarrying && cardIdx === this.carryCardIndex && this.carryTargetFolderPath === cardModel.folderPath;
    const winKey = this.getFlowWindowKey(cardModel);
    const flowSizeCfg = isFlowMode ? this.plugin.getFlowWindowConfig(winKey) : { preset: "md" as const, locked: false };
    const windowLimit = isFlowMode && !cardModel.isCollapsedSection ? this.getFlowWindowLimit(cardModel, cardIdx) : cardModel.items.length;
    const isScrollableWindow =
      isFlowMode && !cardModel.isCollapsedSection && Number.isFinite(windowLimit) && cardModel.items.length > windowLimit;
    const initOffset = isScrollableWindow ? this.getFlowWindowOffset(cardModel) : 0;
    const hasMoreInitially = isScrollableWindow && initOffset + windowLimit < cardModel.items.length;

    const cardKey = this.getCardOrderKey(cardModel);

    const cardEl = parentEl.createDiv({
      cls:
        "fb-card" +
        (cardModel.isRootCard ? " is-root-card" : "") +
        (cardModel.isRecentCard ? " is-recent-card" : "") +
        (cardModel.isRootCard && cardIdx > 0 ? " is-root-moved" : "") +
        (cardModel.isCollapsedSection ? " is-section-collapsed" : "") +
        (isFlowMode && flowSizeCfg.locked ? " is-height-locked" : "") +
        (isFocusedCard ? " is-focused-card" : "") +
        (isCarryCard ? " is-carry-target" : ""),
      attr: {
        // [ID 6.5.79] 최근 파일 카드는 가상 카드이므로 data-drop-folder를 부여하지 않아 드래그 드롭을 원천 차단함
        ...(!cardModel.isRecentCard ? { "data-drop-folder": cardModel.folderPath } : {}),
        "data-order-key": cardKey,
        "data-card-index": String(cardIdx),
        ...(isScrollableWindow ? { "data-windowed": "true" } : {}),
        ...(isFlowMode ? { "data-has-more": hasMoreInitially ? "true" : "false" } : {})
      }
    });

    if (!isFlowMode) {
      const units = this.resolveCardRowUnits(cardKey, this.renderedCards.length);
      cardEl.style.setProperty("--fb-card-row-span", String(units));
    }

    // [ID 6.5.42 / 6.5.92] 가상 슬라이딩 윈도우 휠 스크롤 핸들러 -> Shift+휠은 캔버스 가로 스크롤로 양보
    if (isFlowMode) {
      cardEl.addEventListener(
        "wheel",
        (e: WheelEvent) => {
          if (e.shiftKey) return;
          if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
          const liveModel = this.renderedCards[cardIdx];
          if (!liveModel || liveModel.isCollapsedSection) return;
          const curLimit = this.getFlowWindowLimit(liveModel);
          if (liveModel.items.length <= curLimit) return;
          e.preventDefault();
          e.stopPropagation();

          const stepPx = Math.max(18, this.measureFlowRowHeight());
          const curOffset = this.getFlowWindowOffset(liveModel);
          const maxOffset = Math.max(0, liveModel.items.length - curLimit);
          let accum = (this.flowWheelAccum.get(winKey) || 0) + e.deltaY;

          // 최상단·최하단 경계에서는 잔여 누적값을 즉시 0으로 정리해 역방향 스크롤 데드존 제거
          if ((curOffset <= 0 && accum < 0) || (curOffset >= maxOffset && accum > 0)) {
            accum = 0;
          }

          const rowSteps = Math.trunc(accum / stepPx);
          if (rowSteps === 0) {
            this.flowWheelAccum.set(winKey, accum);
            this.showFlowVertIndicator(cardIdx, true);
            return;
          }

          const nextOffset = Math.max(0, Math.min(curOffset + rowSteps, maxOffset));
          const remainder = nextOffset === 0 || nextOffset === maxOffset ? 0 : accum - rowSteps * stepPx;
          this.flowWheelAccum.set(winKey, remainder);

          if (nextOffset !== curOffset) {
            this.flowScrollOffsets.set(winKey, nextOffset);
            this.scheduleFlowWheelCommit(cardIdx);
          }
          this.showFlowVertIndicator(cardIdx, true);
        },
        { passive: false }
      );

      cardEl.addEventListener("pointerenter", () => {
        const liveModel = this.renderedCards[cardIdx];
        if (!liveModel || liveModel.isCollapsedSection) return;
        if (liveModel.items.length > this.getFlowWindowLimit(liveModel)) {
          this.showFlowVertIndicator(cardIdx, false);
        }
      });
      cardEl.addEventListener("pointerleave", () => {
        if (this.flowVertActiveCardIdx === cardIdx && this.flowVertFadeTimer === null) {
          this.hideFlowVertIndicator();
        }
      });
    }

    // [ID 6.5.38 / 6.5.58] 직속 카드 헤더 정책
    // -> 그리드·세로·가로 모드에서는 다른 카드와 통일감 있게 정식 카드 헤더(아이콘 + 제목 + 직속 배지 + 카운트)를 표시하고,
    // -> 여러줄(flow) 모드에서는 맨 앞(0번) 무헤더 + 상단 호버 손잡이, 이동 시 은은한 미니 헤더(C안)를 적용함.
    if (cardModel.isRootCard) {
      if (isFlowMode && cardIdx === 0) {
        const hoverZone = cardEl.createDiv({ cls: "fb-root-hover-zone" });
        const hoverGrip = hoverZone.createDiv({
          cls: "fb-root-hover-grip",
          attr: {
            draggable: "true",
            "aria-label": i18n.rootMoveGripAria()
          }
        });
        setIcon(hoverGrip, "grip-horizontal");
        hoverGrip.addEventListener("dragstart", (e) =>
          this.handleCardDragStart(e, ROOT_CARD_ORDER_KEY, cardModel.title)
        );
      } else if (isFlowMode) {
        const isHeaderFocused = isFocusedCard && this.focusedItemKey === CARD_HEADER_KEY;
        const rootHeader = cardEl.createDiv({
          cls: "fb-card-header is-root-moved-header" + (isHeaderFocused ? " is-header-focused" : ""),
          attr: { draggable: "true" }
        });
        const titleWrap = rootHeader.createDiv({ cls: "fb-card-title-wrap" });
        const gripIcon = titleWrap.createSpan({ cls: "fb-root-header-grip" });
        setIcon(gripIcon, "grip-horizontal");
        titleWrap.createSpan({ cls: "fb-card-title is-root-moved-title", text: cardModel.title });

        const metaEl = rootHeader.createDiv({ cls: "fb-card-meta" });
        metaEl.createSpan({
          cls: "fb-count",
          text: this.formatFlowCountLabel(cardModel, isScrollableWindow)
        });

        rootHeader.addEventListener("dragstart", (e) =>
          this.handleCardDragStart(e, ROOT_CARD_ORDER_KEY, cardModel.title)
        );
        rootHeader.addEventListener("click", () => {
          this.selectedPaths.clear();
          this.selectionAnchorIndex = null;
          this.focusedCardIndex = cardIdx;
          this.focusedItemKey = CARD_HEADER_KEY;
          this.syncFocusAndSelectionDOM();
          this.renderSelectionBar();
          this.scrollFocusedIntoView();
        });
      } else {
        // 그리드(2/3/4열) · 세로 · 가로 모드: 다른 카드들과 통일된 카드 헤더
        const isHeaderFocused = isFocusedCard && this.focusedItemKey === CARD_HEADER_KEY;
        const rootHeader = cardEl.createDiv({
          cls: "fb-card-header" + (isHeaderFocused ? " is-header-focused" : ""),
          attr: { draggable: "true" }
        });
        const titleWrap = rootHeader.createDiv({ cls: "fb-card-title-wrap" });
        const iconEl = titleWrap.createSpan({ cls: "fb-native-icon" });
        setIcon(iconEl, "inbox");
        titleWrap.createSpan({ cls: "fb-card-title", text: cardModel.title });
        titleWrap.createSpan({ cls: "fb-root-pill", text: i18n.directPill() });

        const metaEl = rootHeader.createDiv({ cls: "fb-card-meta" });
        metaEl.createSpan({
          cls: "fb-count",
          text: this.formatFlowCountLabel(cardModel, isScrollableWindow)
        });

        rootHeader.addEventListener("dragstart", (e) =>
          this.handleCardDragStart(e, ROOT_CARD_ORDER_KEY, cardModel.title)
        );
        rootHeader.addEventListener("click", () => {
          this.selectedPaths.clear();
          this.selectionAnchorIndex = null;
          this.focusedCardIndex = cardIdx;
          this.focusedItemKey = CARD_HEADER_KEY;
          this.syncFocusAndSelectionDOM();
          this.renderSelectionBar();
          this.scrollFocusedIntoView();
        });
      }
    } else if (cardModel.isRecentCard) {
      // [ID 6.5.79] 최근 수정 파일 가상 카드 헤더 -> 시계 아이콘·개수·순서 드래그·Flow 접기 지원, 폴더 진입/우클릭 메뉴 제외
      const isHeaderFocused = isFocusedCard && this.focusedItemKey === CARD_HEADER_KEY;
      const headerEl = cardEl.createDiv({
        cls: "fb-card-header" + (isHeaderFocused ? " is-header-focused" : "")
      });
      const titleWrap = headerEl.createDiv({ cls: "fb-card-title-wrap" });

      if (isFlowMode) {
        const sectionCaret = titleWrap.createSpan({
          cls: "tree-item-icon collapse-icon fb-section-caret" + (cardModel.isCollapsedSection ? " is-collapsed" : "")
        });
        setIcon(sectionCaret, "chevron-down");
        sectionCaret.addEventListener("click", (e) => {
          e.stopPropagation();
          this.focusedCardIndex = cardIdx;
          this.focusedItemKey = CARD_HEADER_KEY;
          this.toggleFlowSectionInPlace(cardIdx, RECENT_CARD_ORDER_KEY);
        });
      }

      const iconEl = titleWrap.createSpan({ cls: "fb-native-icon" });
      setIcon(iconEl, this.pickAvailableIcon(["clock", "history"]));
      titleWrap.createSpan({ cls: "fb-card-title", text: cardModel.title });

      if (isFlowMode) {
        headerEl.createDiv({ cls: "fb-section-rule" });
      }

      const metaEl = headerEl.createDiv({ cls: "fb-card-meta" });
      metaEl.createSpan({
        cls: "fb-count",
        text: this.formatFlowCountLabel(cardModel, isScrollableWindow)
      });

      headerEl.setAttr("draggable", "true");
      headerEl.addEventListener("dragstart", (e) =>
        this.handleCardDragStart(e, RECENT_CARD_ORDER_KEY, cardModel.title)
      );

      headerEl.addEventListener("click", () => {
        this.selectedPaths.clear();
        this.selectionAnchorIndex = null;
        this.focusedCardIndex = cardIdx;
        this.focusedItemKey = CARD_HEADER_KEY;
        if (isFlowMode) {
          this.toggleFlowSectionInPlace(cardIdx, RECENT_CARD_ORDER_KEY);
          return;
        }
        this.syncFocusAndSelectionDOM();
        this.renderSelectionBar();
        this.scrollFocusedIntoView();
      });
    } else {
      const isHeaderFocused = isFocusedCard && this.focusedItemKey === CARD_HEADER_KEY;
      const headerEl = cardEl.createDiv({
        cls: "fb-card-header" + (isHeaderFocused ? " is-header-focused" : "")
      });
      const titleWrap = headerEl.createDiv({ cls: "fb-card-title-wrap" });

      if (isFlowMode) {
        const sectionCaret = titleWrap.createSpan({
          cls: "tree-item-icon collapse-icon fb-section-caret" + (cardModel.isCollapsedSection ? " is-collapsed" : "")
        });
        setIcon(sectionCaret, "chevron-down");
        sectionCaret.addEventListener("click", (e) => {
          e.stopPropagation();
          this.focusedCardIndex = cardIdx;
          this.focusedItemKey = CARD_HEADER_KEY;
          this.toggleFlowSectionInPlace(cardIdx, cardModel.folderPath);
        });
      }

      const iconEl = titleWrap.createSpan({ cls: "fb-native-icon" });
      const nameEl = titleWrap.createSpan({ cls: "fb-card-title", text: cardModel.title });
      this.applyItemTextStyle(nameEl, cardModel.folderPath);
      applyNativeDecoration(this.app, cardModel.folderPath, iconEl, nameEl, "folder", !cardModel.isCollapsedSection);

      if (isFlowMode) {
        headerEl.createDiv({ cls: "fb-section-rule" });
      }

      const metaEl = headerEl.createDiv({ cls: "fb-card-meta" });
      metaEl.createSpan({
        cls: "fb-count",
        text: this.formatFlowCountLabel(cardModel, isScrollableWindow)
      });

      headerEl.setAttr("draggable", "true");
      headerEl.addEventListener("dragstart", (e) =>
        this.handleCardDragStart(e, cardModel.folderPath, cardModel.title)
      );

      const drillBtn = metaEl.createEl("button", {
        cls: "clickable-icon fb-drill-btn",
        attr: { "aria-label": i18n.openItemAria(cardModel.title) }
      });
      setIcon(drillBtn, "arrow-right");
      drillBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.navigateToFolder(cardModel.folderPath);
      });

      // [ID 6.5.50] 전 모드(Flow · Horizontal · Vertical) 공통: 실수 진입을 막기 위해 폴더 헤더 더블클릭 진입을 비활성화하고 우측 → 버튼·Enter로 통일함.
      headerEl.addEventListener("contextmenu", (e) => {
        const folder = getFolderByPath(this.app, cardModel.folderPath);
        if (folder) this.openContextMenu(e, folder);
      });

      headerEl.addEventListener("click", () => {
        this.selectedPaths.clear();
        this.selectionAnchorIndex = null;
        this.focusedCardIndex = cardIdx;
        this.focusedItemKey = CARD_HEADER_KEY;
        if (isFlowMode) {
          this.toggleFlowSectionInPlace(cardIdx, cardModel.folderPath);
          return;
        }
        this.syncFocusAndSelectionDOM();
        this.renderSelectionBar();
        this.scrollFocusedIntoView();
      });
    }

    if (isFlowMode) {
      this.syncCardLockBadge(cardEl, cardIdx, Boolean(flowSizeCfg.locked));
    }

    this.renderCardBodyAndFooter(cardEl, cardModel, cardIdx, isCarrying, isFlowMode);

    // [ID 6.5.60] Vertical/Horizontal 공용 카드 하단 드래그 세로 분할 리사이저 (최소 150px 방어 · 더블클릭 1/2↔전체 토글)
    // -> DOM 재생성 없이 --fb-card-row-span만 인플레이스 갱신해 60fps로 카드별 원하는 높이 분할을 조절함.
    if (!isFlowMode) {
      const resizeBottom = cardEl.createDiv({
        cls: "fb-card-resize-bottom",
        attr: { "aria-label": i18n.cardHeightResizeAria() }
      });

      resizeBottom.addEventListener("dblclick", (e: MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        const curUnits = this.resolveCardRowUnits(cardKey, this.renderedCards.length);
        const nextUnits = curUnits >= GRID_ROW_UNITS_TOTAL ? 6 : GRID_ROW_UNITS_TOTAL;
        const allowed = this.getAllowedCardRowUnits(this.getCardGridAvailHeight());
        const clamped = allowed.find((u) => u >= nextUnits) ?? allowed[allowed.length - 1];
        this.syncCardRowSpansInPlace({ cardKey, units: clamped });
        void this.plugin.setCardRowUnits(this.getActiveCardGridMode(), cardKey, clamped);
        this.scheduleFlowColResizersSync();
      });

      resizeBottom.addEventListener("pointerdown", (e: PointerEvent) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();

        const startY = e.clientY;
        const startH = cardEl.getBoundingClientRect().height;
        const availH = this.getCardGridAvailHeight();
        const unitRowH = this.computeUnitRowHeight(availH);
        const allowed = this.getAllowedCardRowUnits(availH);
        let latestUnits = this.resolveCardRowUnits(cardKey, this.renderedCards.length);

        resizeBottom.addClass("is-dragging");
        cardEl.addClass("is-resizing");
        document.body.addClass("fb-cursor-row-resize");
        this.showResizeBadge(this.formatCardRowUnitsLabel(latestUnits), e.clientX, e.clientY);

        const onMove = (ev: PointerEvent) => {
          const dy = ev.clientY - startY;
          const desiredH = Math.max(GRID_CARD_MIN_HEIGHT, startH + dy);
          let bestUnit = allowed[0];
          let bestDist = Infinity;
          for (const u of allowed) {
            const h = this.getCardHeightForUnits(u, unitRowH);
            const dist = Math.abs(h - desiredH);
            if (dist < bestDist) {
              bestDist = dist;
              bestUnit = u;
            }
          }
          if (bestUnit !== latestUnits) {
            latestUnits = bestUnit;
            this.syncCardRowSpansInPlace({ cardKey, units: latestUnits });
          }
          const isAtMin = latestUnits === allowed[0] && startH + dy < GRID_CARD_MIN_HEIGHT;
          const label = isAtMin
            ? i18n.cardRowUnitsMinBadge(latestUnits)
            : this.formatCardRowUnitsLabel(latestUnits);
          this.showResizeBadge(label, ev.clientX, ev.clientY);
        };

        const onUp = () => {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          window.removeEventListener("pointercancel", onUp);
          resizeBottom.removeClass("is-dragging");
          cardEl.removeClass("is-resizing");
          document.body.removeClass("fb-cursor-row-resize");
          this.hideResizeBadge();

          void this.plugin.setCardRowUnits(this.getActiveCardGridMode(), cardKey, latestUnits);
          this.scheduleFlowColResizersSync();
        };

        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
        window.addEventListener("pointercancel", onUp);
      });
    }
  }

  // [ID 6.5.54 / 6.5.109] 카드 본문·전용 하단 푸터(1/3·1/2·1열·∞ + 자물쇠 고정 + 폴더별 정렬 + 상대 비율 드래그) 렌더링
  // -> 전용 21px 푸터 공간으로 마지막 파일명 가림을 제거하고, 평소엔 숨은 항목이 있을 때만 은은한 ··· 점 3개를 표시함.
  private renderCardBodyAndFooter(
    cardEl: HTMLElement,
    cardModel: BoardCardModel,
    cardIdx: number,
    isCarrying: boolean,
    isFlowMode: boolean
  ): HTMLElement | null {
    if (cardModel.isCollapsedSection) return null;

    const winKey = this.getFlowWindowKey(cardModel);
    const sizeCfg = isFlowMode ? this.plugin.getFlowWindowConfig(winKey) : { preset: "md" as const, locked: false };
    const isRootUnmoved = cardModel.isRootCard && cardIdx === 0;
    const metrics = isFlowMode ? this.computeFlowColumnMetrics(isRootUnmoved) : null;
    const windowLimit =
      isFlowMode && metrics ? this.getFlowWindowLimitForConfig(sizeCfg, metrics) : cardModel.items.length;
    const isScrollableWindow =
      isFlowMode && Number.isFinite(windowLimit) && cardModel.items.length > windowLimit;

    // 네이티브 탐색기 본문 (빈 공간 우클릭 시 해당 카드 폴더의 네이티브 생성 메뉴 표시)
    const listEl = cardEl.createDiv({ cls: "fb-card-body nav-files-container" });
    listEl.addEventListener("click", (e) => {
      if ((e.target as HTMLElement | null)?.closest(".fb-row")) return;
      this.selectedPaths.clear();
      this.selectionAnchorIndex = null;
      this.focusedCardIndex = cardIdx;
      if (cardModel.items.length === 0) {
        this.focusedItemKey = cardModel.isRootCard ? null : CARD_HEADER_KEY;
      }
      this.syncFocusAndSelectionDOM();
      this.renderSelectionBar();
    });
    listEl.addEventListener("contextmenu", (e) => {
      if ((e.target as HTMLElement | null)?.closest(".fb-row")) return;
      const folder = getFolderByPath(this.app, cardModel.folderPath);
      if (folder) this.openContextMenu(e, folder);
    });

    const startIdx = isScrollableWindow ? this.getFlowWindowOffset(cardModel) : 0;
    const endIdx = isScrollableWindow
      ? Math.min(cardModel.items.length, startIdx + windowLimit)
      : cardModel.items.length;

    if (cardModel.items.length === 0) {
      listEl.createDiv({ cls: "fb-empty-card", text: i18n.emptyCard() });
    } else {
      this.renderCardRows(listEl, cardModel, cardIdx, isCarrying, startIdx, endIdx);
      listEl.dataset.winStart = String(startIdx);
      listEl.dataset.winEnd = String(endIdx);
    }

    if (isFlowMode) {
      this.appendFlowLockSpacers(listEl, endIdx - startIdx, windowLimit, Boolean(sizeCfg.locked));
      const hasMore = isScrollableWindow && endIdx < cardModel.items.length;
      cardEl.setAttribute("data-has-more", hasMore ? "true" : "false");
    }

    if (isFlowMode && metrics) {
      const footer = cardEl.createDiv({
        cls: "fb-flow-scroll-footer" + (isScrollableWindow ? "" : " is-unscrolled"),
        attr: { "aria-label": i18n.flowFooterAria() }
      });

      const renderedRowsForPad =
        sizeCfg.locked && Number.isFinite(windowLimit)
          ? windowLimit
          : Math.max(1, Math.min(cardModel.items.length, windowLimit));
      const initialFooterPad = this.computeMultiColFooterPadPx(renderedRowsForPad, metrics);
      if (initialFooterPad > 0) {
        footer.style.setProperty("--fb-footer-extra-gap", `${initialFooterPad}px`);
      }

      // 평소 숨은 항목이 남아 있을 때만 표시되는 무간섭 가로 점 3개(···)
      const moreDots = footer.createSpan({ cls: "fb-more-dots", attr: { "aria-hidden": "true" } });
      moreDots.createSpan();
      moreDots.createSpan();
      moreDots.createSpan();

      // 좌측 그룹: 1/3 · 1/2 · 1열 · ∞ 프리셋 + 🔒 자물쇠 고정 토글
      const presetGroup = footer.createDiv({ cls: "fb-flow-preset-group" });
      const sizePresets: Array<{ preset: "sm" | "md" | "lg" | "inf"; label: string; aria: string }> = [
        { preset: "sm", label: i18n.flowPresetSm(), aria: i18n.flowPresetSmAria() },
        { preset: "md", label: i18n.flowPresetMd(), aria: i18n.flowPresetMdAria() },
        { preset: "lg", label: i18n.flowPresetLg(), aria: i18n.flowPresetLgAria() },
        { preset: "inf", label: i18n.flowPresetInf(), aria: i18n.flowPresetInfAria() }
      ];

      for (const item of sizePresets) {
        const isActive = sizeCfg.preset === item.preset;
        const btn = presetGroup.createEl("button", {
          cls: "fb-flow-size-btn" + (isActive ? " is-active" : ""),
          text: item.label,
          attr: { type: "button", "aria-label": item.aria }
        });
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const locked = item.preset === "inf" ? false : Boolean(sizeCfg.locked);
          void this.plugin.setFlowWindowConfig(winKey, { preset: item.preset, locked });
          this.patchCardInPlace(cardIdx);
          this.scrollFocusedIntoView();
        });
      }

      const lockBtn = presetGroup.createEl("button", {
        cls: "fb-flow-size-btn fb-flow-lock-btn" + (sizeCfg.locked ? " is-active" : ""),
        attr: {
          type: "button",
          "aria-label": sizeCfg.locked ? i18n.flowLockAriaOn() : i18n.flowLockAriaOff()
        }
      });
      setIcon(lockBtn, sizeCfg.locked ? "lock" : "unlock");
      lockBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        void this.toggleFlowCardHeightLock(cardIdx);
      });

      // 우측 그룹: 폴더별 개별 정렬 버튼 + 상대 열 비율(colRatio) 드래그 핸들
      const rightGroup = footer.createDiv({ cls: "fb-flow-footer-right" });

      if (!cardModel.isRecentCard) {
        const sortKey = this.getCardSortKey(cardModel.folderPath);
        const hasSortOverride = this.plugin.getFolderSortMode(sortKey) !== null;
        const effectiveSort = this.plugin.resolveFolderSortMode(sortKey);
        const sortLabel = effectiveSort === "mtime" ? i18n.sortLabelMtime() : i18n.sortLabelName();

        const sortBtn = rightGroup.createEl("button", {
          cls: "fb-flow-size-btn fb-flow-sort-btn" + (hasSortOverride ? " is-active" : ""),
          attr: {
            type: "button",
            "aria-label": hasSortOverride
              ? i18n.flowCardSortOverrideAria(sortLabel)
              : i18n.flowCardSortDefaultAria(sortLabel)
          }
        });
        setIcon(
          sortBtn,
          effectiveSort === "mtime"
            ? "clock"
            : this.pickAvailableIcon(["arrow-down-az", "arrow-down-a-z", "arrow-up-down"], "arrow-up-down")
        );
        sortBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          void this.toggleCardSortMode(cardIdx, e.shiftKey);
        });
        sortBtn.addEventListener("contextmenu", (e) => {
          e.preventDefault();
          e.stopPropagation();
          void this.toggleCardSortMode(cardIdx, true);
        });
      }

      const dragHandle = rightGroup.createEl("button", {
        cls: "fb-flow-height-drag",
        attr: { type: "button" }
      });
      const renderDragLabel = (labelText?: string) => {
        dragHandle.empty();
        const iconSpan = dragHandle.createSpan({ cls: "fb-flow-drag-icon" });
        setIcon(iconSpan, "chevrons-up-down");
        if (labelText) {
          dragHandle.createSpan({ cls: "fb-flow-drag-label", text: labelText });
        }
      };

      if (sizeCfg.preset === "custom") {
        if (typeof sizeCfg.colRatio === "number" && Number.isFinite(sizeCfg.colRatio)) {
          const ratioStr = this.formatColRatio(sizeCfg.colRatio);
          renderDragLabel(ratioStr);
          dragHandle.setAttr("aria-label", i18n.flowDragHandleRatioAria(ratioStr, windowLimit));
        } else {
          const fallbackRows = sizeCfg.rows ?? FLOW_WINDOW_SIZE;
          renderDragLabel(i18n.flowDragRows(fallbackRows));
          dragHandle.setAttr("aria-label", i18n.flowDragHandleRowsAria(fallbackRows));
        }
      } else {
        renderDragLabel(undefined);
        dragHandle.setAttr("aria-label", i18n.flowDragHandleAria());
      }

      // [ID 6.5.55 / 6.5.109] 상하 + 좌우 다단 상대 열 비율(colRatio) 드래그 리사이징 (자동 잠금 + 고아 푸터 회피)
      dragHandle.addEventListener("pointerdown", (e: PointerEvent) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();

        const startX = e.clientX;
        const startY = e.clientY;
        const liveMetrics = this.computeFlowColumnMetrics(isRootUnmoved);
        const rawInit = Number.isFinite(windowLimit)
          ? windowLimit
          : Math.max(4, Math.min(40, cardModel.items.length || 4));
        const initialRows = this.avoidOrphanFooterRows(rawInit, liveMetrics, false);
        const colPitch = this.getEffectiveFlowColWidth() + FLOW_COL_GAP;

        let currentRows = initialRows;
        let currentRatio = this.rowsToColRatio(currentRows, liveMetrics);
        let didDrag = false;

        cardEl.addClass("is-height-dragging");
        footer.addClass("is-resizing");
        document.body.addClass("fb-cursor-ns-resize");

        const onMove = (ev: PointerEvent) => {
          const dx = ev.clientX - startX;
          const dy = ev.clientY - startY;
          if (!didDrag && Math.hypot(dx, dy) >= 3) {
            didDrag = true;
          }
          if (!didDrag) return;

          const effectiveDx = Math.abs(dx) < 28 ? 0 : dx > 0 ? dx - 28 : dx + 28;
          const deltaRows = Math.round(dy / liveMetrics.rowH + (effectiveDx / colPitch) * liveMetrics.fullColRows);
          const rawNext = Math.max(2, Math.min(FLOW_MAX_DRAG_ROWS, initialRows + deltaRows));
          const nextRows = this.avoidOrphanFooterRows(rawNext, liveMetrics, rawNext > currentRows);
          if (nextRows === currentRows) return;

          currentRows = nextRows;
          currentRatio = this.rowsToColRatio(currentRows, liveMetrics);
          this.plugin.settings.flowWindowSizes[winKey] = {
            preset: "custom",
            colRatio: currentRatio,
            rows: currentRows,
            locked: true
          };
          this.updateFlowWindowDOM(cardIdx);
          renderDragLabel(`${this.formatColRatio(currentRatio)}(${currentRows})`);
          this.forceCleanFlowReflow();
          this.reconcileFlowCardColumnBreaks();
        };

        const onUp = () => {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          window.removeEventListener("pointercancel", onUp);
          cardEl.removeClass("is-height-dragging");
          footer.removeClass("is-resizing");
          document.body.removeClass("fb-cursor-ns-resize");

          if (!didDrag) return;
          void this.plugin.setFlowWindowConfig(winKey, {
            preset: "custom",
            colRatio: currentRatio,
            rows: currentRows,
            locked: true
          });
          this.patchCardInPlace(cardIdx);
          this.scheduleFlowColResizersSync();
        };

        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
        window.addEventListener("pointercancel", onUp);
      });
    }

    return listEl;
  }

  // [ID 6.5.105] DocumentFragment 일괄 조립 + 1회 DOM 삽입으로 매 행 레이아웃 스래싱(getComputedStyle 반복)을 제거함
  private renderCardRows(
    listEl: HTMLElement,
    cardModel: BoardCardModel,
    cardIdx: number,
    isCarrying: boolean,
    startIdx: number,
    endIdx: number
  ): void {
    const cutSet = new Set(this.clipboardMode === "cut" ? this.clipboardPaths : []);
    const frag = createFragment();

    for (let itemIdx = startIdx; itemIdx < endIdx && itemIdx < cardModel.items.length; itemIdx++) {
      const item = cardModel.items[itemIdx];
      const isFocused = !isCarrying && cardIdx === this.focusedCardIndex && this.focusedItemKey === item.key;
      const isCut = cutSet.has(item.path);

      if (item.type === "folder") {
        const isSelected = this.selectedPaths.has(item.path);
        const isPinned = !cardModel.isRecentCard && this.plugin.isItemPinned(item.path);
        const isCarryFolder =
          isCarrying && cardIdx === this.carryCardIndex && this.carryTargetFolderPath === item.path;
        const hasTreeGuides = item.depth > 0;
        const row = createDiv({
          cls:
            "tree-item-self is-clickable nav-folder-title fb-row" +
            (hasTreeGuides ? " has-tree-guides" : "") +
            (isSelected ? " is-selected" : "") +
            (isFocused ? " is-focused" : "") +
            (isCut ? " is-cut" : "") +
            (isPinned ? " is-pinned" : "") +
            (isCarryFolder ? " is-carry-target" : ""),
          attr: {
            "data-path": item.path,
            "data-drag-path": item.path,
            "data-drop-folder": item.path,
            "data-item-key": item.key,
            "data-card-index": String(cardIdx),
            ...(isPinned ? { "data-pinned": "true" } : {}),
            draggable: "true"
          }
        });
        row.style.paddingLeft = `${8 + item.depth * 14}px`;
        if (hasTreeGuides) {
          // [ID 6.5.101] .tree-item-self::before 충돌(옵시디언 app.css·아이콘 테마) 방지를 위해 전용 span 사용
          const guideEl = row.createSpan({ cls: "fb-row-guides", attr: { "aria-hidden": "true" } });
          guideEl.style.setProperty("--fb-tree-depth", String(item.depth));
        }

        const caret = row.createSpan({
          cls: "tree-item-icon collapse-icon" + (item.expanded ? "" : " is-collapsed")
        });
        setIcon(caret, "chevron-down");

        const fIcon = row.createSpan({ cls: "fb-native-icon" });
        const fTitle = row.createSpan({ cls: "tree-item-inner nav-folder-title-content" });
        const fLabel = fTitle.createSpan({ cls: "fb-name-label", text: item.name });
        this.applyItemTextStyle(fLabel, item.path);
        applyNativeDecoration(this.app, item.path, fIcon, fTitle, "folder", Boolean(item.expanded));

        if (isPinned) {
          const pinBtn = row.createEl("button", {
            cls: "clickable-icon fb-row-pin-btn",
            attr: { type: "button", "aria-label": i18n.unpinClickAria() }
          });
          setIcon(pinBtn, "pin");
          pinBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            void this.togglePinForTargets([item.path]);
          });
        }

        if (item.childCount !== undefined) {
          row.createSpan({ cls: "fb-row-count", text: String(item.childCount) });
        }

        // [ID 6.5.50] 전 모드(Flow · Horizontal · Vertical) 공통: 하위 폴더 행 호버·포커스 시 우측 → 진입 버튼 제공 + 더블클릭 오진입 비활성화
        const rowDrillBtn = row.createEl("button", {
          cls: "clickable-icon fb-row-drill-btn",
          attr: { "aria-label": i18n.openItemAria(item.name) }
        });
        setIcon(rowDrillBtn, "arrow-right");
        rowDrillBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.enterInlineSubfolderLevel(item.path);
        });

        row.addEventListener("click", (e) => {
          e.stopPropagation();
          if (e.shiftKey && cardIdx === this.focusedCardIndex) {
            const anchor = this.selectionAnchorIndex ?? this.findFocusedCardAndIndex().itemIndex;
            const safeAnchor = anchor >= 0 ? anchor : itemIdx;
            this.selectionAnchorIndex = safeAnchor;
            this.selectRangeInCard(cardIdx, safeAnchor, itemIdx);
            return;
          }
          if (e.metaKey || e.ctrlKey) {
            this.focusedCardIndex = cardIdx;
            this.focusedItemKey = item.key;
            this.selectionAnchorIndex = itemIdx;
            if (this.selectedPaths.has(item.path)) this.selectedPaths.delete(item.path);
            else this.selectedPaths.add(item.path);
            this.syncFocusAndSelectionDOM();
            this.renderSelectionBar();
            return;
          }
          this.focusedCardIndex = cardIdx;
          this.focusedItemKey = item.key;
          this.selectedPaths.clear();
          this.selectionAnchorIndex = null;
          this.toggleInlineSubfolderInPlace(cardIdx, item.path);
        });

        row.addEventListener("contextmenu", (e) => {
          const folder = getFolderByPath(this.app, item.path);
          if (folder) this.openContextMenu(e, folder, !cardModel.isRecentCard);
        });
        row.addEventListener("dragstart", (e) => this.handleDragStart(e, item.path));
        frag.appendChild(row);
      } else {
        const isSelected = this.selectedPaths.has(item.path);
        const isPinned = !cardModel.isRecentCard && this.plugin.isItemPinned(item.path);
        const hasTreeGuides = item.depth > 0;
        const row = createDiv({
          cls:
            "tree-item-self is-clickable nav-file-title fb-row" +
            (hasTreeGuides ? " has-tree-guides" : "") +
            (isSelected ? " is-selected" : "") +
            (isFocused ? " is-focused" : "") +
            (isCut ? " is-cut" : "") +
            (isPinned ? " is-pinned" : ""),
          attr: {
            "data-path": item.path,
            "data-drag-path": item.path,
            "data-item-key": item.key,
            "data-card-index": String(cardIdx),
            ...(isPinned ? { "data-pinned": "true" } : {}),
            draggable: "true"
          }
        });
        row.style.paddingLeft = `${10 + item.depth * 14}px`;
        if (hasTreeGuides) {
          const guideEl = row.createSpan({ cls: "fb-row-guides", attr: { "aria-hidden": "true" } });
          guideEl.style.setProperty("--fb-tree-depth", String(item.depth));
        }

        const nIcon = row.createSpan({ cls: "fb-native-icon" });
        const nTitle = row.createSpan({ cls: "tree-item-inner nav-file-title-content" });
        const nLabel = nTitle.createSpan({ cls: "fb-name-label", text: item.name });
        this.applyItemTextStyle(nLabel, item.path);
        applyNativeDecoration(this.app, item.path, nIcon, nTitle, "file-text");

        if (isPinned) {
          const pinBtn = row.createEl("button", {
            cls: "clickable-icon fb-row-pin-btn",
            attr: { type: "button", "aria-label": i18n.unpinClickAria() }
          });
          setIcon(pinBtn, "pin");
          pinBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            void this.togglePinForTargets([item.path]);
          });
        }

        row.addEventListener("click", (e) => this.handleFileClick(e, item.path, cardIdx, itemIdx));
        row.addEventListener("dblclick", (e) => {
          const file = getFileByPath(this.app, item.path);
          if (file) void this.openFile(file, e.metaKey || e.ctrlKey);
        });
        row.addEventListener("contextmenu", (e) => {
          const file = getFileByPath(this.app, item.path);
          if (file) this.openContextMenu(e, file, !cardModel.isRecentCard);
        });
        row.addEventListener("dragstart", (e) => this.handleDragStart(e, item.path));
        frag.appendChild(row);
      }
    }

    listEl.appendChild(frag);
    reconcileRowPseudoIcons(this.app, listEl);
  }

  private renderSelectionBar(): void {
    const count = this.selectedPaths.size;
    const hide = count < 2 || this.carryPaths.length > 0 || this.clipboardPaths.length > 0;
    this.selectionBarEl.toggleClass("is-hidden", hide);
    if (!hide) {
      this.selectionCountEl.setText(i18n.selectedCount(count));
    }
  }

  private renderCarryPill(): void {
    if (this.carryPaths.length > 0 && this.carryTargetFolderPath !== null) {
      const targetName = this.carryTargetFolderPath || this.app.vault.getName();
      this.carryPillEl.setText(i18n.carryPill(this.carryPaths.length, targetName));
      this.carryPillEl.removeClass("is-hidden");
      return;
    }

    this.clipboardPaths = this.clipboardPaths.filter(
      (p) => this.app.vault.getAbstractFileByPath(p) !== null
    );
    if (this.clipboardPaths.length > 0 && this.clipboardMode) {
      const label =
        this.clipboardMode === "copy"
          ? i18n.clipboardCopied(this.clipboardPaths.length)
          : i18n.clipboardCut(this.clipboardPaths.length);
      this.carryPillEl.setText(label);
      this.carryPillEl.removeClass("is-hidden");
      return;
    }

    this.clipboardMode = null;
    this.carryPillEl.addClass("is-hidden");
  }

  private clampQuickEditSplitRatio(ratio: number): number {
    return Math.max(QL_SPLIT_MIN_RATIO, Math.min(QL_SPLIT_MAX_RATIO, ratio));
  }

  private isQuickEditLeafAlive(): boolean {
    if (!this.quickEditLeaf) return false;
    let alive = false;
    this.app.workspace.iterateAllLeaves((l) => {
      if (l === this.quickEditLeaf) alive = true;
    });
    if (!alive) this.quickEditLeaf = null;
    return alive;
  }

  // [ID 6.5.95] 옵시디언 재시작 후 workspace.json에서 복원된 기존 우측 빠른 편집창(A)을 leaf id로 정확히 재연결
  // -> 자기가 띄웠던 leaf id만 매칭해 사용자가 직접 연 일반 분할 탭을 오인하지 않으며, 중복 3분할 생성과 탭 잔상을 원천 방지함.
  private tryReattachSavedQuickEditLeaf(): boolean {
    if (this.isQuickEditLeafAlive()) {
      this.pendingQuickEditLeafId = null;
      return true;
    }
    const targetId = this.pendingQuickEditLeafId;
    if (!targetId) return false;

    let matched: WorkspaceLeaf | null = null;
    this.app.workspace.iterateAllLeaves((l) => {
      if (l !== this.leaf && l.getRoot() === this.app.workspace.rootSplit && getWorkspaceLeafId(l) === targetId) {
        matched = l;
      }
    });

    if (!matched) {
      if (this.app.workspace.layoutReady) {
        this.pendingQuickEditLeafId = null;
      }
      return false;
    }

    const foundLeaf: WorkspaceLeaf = matched;
    this.pendingQuickEditLeafId = null;
    this.quickEditLeaf = foundLeaf;
    this.quickLookOpen = true;

    const viewFile = (foundLeaf.view as { file?: TFile | null } | undefined)?.file;
    const stateObj = foundLeaf.getViewState()?.state as { file?: unknown; filePath?: unknown } | undefined;
    this.quickLookPath =
      viewFile?.path ??
      (typeof stateObj?.file === "string" ? stateObj.file : null) ??
      (typeof stateObj?.filePath === "string" ? stateObj.filePath : null);

    this.updateToolbarStates();
    this.plugin.syncLeafReturnButtons();
    return true;
  }

  // [ID 6.5.44 / 6.5.95] 우측 분할 편집기 너비 비율 영속화 (2분할 전용 가드로 3분할 이상 비율 붕괴·탭 잔상 원천 차단)
  // -> 생성 직후 50/50 초기 레이아웃 이벤트가 저장값을 덮어쓰지 않도록 splitApplyLockUntil로 보호함.
  private applySavedQuickEditSplitRatio(): void {
    if (!this.isQuickEditLeafAlive() || !this.quickEditLeaf) return;
    const boardParent = this.leaf.parent as unknown as WorkspaceSplitNodeLike | null;
    const editParent = this.quickEditLeaf.parent as unknown as WorkspaceSplitNodeLike | null;
    if (!boardParent || !editParent || boardParent === editParent || boardParent.parent !== editParent.parent) {
      return;
    }

    const siblings = boardParent.parent?.children;
    if (Array.isArray(siblings) && siblings.length > 2) {
      return;
    }

    const ratio = this.clampQuickEditSplitRatio(this.plugin.settings.quickLookSplitRatio);
    const curBoardDim = typeof boardParent.dimension === "number" && boardParent.dimension > 0 ? boardParent.dimension : 50;
    const curEditDim = typeof editParent.dimension === "number" && editParent.dimension > 0 ? editParent.dimension : 50;
    const pairTotal = curBoardDim + curEditDim;
    const nextEditDim = Math.max(10, pairTotal * ratio);
    const nextBoardDim = Math.max(10, pairTotal - nextEditDim);

    this.splitApplyLockUntil = Date.now() + 260;

    if (typeof boardParent.setDimension === "function" && typeof editParent.setDimension === "function") {
      boardParent.setDimension(nextBoardDim);
      editParent.setDimension(nextEditDim);
    } else if (boardParent.containerEl && editParent.containerEl) {
      boardParent.containerEl.style.flexGrow = String(nextBoardDim);
      editParent.containerEl.style.flexGrow = String(nextEditDim);
    }
    boardParent.parent?.recomputeChildrenDimensions?.();
  }

  private captureQuickEditSplitRatio(force = false): void {
    if (!force && Date.now() < this.splitApplyLockUntil) return;
    if (!this.isQuickEditLeafAlive() || !this.quickEditLeaf) return;

    const boardParent = this.leaf.parent as unknown as WorkspaceSplitNodeLike | null;
    const editParent = this.quickEditLeaf.parent as unknown as WorkspaceSplitNodeLike | null;
    if (!boardParent?.containerEl || !editParent?.containerEl || boardParent === editParent) return;

    const siblings = boardParent.parent?.children;
    if (Array.isArray(siblings) && siblings.length > 2) return;

    const bw = boardParent.containerEl.clientWidth;
    const ew = editParent.containerEl.clientWidth;
    if (bw <= 0 || ew <= 0) return;

    const ratio = this.clampQuickEditSplitRatio(ew / (bw + ew));
    if (Math.abs(ratio - this.plugin.settings.quickLookSplitRatio) >= 0.01) {
      this.plugin.settings.quickLookSplitRatio = Number(ratio.toFixed(3));
      void this.plugin.saveSettings();
    }
  }

  private scheduleCaptureSplitRatio(): void {
    if (Date.now() < this.splitApplyLockUntil) return;
    if (this.splitSaveTimer !== null) {
      window.clearTimeout(this.splitSaveTimer);
    }
    this.splitSaveTimer = window.setTimeout(() => {
      this.splitSaveTimer = null;
      this.captureQuickEditSplitRatio();
    }, 220);
  }

  // [ID 6.5.106] Quick Edit 비동기 포커스 탈취 방어(Excalidraw·Canvas·React/iframe 뷰어 공통 대응)
  // -> openFile 이후 1.2초 내 사용자 클릭(pointerdown)·Enter 진입 없이 우측 분할창으로 포커스가 뺏기면 보드로 즉시 회수함.
  private armQuickEditFocusGuard(): void {
    this.quickEditFocusGuardUntil = Date.now() + QUICK_EDIT_FOCUS_GUARD_MS;
    this.quickEditFocusGuardReclaims = 0;
  }

  private disarmQuickEditFocusGuard(): void {
    this.quickEditFocusGuardUntil = 0;
    this.quickEditFocusGuardReclaims = 0;
  }

  private isNodeInsideQuickEditLeaf(node: Node | null): boolean {
    if (!node || !this.quickEditLeaf) return false;
    const leafEl = (this.quickEditLeaf as unknown as { containerEl?: HTMLElement }).containerEl;
    const viewEl = this.quickEditLeaf.view?.containerEl;
    return Boolean((leafEl && leafEl.contains(node)) || (viewEl && viewEl.contains(node)));
  }

  private handleQuickEditGuardPointerDown(e: PointerEvent): void {
    if (this.quickEditFocusGuardUntil === 0) return;
    const target = e.target instanceof Node ? e.target : null;
    if (!target || !this.containerEl.contains(target)) {
      this.disarmQuickEditFocusGuard();
    }
  }

  private handleQuickEditGuardFocusIn(e: FocusEvent): void {
    if (this.quickEditFocusGuardUntil === 0) return;
    const target = e.target instanceof Node ? e.target : null;
    if (this.isNodeInsideQuickEditLeaf(target)) {
      this.reclaimFocusFromQuickEditIfGuarded();
    }
  }

  private reclaimFocusFromQuickEditIfGuarded(): boolean {
    if (this.quickEditFocusGuardUntil === 0) return false;
    if (Date.now() > this.quickEditFocusGuardUntil) {
      this.disarmQuickEditFocusGuard();
      return false;
    }
    if (!this.quickLookOpen || !this.isQuickEditLeafAlive() || !this.quickEditLeaf) {
      this.disarmQuickEditFocusGuard();
      return false;
    }
    if (this.isModalOrOverlayOpen() || this.isSubModalOpen || this.isInlineRenaming) {
      this.disarmQuickEditFocusGuard();
      return false;
    }
    if (this.quickEditFocusGuardReclaims >= QUICK_EDIT_FOCUS_GUARD_MAX_RECLAIMS) {
      this.disarmQuickEditFocusGuard();
      return false;
    }

    this.quickEditFocusGuardReclaims++;
    const activeEl = document.activeElement;
    if (activeEl?.instanceOf(HTMLElement) && this.isNodeInsideQuickEditLeaf(activeEl)) {
      activeEl.blur();
    }
    this.app.workspace.setActiveLeaf(this.leaf, { focus: true });
    this.shellEl?.focus({ preventScroll: true });
    this.syncScopeState();

    window.requestAnimationFrame(() => {
      if (this.quickEditFocusGuardUntil === 0 || Date.now() > this.quickEditFocusGuardUntil) return;
      const curActive = document.activeElement;
      if (curActive?.instanceOf(HTMLElement) && this.isNodeInsideQuickEditLeaf(curActive)) {
        curActive.blur();
        this.app.workspace.setActiveLeaf(this.leaf, { focus: true });
        this.shellEl?.focus({ preventScroll: true });
        this.syncScopeState();
      }
    });
    return true;
  }

  private closeQuickEditLeaf(refocusBoard = true, persistLayout = true): void {
    this.disarmQuickEditFocusGuard();
    this.captureQuickEditSplitRatio(true);
    this.quickLookOpen = false;
    this.quickLookPath = null;
    this.pendingQuickEditLeafId = null;
    this.canvasEl?.removeClass("is-quick-edit-open");

    if (this.isQuickEditLeafAlive() && this.quickEditLeaf) {
      const leafToClose = this.quickEditLeaf;
      this.quickEditLeaf = null;
      leafToClose.detach();
    }

    if (persistLayout) {
      this.app.workspace.requestSaveLayout();
    }

    if (refocusBoard) {
      this.updateToolbarStates();
      this.app.workspace.setActiveLeaf(this.leaf, { focus: true });
      window.requestAnimationFrame(() => {
        this.shellEl?.focus();
        this.syncScopeState();
        if (this.plugin.settings.gridCols === "flow") {
          this.scheduleFlowColResizersSync();
        }
      });
    }
  }

  // [ID 6.5.63] 보드(Tab) ↔ 우측 분할 빠른 편집기(Esc) 원키 포커스 왕복
  // -> 일반 마크다운 탭에는 일절 개입하지 않고 오직 quickEditLeaf 내부에서 오버레이/검색창/IME 조합이 없을 때만 Esc로 보드 복귀함.
  private focusQuickEditLeaf(): void {
    if (!this.isQuickEditLeafAlive() || !this.quickEditLeaf) return;
    this.disarmQuickEditFocusGuard();
    const targetLeaf = this.quickEditLeaf;
    this.app.workspace.setActiveLeaf(targetLeaf, { focus: true });
    this.syncScopeState();
    window.requestAnimationFrame(() => {
      const view = targetLeaf.view;
      if (view instanceof MarkdownView && view.editor) {
        view.editor.focus();
      } else if (view instanceof PlainTextFileView) {
        view.focusEditor();
      } else {
        const cmContent = view?.containerEl?.querySelector<HTMLElement>(".cm-content");
        if (cmContent) cmContent.focus();
      }
    });
  }

  // [ID 6.5.83] Space 빠른 편집 분할창 → 전체 화면 편집기 즉시 승격 (커서·스크롤·편집 모드 유지)
  async promoteQuickEditToFullView(): Promise<void> {
    if (!this.isQuickEditLeafAlive() || !this.quickEditLeaf) return;
    this.disarmQuickEditFocusGuard();
    const quickView = this.quickEditLeaf.view;
    const file =
      (quickView instanceof FileView ? quickView.file : null) ??
      (this.quickLookPath ? getFileByPath(this.app, this.quickLookPath) : null);
    if (!file) return;
    await this.openFile(file, false);
  }

  closeQuickEditFromOutside(): void {
    this.suppressKeydownBriefly();
    this.closeQuickEditLeaf(true);
    this.updateToolbarStates();
  }

  focusBoardShell(): void {
    window.requestAnimationFrame(() => {
      this.shellEl?.focus();
      this.syncScopeState();
    });
  }

  suppressKeydownBriefly(ms = 80): void {
    this.suppressKeydownUntil = Math.max(this.suppressKeydownUntil, performance.now() + ms);
  }

  private handleQuickEditEscKeydown(e: KeyboardEvent): void {
    if (e.defaultPrevented) return;
    if (e.key !== "Escape" || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    if (e.isComposing) return;
    if (!this.quickLookOpen || !this.isQuickEditLeafAlive() || !this.quickEditLeaf) return;
    if (!this.containerEl.isConnected || this.containerEl.offsetParent === null) return;

    // Vim 모드 사용자의 모드 전환 Esc 보호
    const vaultConfig = (this.app.vault as unknown as { getConfig?: (k: string) => unknown }).getConfig;
    if (vaultConfig && Boolean(vaultConfig.call(this.app.vault, "vimMode"))) return;

    // 모달·자동완성·컨텍스트 메뉴·프롬프트·외부 팝오버가 열려 있으면 옵시디언/타 플러그인 Esc 닫기에 양보
    if (document.querySelector(".modal-container, .suggestion-container, .menu, .prompt, .cm-popover, .popover.hover-popover")) return;

    // [ID 6.5.75 / 6.8] quickEditLeaf가 타 커스텀 뷰(예: 캘린더 메모)로 전환되었거나 비가시 상태라면 Esc 가로채기 금지
    const quickView = this.quickEditLeaf.view;
    if (!(quickView instanceof FileView) && quickView.getViewType() !== VIEW_TYPE_UNSUPPORTED_PREVIEW) return;
    const quickEl = quickView.containerEl;
    if (!quickEl || !quickEl.isConnected || quickEl.offsetParent === null) return;

    const targetNode = e.target instanceof Node ? e.target : document.activeElement;
    if (targetNode?.instanceOf(HTMLElement) && targetNode.closest(".document-search-container")) return;

    const inQuickLeaf =
      (targetNode?.instanceOf(Node) && quickEl.contains(targetNode)) ||
      (targetNode === document.body && this.app.workspace.getActiveViewOfType(ItemView)?.leaf === this.quickEditLeaf);
    if (!inQuickLeaf) return;

    // 텍스트 선택 또는 다중 커서 상태에서는 1차 Esc를 에디터 선택 해제에 양보
    if (quickView instanceof MarkdownView && quickView.editor) {
      if (quickView.editor.somethingSelected()) return;
      const selections = quickView.editor.listSelections?.();
      if (selections && selections.length > 1) return;
    }

    this.handledKeyEvents.add(e);
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    this.app.workspace.setActiveLeaf(this.leaf, { focus: true });
    window.requestAnimationFrame(() => {
      this.shellEl?.focus();
      this.syncScopeState();
    });
  }

  // [ID 6.5.45] Space 네이티브 우측 분할 편집기 열기/교체/닫기
  // -> 옵시디언 공식 createLeafBySplit으로 진짜 편집기 탭 1개만 우측에 띄우고,
  // -> 방향키 이동 시 active: false로 내용만 교체해 보드 포커스를 유지하면서도 toggle-premium·라이브 프리뷰를 100% 살림.
  private async updateQuickLook(targetFileOverride?: TFile | null, refocusBoard = true): Promise<void> {
    if (!this.quickLookOpen) {
      this.closeQuickEditLeaf(refocusBoard);
      return;
    }

    const file = targetFileOverride !== undefined ? targetFileOverride : this.getFocusedFile();
    if (!file) {
      if (!this.isQuickEditLeafAlive()) {
        this.quickLookOpen = false;
        this.quickLookPath = null;
        this.updateToolbarStates();
      }
      return;
    }

    if (!this.quickEditLeaf && this.pendingQuickEditLeafId) {
      this.tryReattachSavedQuickEditLeaf();
    }

    const alive = this.isQuickEditLeafAlive();
    const currentViewFile = (this.quickEditLeaf?.view as { file?: TFile | null } | undefined)?.file;
    const sameUnsupportedShown =
      alive &&
      this.quickEditLeaf?.view.getViewType() === VIEW_TYPE_UNSUPPORTED_PREVIEW &&
      this.quickLookPath === file.path;
    if ((alive && currentViewFile?.path === file.path) || sameUnsupportedShown) {
      this.quickLookPath = file.path;
      return;
    }

    // 백그라운드 갱신 중에는 닫힌 분할창을 강제로 다시 열지 않음
    if (!alive && !refocusBoard) {
      this.quickLookOpen = false;
      this.quickLookPath = null;
      this.updateToolbarStates();
      return;
    }

    // [ID 6.8] viewRegistry 기반 안전 열기 분기 -> 미지원 확장자는 외부 OS 앱(파워포인트/IDE 등) 자동 실행을 원천 차단함
    const strategy = resolveFileOpenStrategy(this.app, file);
    if (strategy === "unsupported" && !alive) {
      this.quickLookOpen = false;
      this.quickLookPath = null;
      this.updateToolbarStates();
      new Notice(i18n.unsupportedFileNotice(file.extension));
      return;
    }

    let createdNew = false;
    if (!alive) {
      this.splitApplyLockUntil = Date.now() + 350;
      this.quickEditLeaf = this.app.workspace.createLeafBySplit(this.leaf, "vertical", false);
      this.pendingQuickEditLeafId = null;
      createdNew = true;
      this.canvasEl?.addClass("is-quick-edit-open");
      this.plugin.syncLeafReturnButtons();
      this.app.workspace.requestSaveLayout();
      window.requestAnimationFrame(() => this.applySavedQuickEditSplitRatio());
    }

    if (!this.quickEditLeaf) return;
    this.quickLookPath = file.path;
    if (refocusBoard) {
      this.armQuickEditFocusGuard();
    }

    try {
      if (strategy === "unsupported") {
        await this.quickEditLeaf.setViewState({
          type: VIEW_TYPE_UNSUPPORTED_PREVIEW,
          active: false,
          state: { filePath: file.path }
        });
      } else if (strategy === "plain-text") {
        await this.quickEditLeaf.setViewState({
          type: VIEW_TYPE_PLAIN_TEXT,
          active: false,
          state: { file: file.path }
        });
      } else {
        await this.quickEditLeaf.openFile(file, {
          active: false,
          state: file.extension === "md" ? { mode: "source" } : undefined
        });
      }
    } catch {
      return;
    }

    // openFile 후 뷰 헤더가 재생성되므로 Quick Edit 전용 확장(⤢) 버튼을 즉시 재동기화
    this.plugin.syncLeafReturnButtons();

    if (createdNew) {
      window.requestAnimationFrame(() => {
        this.applySavedQuickEditSplitRatio();
        // [ID 6.5.92] 우측 빠른 편집창이 방금 열려 보드 폭이 좁아졌을 때 포커스 열이 잘리지 않도록 즉시 열 시작선에 정렬
        window.requestAnimationFrame(() => this.scrollFocusedIntoView({ forceColumnSnap: true }));
      });
    }

    if (refocusBoard) {
      // openFile 이후 비동기로 마운트되는 Excalidraw·Canvas 등의 포커스 탈취까지 덮도록 보호 창을 완료 시점으로 연장
      this.armQuickEditFocusGuard();
      // 보드 포커스를 되찾아 ↑/↓ 연속 탐색과 Space 즉시 닫기가 끊김 없이 동작하도록 유지
      this.app.workspace.setActiveLeaf(this.leaf, { focus: true });
      window.requestAnimationFrame(() => {
        if (this.quickEditFocusGuardUntil === 0) return;
        this.shellEl?.focus({ preventScroll: true });
        this.syncScopeState();
        if (this.plugin.settings.gridCols === "flow") {
          this.scheduleFlowColResizersSync();
        }
      });
    }
  }

  // =========================================================
  // 포커스 · 범위 다중 선택 · 탐색 · 파일 열기
  // =========================================================
  private focusCardItem(
    cardIdx: number,
    itemIndex: number,
    { clearSelection = true, updatePreview = true }: { clearSelection?: boolean; updatePreview?: boolean } = {}
  ): void {
    const card = this.renderedCards[cardIdx];
    if (!card) return;
    this.focusedCardIndex = cardIdx;

    if (clearSelection) {
      this.selectedPaths.clear();
      this.selectionAnchorIndex = null;
    }

    if (card.items.length === 0) {
      this.focusedItemKey = card.isRootCard ? null : CARD_HEADER_KEY;
      this.syncFocusAndSelectionDOM();
      this.renderSelectionBar();
      this.scrollFocusedIntoView();
      return;
    }

    const safeIdx = Math.max(0, Math.min(itemIndex, card.items.length - 1));
    const item = card.items[safeIdx];
    this.focusedItemKey = item.key;

    this.ensureFlowWindowIncludes(cardIdx, safeIdx);
    this.syncFocusAndSelectionDOM();
    this.renderSelectionBar();
    // 다중 선택 중이 아닐 때만 열려 있는 미리보기를 따라가며 갱신
    if (updatePreview && this.quickLookOpen && this.selectedPaths.size === 0 && item.type === "file") {
      void this.updateQuickLook(getFileByPath(this.app, item.path));
    }
    this.scrollFocusedIntoView();
  }

  // [ID 6.5.92 / 6.5.93] Flow · Horizontal 가로 열 시작선 정렬 & 마우스 휠 1열 스텝 유틸리티
  // -> 트랙패드 스와이프는 CSS Scroll Snap이 0ms로 처리하고, 마우스 휠·Shift+휠·편집기 열림·키보드 이동은 정확한 열 시작선(k * pitch)에 맞춤.
  private getHorizontalColumnMetrics(): { colW: number; gap: number; pitch: number } | null {
    const mode = this.plugin.settings.gridCols;
    if (mode === "flow") {
      const colW = this.getEffectiveFlowColWidth();
      return { colW, gap: FLOW_COL_GAP, pitch: colW + FLOW_COL_GAP };
    }
    if (mode === "horizontal") {
      const availW = this.getCardGridAvailWidth();
      const effectiveCols = this.getEffectiveCardGridCols(availW);
      const colW = Math.max(GRID_CARD_MIN_WIDTH, (availW - (effectiveCols - 1) * GRID_GAP) / effectiveCols);
      return { colW, gap: GRID_GAP, pitch: colW + GRID_GAP };
    }
    return null;
  }

  private stepHorizontalColumnByWheel(delta: number): void {
    const metrics = this.getHorizontalColumnMetrics();
    if (!metrics || metrics.pitch <= 0 || !this.canvasEl) return;

    const maxScroll = Math.max(0, this.canvasEl.scrollWidth - this.canvasEl.clientWidth);
    if (maxScroll <= 1) return;

    const now = performance.now();
    if (this.wheelColResetTimer !== null) window.clearTimeout(this.wheelColResetTimer);
    this.wheelColResetTimer = window.setTimeout(() => {
      this.wheelColResetTimer = null;
      this.wheelColAccum = 0;
      this.wheelTargetScroll = null;
    }, 180);

    if ((delta > 0 && this.wheelColAccum < 0) || (delta < 0 && this.wheelColAccum > 0)) {
      this.wheelColAccum = 0;
    }
    this.wheelColAccum += delta;

    const isDiscreteNotch = Math.abs(delta) >= 35;
    if (!isDiscreteNotch && Math.abs(this.wheelColAccum) < 42) return;
    if (now < this.wheelColCooldownUntil) {
      this.wheelColAccum = 0;
      return;
    }

    const dir = this.wheelColAccum > 0 ? 1 : -1;
    this.wheelColAccum = 0;
    this.wheelColCooldownUntil = now + 90;

    const baseScroll =
      this.wheelTargetScroll !== null && now < this.wheelTargetValidUntil
        ? this.wheelTargetScroll
        : this.canvasEl.scrollLeft;

    const curCol = Math.round(baseScroll / metrics.pitch);
    let targetScroll: number;
    if (dir > 0) {
      if (baseScroll >= maxScroll - 2) return;
      targetScroll = Math.min(maxScroll, Math.round((curCol + 1) * metrics.pitch));
      if (targetScroll <= baseScroll + 4) {
        targetScroll = maxScroll;
      }
    } else {
      if (baseScroll <= 2) return;
      const prevCol = baseScroll > curCol * metrics.pitch + 8 ? curCol : Math.max(0, curCol - 1);
      targetScroll = Math.max(0, Math.round(prevCol * metrics.pitch));
    }

    this.wheelTargetScroll = targetScroll;
    this.wheelTargetValidUntil = now + 320;
    if (typeof this.canvasEl.scrollTo === "function") {
      this.canvasEl.scrollTo({ left: targetScroll, behavior: "smooth" });
    } else {
      this.canvasEl.scrollLeft = targetScroll;
    }
  }

  private snapCanvasToNearestColumn(smooth: boolean): void {
    if (!this.canvasEl || !this.canvasEl.hasClass("is-horizontal-scroll")) return;
    const metrics = this.getHorizontalColumnMetrics();
    if (!metrics || metrics.pitch <= 0) return;

    const maxScroll = Math.max(0, this.canvasEl.scrollWidth - this.canvasEl.clientWidth);
    if (maxScroll <= 1) return;

    const cur = this.canvasEl.scrollLeft;
    if (cur <= 1 || cur >= maxScroll - 12) return;

    const nearestCol = Math.round(cur / metrics.pitch);
    const target = Math.max(0, Math.min(maxScroll, Math.round(nearestCol * metrics.pitch)));
    if (Math.abs(target - cur) < 2) return;

    if (smooth && typeof this.canvasEl.scrollTo === "function") {
      this.canvasEl.scrollTo({ left: target, behavior: "smooth" });
    } else {
      this.canvasEl.scrollLeft = target;
    }
  }

  private isQuickEditSnapActive(): boolean {
    return this.quickLookOpen && this.isQuickEditLeafAlive();
  }

  private scheduleAlignAfterResize(): void {
    if (!this.isQuickEditSnapActive()) return;
    if (this.resizeSnapTimer !== null) {
      window.clearTimeout(this.resizeSnapTimer);
    }
    this.resizeSnapTimer = window.setTimeout(() => {
      this.resizeSnapTimer = null;
      if (!this.isQuickEditSnapActive()) return;
      if (this.plugin.settings.gridCols !== "flow" && this.plugin.settings.gridCols !== "horizontal") return;
      this.scrollFocusedIntoView({ forceColumnSnap: true });
    }, 70);
  }

  private alignHorizontalColumnForElement(
    el: HTMLElement,
    options: { forceSnap?: boolean; smooth?: boolean } = {}
  ): void {
    if (!this.canvasEl || !this.canvasEl.hasClass("is-horizontal-scroll")) return;
    const metrics = this.getHorizontalColumnMetrics();
    if (!metrics || metrics.pitch <= 0) return;

    const maxScroll = Math.max(0, this.canvasEl.scrollWidth - this.canvasEl.clientWidth);
    if (maxScroll <= 1) {
      if (this.canvasEl.scrollLeft > 0) {
        this.canvasEl.scrollLeft = 0;
      }
      return;
    }

    const canvasRect = this.canvasEl.getBoundingClientRect();
    const targetRect = el.getBoundingClientRect();
    if (targetRect.width <= 0) return;

    const cur = this.canvasEl.scrollLeft;
    const contentLeft = targetRect.left - canvasRect.left + cur;
    const colIdx = Math.max(0, Math.floor((contentLeft - FLOW_CANVAS_PAD_LEFT + 6) / metrics.pitch));
    const visibleCols = Math.max(
      1,
      Math.floor((this.canvasEl.clientWidth - FLOW_CANVAS_PAD_LEFT * 2 + metrics.gap) / metrics.pitch)
    );

    const colLeft = FLOW_CANVAS_PAD_LEFT + colIdx * metrics.pitch;
    const colRight = colLeft + metrics.colW;
    const viewLeft = cur;
    const viewRight = cur + this.canvasEl.clientWidth;

    const minValidFirstCol = Math.max(0, colIdx - visibleCols + 1);
    const maxValidFirstCol = colIdx;

    let targetCol: number;
    if (colLeft < viewLeft + 4) {
      targetCol = colIdx;
    } else if (colRight > viewRight - 4) {
      targetCol = minValidFirstCol;
    } else {
      const nearestCol = Math.round(cur / metrics.pitch);
      const nearestPos = Math.min(maxScroll, Math.round(nearestCol * metrics.pitch));
      const isAligned = Math.abs(cur - nearestPos) <= 2 || cur >= maxScroll - 12;
      if (isAligned && !options.forceSnap) return;
      targetCol = Math.max(minValidFirstCol, Math.min(maxValidFirstCol, nearestCol));
    }

    const targetScroll = Math.max(0, Math.min(maxScroll, Math.round(targetCol * metrics.pitch)));
    if (Math.abs(targetScroll - cur) >= 2) {
      if (options.smooth && typeof this.canvasEl.scrollTo === "function") {
        this.canvasEl.scrollTo({ left: targetScroll, behavior: "smooth" });
      } else {
        this.canvasEl.scrollLeft = targetScroll;
      }
    }
  }

  // [ID 6.5.16 / 6.5.93] 좌우 스크롤 보정 -> 우측 빠른 편집(Space)이 열려 있을 때만 열 시작선(k * pitch) 스냅 정렬, 평소엔 자연스러운 최소 스크롤 유지
  private scrollFocusedIntoView(options: { forceColumnSnap?: boolean; smooth?: boolean } = {}): void {
    window.requestAnimationFrame(() => {
      const isCarrying = this.carryPaths.length > 0;
      const activeCardIdx = isCarrying ? this.carryCardIndex : this.focusedCardIndex;
      const mode = this.plugin.settings.gridCols;
      const useColumnSnap = options.forceColumnSnap || this.isQuickEditSnapActive();

      if (mode === "horizontal") {
        const activeCardEl = this.gridEl.querySelector<HTMLElement>(
          `.fb-card[data-card-index="${activeCardIdx}"]`
        );
        if (activeCardEl) {
          if (useColumnSnap) {
            this.alignHorizontalColumnForElement(activeCardEl, {
              forceSnap: options.forceColumnSnap,
              smooth: options.smooth
            });
          } else {
            const pad = 14;
            const leftEdge = activeCardEl.offsetLeft - pad;
            const rightEdge = activeCardEl.offsetLeft + activeCardEl.offsetWidth + pad;
            if (leftEdge <= pad) {
              this.canvasEl.scrollLeft = 0;
            } else if (leftEdge < this.canvasEl.scrollLeft) {
              this.canvasEl.scrollLeft = Math.max(0, leftEdge);
            } else if (rightEdge > this.canvasEl.scrollLeft + this.canvasEl.clientWidth) {
              this.canvasEl.scrollLeft = rightEdge - this.canvasEl.clientWidth;
            }
          }
        } else if (options.forceColumnSnap) {
          this.snapCanvasToNearestColumn(Boolean(options.smooth));
        }
      } else if (mode === "flow") {
        const focusTarget =
          this.gridEl.querySelector<HTMLElement>(".fb-row.is-carry-target") ||
          this.gridEl.querySelector<HTMLElement>(".fb-row.is-focused") ||
          this.gridEl.querySelector<HTMLElement>(".fb-card-header.is-header-focused") ||
          this.gridEl.querySelector<HTMLElement>(`.fb-card[data-card-index="${activeCardIdx}"]`);
        if (focusTarget) {
          if (useColumnSnap) {
            this.alignHorizontalColumnForElement(focusTarget, {
              forceSnap: options.forceColumnSnap,
              smooth: options.smooth
            });
          } else {
            focusTarget.scrollIntoView({ block: "nearest", inline: "nearest" });
          }
        } else if (options.forceColumnSnap) {
          this.snapCanvasToNearestColumn(Boolean(options.smooth));
        }
        return;
      } else {
        const activeCardEl = this.gridEl.querySelector<HTMLElement>(
          `.fb-card[data-card-index="${activeCardIdx}"]`
        );
        if (activeCardEl) {
          activeCardEl.scrollIntoView({ block: "nearest", inline: "nearest" });
        }
      }

      const rowEl =
        this.gridEl.querySelector<HTMLElement>(".fb-row.is-carry-target") ||
        this.gridEl.querySelector<HTMLElement>(".fb-row.is-focused");
      if (rowEl) {
        rowEl.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    });
  }

  private selectRangeInCard(cardIdx: number, anchorIdx: number, targetIdx: number): void {
    const card = this.renderedCards[cardIdx];
    if (!card || card.items.length === 0) return;

    const start = Math.max(0, Math.min(anchorIdx, targetIdx));
    const end = Math.min(card.items.length - 1, Math.max(anchorIdx, targetIdx));

    this.selectedPaths.clear();
    for (let i = start; i <= end; i++) {
      const it = card.items[i];
      this.selectedPaths.add(it.path);
    }

    const safeTarget = Math.max(0, Math.min(targetIdx, card.items.length - 1));
    this.focusedCardIndex = cardIdx;
    this.focusedItemKey = card.items[safeTarget].key;

    // 다중 선택 중에는 미리보기를 바꾸지 않고 가상 윈도우·예비 포커스 테두리·선택 음영만 즉시 갱신
    this.ensureFlowWindowIncludes(cardIdx, safeTarget);
    this.syncFocusAndSelectionDOM();
    this.renderSelectionBar();
    this.scrollFocusedIntoView();
  }

  private handleFileClick(e: MouseEvent, path: string, cardIdx: number, itemIdx: number): void {
    if (e.shiftKey && cardIdx === this.focusedCardIndex) {
      const anchor = this.selectionAnchorIndex ?? this.findFocusedCardAndIndex().itemIndex;
      const safeAnchor = anchor >= 0 ? anchor : itemIdx;
      this.selectionAnchorIndex = safeAnchor;
      this.selectRangeInCard(cardIdx, safeAnchor, itemIdx);
      return;
    }

    if (e.metaKey || e.ctrlKey) {
      this.focusedCardIndex = cardIdx;
      this.focusedItemKey = `file:${path}`;
      this.selectionAnchorIndex = itemIdx;
      if (this.selectedPaths.has(path)) this.selectedPaths.delete(path);
      else this.selectedPaths.add(path);
      this.syncFocusAndSelectionDOM();
      this.renderSelectionBar();
      return;
    }

    // 일반 클릭: 예비 포커싱(밝은 테두리)만 이동, 다중 선택 해제
    this.focusCardItem(cardIdx, itemIdx, { clearSelection: true, updatePreview: true });
  }

  // [ID 6.5.8] 노트 열기 (미리보기 분할창 우선 정리 · 핀 고정 시 옆 비고정 탭 재사용 / 미고정 시 동일 탭 히스토리 보존)
  // [ID 6.5.83 / 6.8] Quick Edit 동일 파일 승격 시 커서·스크롤 복원 + 미등록 텍스트 파일 내장 편집창 + 미지원 바이너리 외부 앱 차단
  private async openFile(file: TFile, forceNewTab = false): Promise<void> {
    const strategy = resolveFileOpenStrategy(this.app, file);
    if (strategy === "unsupported") {
      new Notice(i18n.unsupportedFileNotice(file.extension));
      return;
    }

    let savedEditorState: {
      mode: "source" | "preview";
      cursor?: { line: number; ch: number };
      scroll?: { left: number; top: number };
    } | null = null;
    let savedPlainTextSnap: { selectionStart: number; selectionEnd: number; scrollTop: number } | null = null;

    if (this.isQuickEditLeafAlive() && this.quickEditLeaf?.view instanceof MarkdownView) {
      const qView = this.quickEditLeaf.view;
      if (qView.file?.path === file.path) {
        const mode = qView.getMode() === "preview" ? "preview" : "source";
        savedEditorState = {
          mode,
          cursor: qView.editor ? qView.editor.getCursor() : undefined,
          scroll: qView.editor ? qView.editor.getScrollInfo() : undefined
        };
      }
    } else if (this.isQuickEditLeafAlive() && this.quickEditLeaf?.view instanceof PlainTextFileView) {
      const qView = this.quickEditLeaf.view;
      if (qView.file?.path === file.path) {
        savedPlainTextSnap = qView.getEditorSnapshot();
      }
    }

    if (this.quickLookOpen || this.isQuickEditLeafAlive()) {
      this.closeQuickEditLeaf(false);
      this.updateToolbarStates();
    }

    let targetLeaf: WorkspaceLeaf;
    if (forceNewTab || this.plugin.settings.openBehavior === "new-tab") {
      targetLeaf = this.app.workspace.getLeaf("tab");
    } else if (this.isLeafPinned()) {
      const unpinned = this.app.workspace.getLeaf(false);
      targetLeaf =
        unpinned && unpinned !== this.leaf && unpinned !== this.quickEditLeaf
          ? unpinned
          : this.app.workspace.getLeaf("tab");
    } else {
      targetLeaf = this.leaf;
    }

    if (strategy === "plain-text") {
      await targetLeaf.setViewState({
        type: VIEW_TYPE_PLAIN_TEXT,
        active: true,
        state: { file: file.path }
      });
      if (savedPlainTextSnap) {
        const snap = savedPlainTextSnap;
        const applySnap = () => {
          if (targetLeaf.view instanceof PlainTextFileView) {
            targetLeaf.view.restoreEditorSnapshot(snap);
          }
        };
        applySnap();
        window.requestAnimationFrame(applySnap);
      }
      return;
    }

    await targetLeaf.openFile(file, {
      active: true,
      state: file.extension === "md" && savedEditorState ? { mode: savedEditorState.mode } : undefined
    });

    if (savedEditorState && savedEditorState.mode === "source") {
      const applyCursorAndScroll = () => {
        if (!(targetLeaf.view instanceof MarkdownView) || !targetLeaf.view.editor) return;
        const ed = targetLeaf.view.editor;
        if (savedEditorState?.cursor) {
          ed.setCursor(savedEditorState.cursor);
        }
        if (savedEditorState?.scroll) {
          ed.scrollTo(savedEditorState.scroll.left, savedEditorState.scroll.top);
        }
        ed.focus();
      };
      applyCursorAndScroll();
      window.requestAnimationFrame(applyCursorAndScroll);
    }
  }

  private navigateToFolder(folderPath: string, focusChildFolderPath?: string): void {
    this.currentFolderPath = normalizeFolderStr(folderPath);
    this.focusedCardIndex = 0;
    this.focusedItemKey = null;
    this.selectedPaths.clear();
    this.selectionAnchorIndex = null;
    this.renderAll();

    if (focusChildFolderPath) {
      const normalizedChild = normalizeFolderStr(focusChildFolderPath);
      const matchIdx = this.renderedCards.findIndex(
        (c) => !c.isRootCard && c.folderPath === normalizedChild
      );
      if (matchIdx >= 0) {
        const card = this.renderedCards[matchIdx];
        const firstFileIdx = card.items.findIndex((it) => it.type === "file");
        if (firstFileIdx >= 0) {
          this.focusCardItem(matchIdx, firstFileIdx);
        } else if (card.items.length > 0) {
          this.focusCardItem(matchIdx, 0);
        } else {
          this.focusedCardIndex = matchIdx;
          this.focusedItemKey = CARD_HEADER_KEY;
          this.syncFocusAndSelectionDOM();
          this.scrollFocusedIntoView();
        }
        return;
      }
    }

    if (this.renderedCards[0]?.items[0]) {
      this.focusCardItem(0, 0);
    } else if (this.renderedCards[1]) {
      this.focusedCardIndex = 1;
      this.focusedItemKey = CARD_HEADER_KEY;
      this.syncFocusAndSelectionDOM();
      this.scrollFocusedIntoView();
    }
  }

  // [ID 6.5.17] 카드 내부 하위 폴더 진입 -> 직관적으로 선택한 하위 폴더 안으로 직접 이동함.
  private enterInlineSubfolderLevel(subfolderPath: string): void {
    this.navigateToFolder(subfolderPath);
  }

  private goUp(): void {
    if (!this.currentFolderPath) return;
    const current = getFolderByPath(this.app, this.currentFolderPath);
    const parentPath = normalizeFolderRef(current?.parent);
    this.navigateToFolder(parentPath);
  }

  // =========================================================
  // [ID 6.5.21] Cmd/Ctrl + 방향키 들고 이동 (파일 + 폴더 지원 · 현재 위치 기준 바로 위/아래 폴더 타겟팅)
  // -> 위/아래 키 첫 입력 시 카드 최상단부터 다시 내려가지 않고, 현재 포커싱 위치 바로 위/아래 폴더로 즉시 점프함.
  // =========================================================
  private isInvalidDropDest(destPath: string, movingPaths: string[]): boolean {
    const normDest = normalizeFolderStr(destPath);
    return movingPaths.some((src) => {
      const normSrc = normalizeFolderStr(src);
      if (!normSrc) return true;
      return normDest === normSrc || normDest.startsWith(`${normSrc}/`);
    });
  }

  private resolveCarrySourcePaths(): string[] {
    if (this.selectedPaths.size > 0) {
      return [...this.selectedPaths];
    }
    const curCard = this.renderedCards[this.focusedCardIndex];
    if (this.focusedItemKey === CARD_HEADER_KEY && curCard && !curCard.isRootCard && !curCard.isRecentCard) {
      return [curCard.folderPath];
    }
    if (this.focusedItemKey?.startsWith("folder:")) {
      const p = normalizeFolderStr(this.focusedItemKey.slice(7));
      return p ? [p] : [];
    }
    const filePath = extractFilePathFromKey(this.focusedItemKey);
    if (filePath) {
      const f = getFileByPath(this.app, filePath);
      return f ? [f.path] : [];
    }
    return [];
  }

  private isAllSourcesAlreadyInFolder(destPath: string): boolean {
    const normDest = normalizeFolderStr(destPath);
    if (this.carryPaths.length === 0) return false;
    return this.carryPaths.every((p) => {
      const abs = this.app.vault.getAbstractFileByPath(p);
      return abs?.parent ? normalizeFolderRef(abs.parent) === normDest : false;
    });
  }

  private getValidFolderTargetsInCard(card: BoardCardModel): Array<{ path: string; pos: number }> {
    if (card.isRecentCard) return [];
    const targets: Array<{ path: string; pos: number }> = [];
    if (!this.isInvalidDropDest(card.folderPath, this.carryPaths)) {
      targets.push({ path: card.folderPath, pos: -1 });
    }
    card.items.forEach((it, idx) => {
      if (it.type === "folder" && !this.isInvalidDropDest(it.path, this.carryPaths)) {
        targets.push({ path: it.path, pos: idx });
      }
    });
    return targets;
  }

  // [ID 6.5.57] Option(Alt)+방향키 들고 이동 (전역 수직 순회 + 2D 공간 좌/우 이동 통합)
  // -> 위/아래 이동 시 현재 카드 내부에 갇히지 않고 카드 경계를 넘어 위·아래의 모든 폴더/하위 폴더로 자연스럽게 이동함.
  private beginOrStepCarry(direction: "left" | "right" | "up" | "down"): void {
    if (this.renderedCards.length === 0) return;

    const justStarted = this.carryPaths.length === 0;
    if (justStarted) {
      const sources = this.resolveCarrySourcePaths();
      if (sources.length === 0) return;
      this.carryPaths = sources;
      this.carryCardIndex = this.focusedCardIndex;
      this.carryTargetFolderPath = null;
      const anchorRect = this.getActiveAnchorRect();
      this.carryAnchorX = anchorRect ? anchorRect.left : null;
      this.carryAnchorY = anchorRect ? anchorRect.top + anchorRect.height / 2 : null;
    }

    const mode = this.plugin.settings.gridCols;

    if (direction === "left" || direction === "right") {
      let spatialHandled = false;
      if (mode === "flow" && this.carryAnchorX !== null && this.carryAnchorY !== null) {
        // [ID 6.5.49] 여러줄 모드 Option+좌/우 들고 이동 -> 현재 파일/타겟 행의 실제 세로 위치(carryAnchorY)에 인접한 옆 열 폴더 타겟팅
        const excludePath = justStarted
          ? normalizeFolderStr(this.renderedCards[this.focusedCardIndex]?.folderPath)
          : this.carryTargetFolderPath !== null
            ? normalizeFolderStr(this.carryTargetFolderPath)
            : null;
        const found = this.findFlowHorizontalCarryTarget(
          direction,
          this.carryAnchorX,
          this.carryAnchorY,
          excludePath
        );
        if (found) {
          this.carryCardIndex = found.cardIdx;
          this.carryTargetFolderPath = found.folderPath;
          this.carryAnchorX = found.rect.left;
          spatialHandled = true;
        }
      }

      if (!spatialHandled) {
        const delta = direction === "right" ? 1 : -1;
        const total = this.renderedCards.length;
        for (let step = 1; step <= total; step++) {
          const candidateIdx = (this.carryCardIndex + delta * step + total) % total;
          const candidateCard = this.renderedCards[candidateIdx];
          if (candidateCard.isRecentCard) continue;
          const candidatePath = candidateCard.folderPath;
          if (!this.isInvalidDropDest(candidatePath, this.carryPaths)) {
            this.carryCardIndex = candidateIdx;
            this.carryTargetFolderPath = candidatePath;
            break;
          }
        }
      }
    } else if (mode === "flow") {
      // 여러줄 모드 위/아래: 전체 보드의 모든 폴더·하위 폴더를 위→아래 흐름대로 끊김 없이 순회
      const allTargets: Array<{ cardIdx: number; path: string; pos: number }> = [];
      this.renderedCards.forEach((card, cardIdx) => {
        for (const t of this.getValidFolderTargetsInCard(card)) {
          allTargets.push({ cardIdx, path: t.path, pos: t.pos });
        }
      });
      if (allTargets.length === 0) return;

      let chosen: { cardIdx: number; path: string; pos: number } | null = null;
      if (justStarted) {
        const originCard = this.focusedCardIndex;
        const originPos =
          this.focusedItemKey === CARD_HEADER_KEY ? -1 : this.findFocusedCardAndIndex().itemIndex;
        const nonSameParent = (t: { path: string }) => !this.isAllSourcesAlreadyInFolder(t.path);
        const candidates = allTargets.filter(nonSameParent);
        const pool = candidates.length > 0 ? candidates : allTargets;

        if (direction === "up") {
          const before = pool.filter(
            (t) => t.cardIdx < originCard || (t.cardIdx === originCard && t.pos < originPos)
          );
          chosen = before.length > 0 ? before[before.length - 1] : pool[pool.length - 1];
        } else {
          const after = pool.filter(
            (t) => t.cardIdx > originCard || (t.cardIdx === originCard && t.pos > originPos)
          );
          chosen = after.length > 0 ? after[0] : pool[0];
        }
      } else {
        const curFlatIdx = allTargets.findIndex(
          (t) => t.cardIdx === this.carryCardIndex && t.path === this.carryTargetFolderPath
        );
        const delta = direction === "down" ? 1 : -1;
        const nextFlatIdx =
          curFlatIdx === -1 ? 0 : (curFlatIdx + delta + allTargets.length) % allTargets.length;
        chosen = allTargets[nextFlatIdx];
      }

      if (chosen) {
        this.carryCardIndex = chosen.cardIdx;
        this.carryTargetFolderPath = chosen.path;
        if (chosen.pos >= 0) {
          this.ensureFlowWindowIncludes(chosen.cardIdx, chosen.pos);
        }
      }
    } else {
      // 2D 그리드·세로·가로 모드 위/아래: 현재 카드 내부 폴더 순회 후 경계 도달 시 위/아래 행 카드로 자연스럽게 연결
      const card = this.renderedCards[this.carryCardIndex];
      if (!card) return;
      const targets = this.getValidFolderTargetsInCard(card);
      if (targets.length === 0) return;

      const stepToVerticalNeighborCard = (dir: "up" | "down"): boolean => {
        let probeIdx = this.carryCardIndex;
        for (let guard = 0; guard < this.renderedCards.length; guard++) {
          const neighborIdx = this.findVerticalNeighborCard(probeIdx, dir);
          if (neighborIdx < 0) break;
          const neighborTargets = this.getValidFolderTargetsInCard(this.renderedCards[neighborIdx]);
          if (neighborTargets.length > 0) {
            this.carryCardIndex = neighborIdx;
            this.carryTargetFolderPath =
              dir === "up"
                ? neighborTargets[neighborTargets.length - 1].path
                : neighborTargets[0].path;
            return true;
          }
          probeIdx = neighborIdx;
        }
        return false;
      };

      if (justStarted) {
        const originPos =
          this.focusedItemKey === CARD_HEADER_KEY ? -1 : this.findFocusedCardAndIndex().itemIndex;
        const filtered = targets.filter((t) => !this.isAllSourcesAlreadyInFolder(t.path));

        if (direction === "up") {
          const above = filtered.filter((t) => t.pos < originPos);
          if (above.length > 0) {
            this.carryTargetFolderPath = above[above.length - 1].path;
          } else if (!stepToVerticalNeighborCard("up")) {
            this.carryTargetFolderPath =
              filtered.length > 0 ? filtered[filtered.length - 1].path : targets[targets.length - 1].path;
          }
        } else {
          const below = filtered.filter((t) => t.pos > originPos);
          if (below.length > 0) {
            this.carryTargetFolderPath = below[0].path;
          } else if (!stepToVerticalNeighborCard("down")) {
            this.carryTargetFolderPath = filtered.length > 0 ? filtered[0].path : targets[0].path;
          }
        }
      } else {
        const curIdx = targets.findIndex((t) => t.path === this.carryTargetFolderPath);
        if (direction === "down") {
          if (curIdx >= 0 && curIdx < targets.length - 1) {
            this.carryTargetFolderPath = targets[curIdx + 1].path;
          } else if (!stepToVerticalNeighborCard("down")) {
            this.carryTargetFolderPath = targets[0].path;
          }
        } else {
          if (curIdx > 0) {
            this.carryTargetFolderPath = targets[curIdx - 1].path;
          } else if (!stepToVerticalNeighborCard("up")) {
            this.carryTargetFolderPath = targets[targets.length - 1].path;
          }
        }
      }
    }

    // 세로로 폴더 타겟을 바꿨으면 다음 좌/우 이동의 기준 좌표도 새 타겟 위치에 맞춤
    if (direction === "up" || direction === "down") {
      const targetEl =
        this.gridEl.querySelector<HTMLElement>(
          `.fb-row[data-card-index="${this.carryCardIndex}"][data-drop-folder="${CSS.escape(this.carryTargetFolderPath || "")}"]`
        ) ||
        this.gridEl.querySelector<HTMLElement>(
          `.fb-card[data-card-index="${this.carryCardIndex}"] .fb-card-header`
        ) ||
        this.gridEl.querySelector<HTMLElement>(`.fb-card[data-card-index="${this.carryCardIndex}"]`);
      if (targetEl) {
        const r = targetEl.getBoundingClientRect();
        this.carryAnchorX = r.left;
        this.carryAnchorY = r.top + r.height / 2;
      }
    }

    this.syncFocusAndSelectionDOM();
    this.renderSelectionBar();
    this.renderCarryPill();
    this.scrollFocusedIntoView();
  }

  private commitCarryMode(): void {
    if (this.carryPaths.length === 0 || this.carryTargetFolderPath === null) return;
    const paths = [...this.carryPaths];
    const dest = normalizeFolderStr(this.carryTargetFolderPath);
    const destCardIdx = this.carryCardIndex;

    this.carryPaths = [];
    this.carryTargetFolderPath = null;
    this.carryAnchorX = null;
    this.carryAnchorY = null;
    this.renderCarryPill();

    this.focusedCardIndex = destCardIdx;
    void this.moveFiles(paths, dest);
  }

  private cancelCarryMode(): void {
    if (this.carryPaths.length === 0) return;
    this.carryPaths = [];
    this.carryTargetFolderPath = null;
    this.carryAnchorX = null;
    this.carryAnchorY = null;
    this.syncFocusAndSelectionDOM();
    this.renderSelectionBar();
    this.renderCarryPill();
  }

  // =========================================================
  // 포커스된 폴더(또는 우클릭 지정 폴더)에 노트/폴더 생성 & 이름 변경
  // =========================================================
  private promptCreateNote(explicitFolderPath?: string): void {
    const targetFolderPath =
      explicitFolderPath !== undefined
        ? normalizeFolderStr(explicitFolderPath)
        : this.getFocusedTargetFolderPath();
    const destLabel = targetFolderPath || this.app.vault.getName();
    this.isSubModalOpen = true;
    this.syncScopeState();

    const modal = new NamePromptModal(this.app, {
      title: i18n.newNote(),
      placeholder: i18n.noteTitlePlaceholder(),
      destinationLabel: destLabel,
      confirmLabel: i18n.create(),
      onSubmit: async (rawName) => {
        const cleanName = rawName.endsWith(".md") ? rawName : `${rawName}.md`;
        const fullPath = normalizePath(targetFolderPath ? `${targetFolderPath}/${cleanName}` : cleanName);
        if (this.app.vault.getAbstractFileByPath(fullPath)) {
          new Notice(i18n.fileAlreadyExists());
          return;
        }
        try {
          const created = await this.app.vault.create(fullPath, "");
          if (targetFolderPath) {
            await this.plugin.setFolderExpanded(targetFolderPath, true);
          }
          this.selectedPaths.clear();
          this.focusedItemKey = `file:${created.path}`;
          this.renderAll();
          this.scrollFocusedIntoView();
        } catch (err) {
          new Notice(i18n.createNoteFailed(err instanceof Error ? err.message : String(err)));
        }
      }
    });

    const origOnClose = modal.onClose.bind(modal);
    modal.onClose = () => {
      origOnClose();
      this.isSubModalOpen = false;
      this.syncScopeState();
      window.requestAnimationFrame(() => this.shellEl?.focus());
    };
    modal.open();
  }

  private promptCreateFolder(explicitFolderPath?: string): void {
    const targetFolderPath =
      explicitFolderPath !== undefined
        ? normalizeFolderStr(explicitFolderPath)
        : this.getFocusedTargetFolderPath();
    const destLabel = targetFolderPath || this.app.vault.getName();
    this.isSubModalOpen = true;
    this.syncScopeState();

    const modal = new NamePromptModal(this.app, {
      title: i18n.newFolder(),
      placeholder: i18n.folderNamePlaceholder(),
      destinationLabel: destLabel,
      confirmLabel: i18n.create(),
      onSubmit: async (rawName) => {
        const fullPath = normalizePath(targetFolderPath ? `${targetFolderPath}/${rawName}` : rawName);
        if (this.app.vault.getAbstractFileByPath(fullPath)) {
          new Notice(i18n.folderAlreadyExists());
          return;
        }
        try {
          await this.app.vault.createFolder(fullPath);
          if (targetFolderPath) {
            await this.plugin.setFolderExpanded(targetFolderPath, true);
          }
          this.selectedPaths.clear();
          this.focusedItemKey = `folder:${fullPath}`;
          this.renderAll();
          this.scrollFocusedIntoView();
        } catch (err) {
          new Notice(i18n.createFolderFailed(err instanceof Error ? err.message : String(err)));
        }
      }
    });

    const origOnClose = modal.onClose.bind(modal);
    modal.onClose = () => {
      origOnClose();
      this.isSubModalOpen = false;
      this.syncScopeState();
      window.requestAnimationFrame(() => this.shellEl?.focus());
    };
    modal.open();
  }

  // [ID 6.5.37] 네이티브 탐색기 스타일 인라인(제자리) 이름 바꾸기
  // -> 별도 모달 없이 해당 행/카드 헤더의 텍스트 노드만 <input>으로 교체해 시선 이동과 지연을 제거함.
  // -> 한글 조합(isComposing) 보호, 금지 문자 방어, 드래그 충돌 방지를 함께 처리함.
  private startInlineRename(target: TAbstractFile): void {
    if (target instanceof TFolder && target.isRoot()) return;
    if (this.isInlineRenaming) return;

    const targetPath = target.path;
    let hostEl: HTMLElement | null = null;
    let titleEl: HTMLElement | null = null;
    let isCardHeader = false;

    // 1) 카드 내부 행(.fb-row) 우선 탐색 (최근 파일 카드와 중복 표시 시 현재 포커스 카드를 우선)
    const rows = Array.from(this.gridEl.querySelectorAll<HTMLElement>(".fb-row"));
    const matchedRow =
      rows.find((el) => Number(el.dataset.cardIndex) === this.focusedCardIndex && el.dataset.path === targetPath) ??
      rows.find((el) => el.dataset.path === targetPath);
    if (matchedRow) {
      hostEl = matchedRow;
      titleEl = matchedRow.querySelector<HTMLElement>(".tree-item-inner");
    }

    // 2) 행이 없으면 폴더 카드 헤더(.fb-card) 탐색
    if (!titleEl && target instanceof TFolder) {
      const cards = Array.from(this.gridEl.querySelectorAll<HTMLElement>(".fb-card:not(.is-root-card)"));
      const matchedCard = cards.find((el) => normalizeFolderStr(el.dataset.dropFolder) === normalizeFolderStr(targetPath));
      if (matchedCard) {
        hostEl = matchedCard.querySelector<HTMLElement>(".fb-card-header");
        titleEl = matchedCard.querySelector<HTMLElement>(".fb-card-title");
        isCardHeader = true;
      }
    }

    if (!hostEl || !titleEl) {
      this.promptRenameModalFallback(target);
      return;
    }

    const isMd = target instanceof TFile && target.extension === "md";
    const initialValue = isMd ? target.basename : target.name;
    const prevDraggable = hostEl.getAttribute("draggable");
    hostEl.setAttribute("draggable", "false");

    this.isInlineRenaming = true;
    this.syncScopeState();

    const input = createEl("input", {
      type: "text",
      cls: "fb-inline-rename-input",
      value: initialValue
    });

    titleEl.addClass("is-hidden");
    titleEl.insertAdjacentElement("afterend", input);

    let finished = false;
    const cleanup = () => {
      if (finished) return false;
      finished = true;
      input.remove();
      titleEl?.removeClass("is-hidden");
      if (prevDraggable !== null) hostEl?.setAttribute("draggable", prevDraggable);
      else hostEl?.removeAttribute("draggable");
      this.isInlineRenaming = false;
      this.syncScopeState();
      window.requestAnimationFrame(() => this.shellEl?.focus());
      return true;
    };

    const commit = async () => {
      const rawName = input.value.trim();
      if (!cleanup()) return;
      if (!rawName) return;

      if (/[\\/:*?"<>|]/.test(rawName)) {
        new Notice(i18n.invalidNameChars());
        return;
      }

      const finalName = isMd && !rawName.endsWith(".md") ? `${rawName}.md` : rawName;
      const parentPath = normalizeFolderRef(target.parent);
      const destPath = normalizePath(parentPath ? `${parentPath}/${finalName}` : finalName);
      if (destPath === target.path) return;
      if (this.app.vault.getAbstractFileByPath(destPath)) {
        new Notice(i18n.sameNameExists());
        return;
      }

      try {
        await this.app.fileManager.renameFile(target, destPath);
        if (!isCardHeader) {
          this.focusedItemKey = target instanceof TFolder ? `folder:${destPath}` : `file:${destPath}`;
        }
        this.renderAll();
        this.scrollFocusedIntoView();
      } catch (err) {
        new Notice(i18n.renameFailed(err instanceof Error ? err.message : String(err)));
      }
    };

    const cancel = () => {
      cleanup();
    };

    input.addEventListener("click", (e) => e.stopPropagation());
    input.addEventListener("dblclick", (e) => e.stopPropagation());
    input.addEventListener("mousedown", (e) => e.stopPropagation());
    input.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Enter" && !e.isComposing) {
        e.preventDefault();
        void commit();
      } else if (e.key === "Escape") {
        e.preventDefault();
        cancel();
      }
    });
    input.addEventListener("blur", () => {
      void commit();
    });

    window.requestAnimationFrame(() => {
      input.focus();
      input.select();
    });
  }

  private promptRename(target: TAbstractFile): void {
    this.startInlineRename(target);
  }

  private promptRenameModalFallback(target: TAbstractFile): void {
    const isMd = target instanceof TFile && target.extension === "md";
    const initial = isMd ? target.basename : target.name;
    this.isSubModalOpen = true;
    this.syncScopeState();

    const modal = new NamePromptModal(this.app, {
      title: i18n.rename(),
      placeholder: i18n.newNamePlaceholder(),
      initialValue: initial,
      confirmLabel: i18n.renameConfirm(),
      onSubmit: async (rawName) => {
        const finalName = isMd && !rawName.endsWith(".md") ? `${rawName}.md` : rawName;
        const parentPath = normalizeFolderRef(target.parent);
        const destPath = normalizePath(parentPath ? `${parentPath}/${finalName}` : finalName);
        if (destPath === target.path) return;
        if (this.app.vault.getAbstractFileByPath(destPath)) {
          new Notice(i18n.sameNameExists());
          return;
        }
        try {
          await this.app.fileManager.renameFile(target, destPath);
          this.renderAll();
        } catch (err) {
          new Notice(i18n.renameFailed(err instanceof Error ? err.message : String(err)));
        }
      }
    });

    const origOnClose = modal.onClose.bind(modal);
    modal.onClose = () => {
      origOnClose();
      this.isSubModalOpen = false;
      this.syncScopeState();
      window.requestAnimationFrame(() => this.shellEl?.focus());
    };
    modal.open();
  }

  // =========================================================
  // [ID 6.5.33] 빠른 생산성 단축키 액션 (이름 변경, 삭제, 전체 선택, 복제, 일괄 접기/펼치기, 숫자 점프)
  // =========================================================
  private getFocusedAbstractTarget(): TAbstractFile | null {
    const curCard = this.renderedCards[this.focusedCardIndex];
    if (this.focusedItemKey === CARD_HEADER_KEY && curCard && !curCard.isRootCard && !curCard.isRecentCard) {
      return getFolderByPath(this.app, curCard.folderPath);
    }
    if (this.focusedItemKey?.startsWith("folder:")) {
      return getFolderByPath(this.app, this.focusedItemKey.slice(7));
    }
    const filePath = extractFilePathFromKey(this.focusedItemKey);
    if (filePath) {
      return getFileByPath(this.app, filePath);
    }
    return null;
  }

  private renameFocusedItem(): void {
    const target = this.getFocusedAbstractTarget();
    if (!target || (target instanceof TFolder && target.isRoot())) return;
    this.promptRename(target);
  }

  private async deleteFocusedOrSelected(): Promise<void> {
    const paths = this.resolveCarrySourcePaths();
    if (paths.length === 0) return;
    await this.deleteTargetPaths(paths);
  }

  // [ID 6.5.103] 단축키·우클릭 공용 다중 삭제 엔진 (상위 폴더 중복 제거 + 중간 재렌더 차단 + 청크 병렬 휴지통 이동)
  // -> Windows에서 개별 trashFile() 지연(>60ms)으로 인한 연쇄 renderAll() 버벅임과 직렬 대기 시간을 제거함.
  private dedupeNestedDeleteTargets(rawPaths: string[]): TAbstractFile[] {
    const uniquePaths = [...new Set(rawPaths.map((p) => normalizeFolderStr(p)).filter(Boolean))];
    const resolved: TAbstractFile[] = [];
    for (const p of uniquePaths) {
      const af = this.app.vault.getAbstractFileByPath(p);
      if (!af || (af instanceof TFolder && af.isRoot())) continue;
      resolved.push(af);
    }
    // 짧은 경로(상위 폴더)를 먼저 검사해 하위 파일/폴더에 대한 중복 trashFile 호출을 건너뜀
    resolved.sort((a, b) => a.path.length - b.path.length);

    const effective: TAbstractFile[] = [];
    const folderPrefixes: string[] = [];
    for (const af of resolved) {
      const clean = normalizeFolderStr(af.path);
      if (folderPrefixes.some((prefix) => clean.startsWith(prefix))) {
        continue;
      }
      effective.push(af);
      if (af instanceof TFolder) {
        folderPrefixes.push(`${clean}/`);
      }
    }
    return effective;
  }

  private async deleteTargetPaths(rawPaths: string[]): Promise<void> {
    if (this.isBatchDeleting) return;
    const targets = this.dedupeNestedDeleteTargets(rawPaths);
    if (targets.length === 0) return;

    this.isBatchDeleting = true;
    this.suppressVaultRefresh = true;
    if (this.refreshTimer !== null) {
      window.clearTimeout(this.refreshTimer);
      this.refreshTimer = null;
    }

    const succeededPaths: string[] = [];
    const succeededFolderPrefixes: string[] = [];
    let firstErrorMessage = "";

    try {
      for (let i = 0; i < targets.length; i += DELETE_BATCH_CONCURRENCY) {
        const chunk = targets.slice(i, i + DELETE_BATCH_CONCURRENCY);
        const results = await Promise.allSettled(
          chunk.map(async (target) => {
            await this.app.fileManager.trashFile(target);
            return target;
          })
        );
        for (const res of results) {
          if (res.status === "fulfilled") {
            const clean = normalizeFolderStr(res.value.path);
            succeededPaths.push(res.value.path);
            if (res.value instanceof TFolder && clean) {
              succeededFolderPrefixes.push(`${clean}/`);
            }
          } else if (!firstErrorMessage) {
            firstErrorMessage = res.reason instanceof Error ? res.reason.message : String(res.reason);
          }
        }
      }
    } finally {
      this.suppressVaultRefresh = false;
      this.isBatchDeleting = false;
    }

    if (succeededPaths.length > 0) {
      const deletedSet = new Set(succeededPaths.map((p) => normalizeFolderStr(p)));
      for (const sel of [...this.selectedPaths]) {
        const cleanSel = normalizeFolderStr(sel);
        if (deletedSet.has(cleanSel) || succeededFolderPrefixes.some((prefix) => cleanSel.startsWith(prefix))) {
          this.selectedPaths.delete(sel);
        }
      }
      if (this.selectedPaths.size === 0) {
        this.selectionAnchorIndex = null;
      }
      new Notice(i18n.trashedItems(succeededPaths.length));
      this.renderAll();
    } else if (firstErrorMessage) {
      new Notice(i18n.deleteFailed(firstErrorMessage));
    }
  }

  private selectAllInFocusedCard(): void {
    const card = this.renderedCards[this.focusedCardIndex];
    if (!card || card.items.length === 0) return;
    this.selectedPaths.clear();
    for (const it of card.items) {
      this.selectedPaths.add(it.path);
    }
    this.selectionAnchorIndex = 0;
    this.syncFocusAndSelectionDOM();
    this.renderSelectionBar();
  }

  // [ID 6.5.35] 옵시디언 구버전 호환 파일·폴더 재귀 복제 유틸
  // -> vault.copy()는 Obsidian 1.8.7 이상에서만 존재하므로 readBinary/createBinary + 재귀 폴더 생성으로 전 버전 호환성을 보장함.
  private buildUniqueCopyPath(destFolderPath: string, item: TAbstractFile, forceSuffix: boolean): string {
    const isFile = item instanceof TFile;
    const base = isFile ? item.basename : item.name;
    const ext = isFile && item.extension ? `.${item.extension}` : "";

    if (!forceSuffix) {
      const direct = normalizePath(destFolderPath ? `${destFolderPath}/${base}${ext}` : `${base}${ext}`);
      if (!this.app.vault.getAbstractFileByPath(direct)) return direct;
    }

    for (let n = 1; n < 1000; n++) {
      const candidateName = `${base} ${n}${ext}`;
      const candidate = normalizePath(destFolderPath ? `${destFolderPath}/${candidateName}` : candidateName);
      if (!this.app.vault.getAbstractFileByPath(candidate)) return candidate;
    }
    return "";
  }

  private async copyAbstractItem(source: TAbstractFile, destPath: string): Promise<TAbstractFile> {
    if (source instanceof TFile) {
      const data = await this.app.vault.readBinary(source);
      return await this.app.vault.createBinary(destPath, data);
    }

    await this.app.vault.createFolder(destPath);
    if (source instanceof TFolder) {
      for (const child of source.children) {
        const childDest = normalizePath(`${destPath}/${child.name}`);
        await this.copyAbstractItem(child, childDest);
      }
    }
    return this.app.vault.getAbstractFileByPath(destPath) || source;
  }

  private copySelectedOrFocused(): boolean {
    const sources = this.resolveCarrySourcePaths();
    if (sources.length === 0) return false;
    this.clipboardMode = "copy";
    this.clipboardPaths = sources;
    this.syncFocusAndSelectionDOM();
    this.renderSelectionBar();
    this.renderCarryPill();
    return true;
  }

  private cutSelectedOrFocused(): boolean {
    const sources = this.resolveCarrySourcePaths();
    if (sources.length === 0) return false;
    this.clipboardMode = "cut";
    this.clipboardPaths = sources;
    this.selectedPaths.clear();
    this.selectionAnchorIndex = null;
    this.syncFocusAndSelectionDOM();
    this.renderSelectionBar();
    this.renderCarryPill();
    return true;
  }

  private async pasteClipboardToFocusedFolder(): Promise<void> {
    if (this.clipboardPaths.length === 0 || !this.clipboardMode) return;
    // [ID 6.5.79] 최근 파일 가상 카드에는 붙여넣기/잘라내기 이동을 차단해 오동작 방지
    if (this.renderedCards[this.focusedCardIndex]?.isRecentCard) return;
    const mode = this.clipboardMode;
    const paths = [...this.clipboardPaths];
    const destFolderPath = this.getFocusedTargetFolderPath();

    if (mode === "cut") {
      this.clipboardMode = null;
      this.clipboardPaths = [];
      this.renderCarryPill();
      await this.moveFiles(paths, destFolderPath);
      return;
    }

    // 복사 붙여넣기 (여러 폴더에 연속 붙여넣기할 수 있도록 clipboardPaths 유지, Esc로 해제)
    let copiedCount = 0;
    let firstCreatedKey: string | null = null;

    for (const srcPath of paths) {
      const target = this.app.vault.getAbstractFileByPath(srcPath);
      if (!target) continue;
      if (target instanceof TFolder && this.isInvalidDropDest(destFolderPath, [target.path])) {
        continue;
      }

      const destPath = this.buildUniqueCopyPath(destFolderPath, target, false);
      if (!destPath) continue;

      try {
        const created = await this.copyAbstractItem(target, destPath);
        if (!firstCreatedKey) {
          firstCreatedKey = created instanceof TFolder ? `folder:${created.path}` : `file:${created.path}`;
        }
        copiedCount++;
      } catch {
        // 개별 복사 실패 건너뜀
      }
    }

    if (copiedCount > 0) {
      this.selectedPaths.clear();
      this.selectionAnchorIndex = null;
      if (firstCreatedKey) this.focusedItemKey = firstCreatedKey;
      const destName = destFolderPath || this.app.vault.getName();
      new Notice(i18n.copiedItems(copiedCount, destName));
      this.renderAll();
      this.scrollFocusedIntoView();
    }
  }

  // [ID 6.5.104] 네이티브 탐색기 스타일 폴더 접기·펼치기 높이 슬라이드 + Flow 다단 튕김 방지 안전장치
  // -> 단일 열·적정 행 수에서는 임시 래퍼(.fb-slide-wrap) 또는 본문의 height/opacity를 145~170ms 슬라이드하고,
  // -> Flow 열 분리·초대형 폴더·일괄 펼침에서는 리플로우 없는 GPU 페이드 슬라이드로 자동 폴백하며 연타 시 즉시 취소함.
  private prefersReducedMotion(): boolean {
    return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
  }

  private cancelCardSlide(cardIdx: number): void {
    const cleanup = this.activeSlideCleanups.get(cardIdx);
    if (!cleanup) return;
    this.activeSlideCleanups.delete(cardIdx);
    cleanup();
  }

  private cancelAllCardSlides(): void {
    for (const cleanup of [...this.activeSlideCleanups.values()]) {
      cleanup();
    }
    this.activeSlideCleanups.clear();
  }

  private playGpuReveal(el: HTMLElement | null, durationMs = 135): void {
    if (!el || typeof el.animate !== "function" || this.prefersReducedMotion()) return;
    el.animate(
      [
        { opacity: 0, transform: "translateY(-6px)" },
        { opacity: 1, transform: "translateY(0)" }
      ],
      { duration: durationMs, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }
    );
  }

  private isFlowSingleColumn(rows: HTMLElement[]): boolean {
    if (rows.length <= 1) return true;
    const firstLeft = rows[0].getBoundingClientRect().left;
    const lastLeft = rows[rows.length - 1].getBoundingClientRect().left;
    return Math.abs(firstLeft - lastLeft) <= 12;
  }

  private unwrapSlideContainer(wrap: HTMLElement): void {
    if (!wrap.isConnected) return;
    const parent = wrap.parentElement;
    if (!parent) {
      wrap.remove();
      return;
    }
    while (wrap.firstChild) {
      parent.insertBefore(wrap.firstChild, wrap);
    }
    wrap.remove();
  }

  private playBodyExpandSlide(cardEl: HTMLElement, cardIdx: number, bodyEl: HTMLElement, isFlowMode: boolean): void {
    if (typeof bodyEl.animate !== "function" || this.prefersReducedMotion()) return;
    void cardEl;

    const rows = Array.from(bodyEl.querySelectorAll<HTMLElement>(".fb-row"));
    const rawHeight = bodyEl.scrollHeight;
    const canHeightSlide =
      rawHeight > 0 &&
      rows.length <= SLIDE_MAX_ROWS &&
      rawHeight <= SLIDE_MAX_FLOW_HEIGHT_PX &&
      (!isFlowMode || this.isFlowSingleColumn(rows));

    if (!canHeightSlide) {
      this.playGpuReveal(bodyEl, 140);
      return;
    }

    const cs = window.getComputedStyle(bodyEl);
    const padTop = cs.paddingTop || "0px";
    const padBottom = cs.paddingBottom || "0px";

    this.cancelCardSlide(cardIdx);
    bodyEl.addClass("is-sliding");

    let settled = false;
    const anim = bodyEl.animate(
      [
        { height: "0px", paddingTop: "0px", paddingBottom: "0px", opacity: 0 },
        { offset: 0.35, opacity: 0.85 },
        { height: `${rawHeight}px`, paddingTop: padTop, paddingBottom: padBottom, opacity: 1 }
      ],
      { duration: SLIDE_EXPAND_DURATION_MS, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }
    );

    const finalize = (cancelled: boolean) => {
      if (settled) return;
      settled = true;
      if (this.activeSlideCleanups.get(cardIdx) === cancelFn) {
        this.activeSlideCleanups.delete(cardIdx);
      }
      bodyEl.removeClass("is-sliding");
      if (!cancelled && isFlowMode) {
        this.scheduleFlowColResizersSync();
      }
    };

    const cancelFn = () => {
      anim.cancel();
      finalize(true);
    };

    this.activeSlideCleanups.set(cardIdx, cancelFn);
    anim.onfinish = () => finalize(false);
    anim.oncancel = () => finalize(true);
  }

  private playSubfolderExpandSlide(
    cardEl: HTMLElement,
    cardIdx: number,
    folderPath: string,
    isFlowMode: boolean
  ): void {
    if (this.prefersReducedMotion()) return;
    void cardEl;
    const descendants = this.findRenderedDescendantRows(cardIdx, folderPath);
    if (descendants.length === 0) return;

    const parent = descendants[0].parentElement;
    const contiguous = Boolean(parent) && descendants.every((r) => r.parentElement === parent);
    const canTryHeightSlide =
      contiguous &&
      descendants.length <= SLIDE_MAX_ROWS &&
      (!isFlowMode || this.isFlowSingleColumn(descendants));

    if (!canTryHeightSlide || !parent) {
      for (const row of descendants) {
        this.playGpuReveal(row, 130);
      }
      return;
    }

    const wrap = createDiv({ cls: "fb-slide-wrap" });
    parent.insertBefore(wrap, descendants[0]);
    for (const row of descendants) {
      wrap.appendChild(row);
    }

    const rawHeight = wrap.scrollHeight;
    if (rawHeight <= 0 || typeof wrap.animate !== "function" || (isFlowMode && rawHeight > SLIDE_MAX_FLOW_HEIGHT_PX)) {
      this.unwrapSlideContainer(wrap);
      for (const row of descendants) {
        this.playGpuReveal(row, 130);
      }
      return;
    }

    this.cancelCardSlide(cardIdx);
    const targetHeight = isFlowMode ? rawHeight : Math.min(rawHeight, SLIDE_MAX_VISUAL_HEIGHT_PX);

    let settled = false;
    const anim = wrap.animate(
      [
        { height: "0px", opacity: 0 },
        { offset: 0.35, opacity: 0.85 },
        { height: `${targetHeight}px`, opacity: 1 }
      ],
      { duration: SLIDE_EXPAND_DURATION_MS, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }
    );

    const finalize = (cancelled: boolean) => {
      if (settled) return;
      settled = true;
      if (this.activeSlideCleanups.get(cardIdx) === cancelFn) {
        this.activeSlideCleanups.delete(cardIdx);
      }
      this.unwrapSlideContainer(wrap);
      if (!cancelled && isFlowMode) {
        this.scheduleFlowColResizersSync();
      }
    };

    const cancelFn = () => {
      anim.cancel();
      finalize(true);
    };

    this.activeSlideCleanups.set(cardIdx, cancelFn);
    anim.onfinish = () => finalize(false);
    anim.oncancel = () => finalize(true);
  }

  private playFlowSectionCollapseSlide(cardIdx: number, folderPath: string): boolean {
    if (this.prefersReducedMotion()) return false;
    const cardModel = this.renderedCards[cardIdx];
    const cardEl = this.gridEl.querySelector<HTMLElement>(`.fb-card[data-card-index="${cardIdx}"]`);
    if (!cardModel || !cardEl) return false;

    const prevBody = cardEl.querySelector<HTMLElement>(".fb-card-body");
    if (!prevBody || typeof prevBody.animate !== "function") return false;

    const rows = Array.from(prevBody.querySelectorAll<HTMLElement>(".fb-row"));
    const rawHeight = prevBody.scrollHeight;
    if (rawHeight <= 0) return false;

    const canHeightSlide =
      rawHeight <= SLIDE_MAX_FLOW_HEIGHT_PX && rows.length <= SLIDE_MAX_ROWS && this.isFlowSingleColumn(rows);
    const cs = window.getComputedStyle(prevBody);
    const padTop = cs.paddingTop || "0px";
    const padBottom = cs.paddingBottom || "0px";

    this.cancelCardSlide(cardIdx);

    // 모델·포커스·화살표·아이콘은 0ms 즉시 접힘 상태로 확정해 슬라이드 도중 키보드 이동에도 입력이 밀리지 않게 함
    cardModel.isCollapsedSection = true;
    cardModel.items = [];
    if (this.focusedCardIndex === cardIdx) {
      this.focusedItemKey = CARD_HEADER_KEY;
    }
    cardEl.querySelector(".fb-section-caret")?.addClass("is-collapsed");
    if (!cardModel.isRootCard && !cardModel.isRecentCard) {
      const hdrIcon = cardEl.querySelector<HTMLElement>(".fb-card-header .fb-native-icon");
      const hdrTitle = cardEl.querySelector<HTMLElement>(".fb-card-header .fb-card-title");
      if (hdrIcon && hdrTitle) {
        applyNativeDecoration(this.app, cardModel.folderPath, hdrIcon, hdrTitle, "folder", false);
      }
    }
    cardEl.querySelector(".fb-flow-scroll-footer")?.remove();
    prevBody.addClass("is-sliding");
    prevBody.addClass("is-collapsing");
    this.syncFocusAndSelectionDOM();

    let settled = false;
    const anim = canHeightSlide
      ? prevBody.animate(
          [
            { height: `${rawHeight}px`, paddingTop: padTop, paddingBottom: padBottom, opacity: 1 },
            { offset: 0.65, opacity: 0.78 },
            { height: "0px", paddingTop: "0px", paddingBottom: "0px", opacity: 0 }
          ],
          { duration: SLIDE_COLLAPSE_DURATION_MS, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", fill: "forwards" }
        )
      : prevBody.animate(
          [
            { opacity: 1, transform: "translateY(0)" },
            { opacity: 0, transform: "translateY(-5px)" }
          ],
          { duration: SLIDE_FALLBACK_DURATION_MS, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", fill: "forwards" }
        );

    const finalize = (cancelled: boolean) => {
      if (settled) return;
      settled = true;
      if (this.activeSlideCleanups.get(cardIdx) === cancelFn) {
        this.activeSlideCleanups.delete(cardIdx);
      }
      if (!cancelled) {
        this.patchCardInPlace(cardIdx);
      } else {
        prevBody.removeClass("is-sliding");
        prevBody.removeClass("is-collapsing");
      }
    };

    const cancelFn = () => {
      anim.cancel();
      finalize(true);
    };

    this.activeSlideCleanups.set(cardIdx, cancelFn);
    anim.onfinish = () => finalize(false);
    anim.oncancel = () => finalize(true);
    void folderPath;
    return true;
  }

  private playSubfolderCollapseSlide(cardIdx: number, folderPath: string): boolean {
    if (this.prefersReducedMotion()) return false;
    const cardEl = this.gridEl.querySelector<HTMLElement>(`.fb-card[data-card-index="${cardIdx}"]`);
    if (!cardEl) return false;

    const isFlowMode = this.plugin.settings.gridCols === "flow";
    const descendants = this.findRenderedDescendantRows(cardIdx, folderPath);
    if (descendants.length === 0) return false;

    const parent = descendants[0].parentElement;
    if (!parent || !descendants.every((r) => r.parentElement === parent)) return false;

    this.cancelCardSlide(cardIdx);

    const wrap = createDiv({ cls: "fb-slide-wrap is-collapsing" });
    parent.insertBefore(wrap, descendants[0]);
    for (const row of descendants) {
      wrap.appendChild(row);
    }

    const rawHeight = wrap.scrollHeight;
    if (rawHeight <= 0 || typeof wrap.animate !== "function") {
      this.unwrapSlideContainer(wrap);
      return false;
    }

    const canHeightSlide =
      descendants.length <= SLIDE_MAX_ROWS &&
      (!isFlowMode || (rawHeight <= SLIDE_MAX_FLOW_HEIGHT_PX && this.isFlowSingleColumn(descendants)));

    // 모델·포커스·화살표·아이콘을 0ms 즉시 닫힘 상태로 동기화해 슬라이드 도중 키보드 이동에도 닫힌 자식으로 포커스가 빠지지 않게 함
    const cardModel = this.renderedCards[cardIdx];
    const prefix = `${folderPath}/`;
    if (cardModel) {
      cardModel.items = cardModel.items
        .filter((it) => !it.path.startsWith(prefix))
        .map((it) => (it.type === "folder" && it.path === folderPath ? { ...it, expanded: false } : it));
      if (this.focusedCardIndex === cardIdx && this.focusedItemKey) {
        const focusedPath = this.focusedItemKey.startsWith("folder:")
          ? this.focusedItemKey.slice(7)
          : extractFilePathFromKey(this.focusedItemKey) || "";
        if (focusedPath.startsWith(prefix)) {
          this.focusedItemKey = `folder:${folderPath}`;
        }
      }
    }
    const folderRow = Array.from(cardEl.querySelectorAll<HTMLElement>(".fb-row.nav-folder-title")).find(
      (el) => el.dataset.path === folderPath
    );
    if (folderRow) {
      folderRow.querySelector(".collapse-icon")?.addClass("is-collapsed");
      const fIcon = folderRow.querySelector<HTMLElement>(".fb-native-icon");
      const fTitle = folderRow.querySelector<HTMLElement>(".nav-folder-title-content");
      if (fIcon && fTitle) {
        applyNativeDecoration(this.app, folderPath, fIcon, fTitle, "folder", false);
      }
    }
    this.syncFocusAndSelectionDOM();

    const startHeight = isFlowMode ? rawHeight : Math.min(rawHeight, SLIDE_MAX_VISUAL_HEIGHT_PX);
    let settled = false;
    const anim = canHeightSlide
      ? wrap.animate(
          [
            { height: `${startHeight}px`, opacity: 1 },
            { offset: 0.65, opacity: 0.78 },
            { height: "0px", opacity: 0 }
          ],
          { duration: SLIDE_COLLAPSE_DURATION_MS, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", fill: "forwards" }
        )
      : wrap.animate(
          [
            { opacity: 1, transform: "translateY(0)" },
            { opacity: 0, transform: "translateY(-5px)" }
          ],
          { duration: SLIDE_FALLBACK_DURATION_MS, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", fill: "forwards" }
        );

    const finalize = (cancelled: boolean) => {
      if (settled) return;
      settled = true;
      if (this.activeSlideCleanups.get(cardIdx) === cancelFn) {
        this.activeSlideCleanups.delete(cardIdx);
      }
      if (!cancelled) {
        wrap.remove();
        this.patchCardInPlace(cardIdx);
      } else {
        this.unwrapSlideContainer(wrap);
      }
    };

    const cancelFn = () => {
      anim.cancel();
      finalize(true);
    };

    this.activeSlideCleanups.set(cardIdx, cancelFn);
    anim.onfinish = () => finalize(false);
    anim.oncancel = () => finalize(true);
    return true;
  }

  private findRenderedDescendantRows(cardIdx: number, folderPath: string): HTMLElement[] {
    const prefix = `${folderPath}/`;
    const cardEl = this.gridEl.querySelector<HTMLElement>(`.fb-card[data-card-index="${cardIdx}"]`);
    if (!cardEl) return [];
    return Array.from(cardEl.querySelectorAll<HTMLElement>(".fb-row")).filter((el) => {
      const p = el.dataset.path || "";
      return p.startsWith(prefix);
    });
  }

  private patchCardInPlace(
    cardIdx: number,
    options: {
      animateBody?: boolean;
      animateSubfolderPath?: string;
      fastRevealOnly?: boolean;
      skipSync?: boolean;
    } = {}
  ): void {
    this.cancelCardSlide(cardIdx);

    const cardModel = this.renderedCards[cardIdx];
    const cardEl = this.gridEl.querySelector<HTMLElement>(`.fb-card[data-card-index="${cardIdx}"]`);
    if (!cardModel || !cardEl) {
      this.renderGridAndHeader();
      return;
    }

    const isFlowMode = this.plugin.settings.gridCols === "flow";
    const q = this.searchQuery.trim().toLowerCase();
    const sectionKey = this.getCardOrderKey(cardModel);
    const isCollapsed = isFlowMode && !cardModel.isRootCard && !q && this.plugin.isFlowSectionCollapsed(sectionKey);
    cardModel.isCollapsedSection = isCollapsed;

    const nextItems: CardTreeItem[] = [];
    if (cardModel.isRecentCard) {
      if (!isCollapsed) {
        nextItems.push(...this.collectRecentFileItems(q));
      }
    } else {
      const folder = getFolderByPath(this.app, cardModel.folderPath);
      if (folder && !isCollapsed) {
        this.collectCardTreeItems(folder, 0, nextItems, !cardModel.isRootCard);
      }
    }
    cardModel.items = nextItems;

    const prevBody = cardEl.querySelector<HTMLElement>(".fb-card-body");
    const prevScrollTop = prevBody ? prevBody.scrollTop : 0;
    prevBody?.remove();
    cardEl.querySelector(".fb-flow-scroll-footer")?.remove();

    cardEl.toggleClass("is-section-collapsed", isCollapsed);
    cardEl.querySelector(".fb-section-caret")?.toggleClass("is-collapsed", isCollapsed);
    if (!cardModel.isRootCard && !cardModel.isRecentCard) {
      const hdrIcon = cardEl.querySelector<HTMLElement>(".fb-card-header .fb-native-icon");
      const hdrTitle = cardEl.querySelector<HTMLElement>(".fb-card-header .fb-card-title");
      if (hdrIcon && hdrTitle) {
        applyNativeDecoration(this.app, cardModel.folderPath, hdrIcon, hdrTitle, "folder", !isCollapsed);
      }
    }

    const flowCfg = isFlowMode ? this.plugin.getFlowWindowConfig(this.getFlowWindowKey(cardModel)) : null;
    const limit = isFlowMode && !isCollapsed ? this.getFlowWindowLimit(cardModel, cardIdx) : cardModel.items.length;
    const isScrollable = isFlowMode && !isCollapsed && Number.isFinite(limit) && cardModel.items.length > limit;
    if (isScrollable) cardEl.setAttribute("data-windowed", "true");
    else cardEl.removeAttribute("data-windowed");
    if (isFlowMode) {
      this.syncCardLockBadge(cardEl, cardIdx, Boolean(flowCfg?.locked));
    }

    const countEl = cardEl.querySelector<HTMLElement>(".fb-count");
    if (countEl) {
      countEl.setText(this.formatFlowCountLabel(cardModel, isScrollable));
    }

    const isCarrying = this.carryPaths.length > 0;
    const newBody = this.renderCardBodyAndFooter(cardEl, cardModel, cardIdx, isCarrying, isFlowMode);
    if (newBody && prevScrollTop > 0) {
      newBody.scrollTop = prevScrollTop;
    }

    if (options.animateBody && newBody) {
      if (options.fastRevealOnly) {
        this.playGpuReveal(newBody, 115);
      } else {
        this.playBodyExpandSlide(cardEl, cardIdx, newBody, isFlowMode);
      }
      const newFooter = cardEl.querySelector<HTMLElement>(".fb-flow-scroll-footer");
      if (newFooter && typeof newFooter.animate === "function" && !this.prefersReducedMotion()) {
        newFooter.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 130, easing: "ease-out" });
      }
    } else if (options.animateSubfolderPath) {
      if (options.fastRevealOnly) {
        const descendants = this.findRenderedDescendantRows(cardIdx, options.animateSubfolderPath);
        for (const row of descendants) {
          this.playGpuReveal(row, 115);
        }
      } else {
        this.playSubfolderExpandSlide(cardEl, cardIdx, options.animateSubfolderPath, isFlowMode);
      }
    }

    if (!options.skipSync) {
      this.syncFocusAndSelectionDOM();
      this.renderSelectionBar();
      if (isFlowMode) {
        this.reconcileFlowCardColumnBreaks();
        this.scheduleFlowColResizersSync();
      }
    }
  }

  private toggleFlowSectionInPlace(cardIdx: number, folderPath: string): void {
    const willExpand = this.plugin.isFlowSectionCollapsed(folderPath);
    // 메모리 상태는 즉시 반영하고 디스크 저장은 백그라운드로 비동기 처리 (0ms UI 응답)
    void this.plugin.toggleFlowSectionCollapsed(folderPath);
    if (!willExpand && this.playFlowSectionCollapseSlide(cardIdx, folderPath)) {
      return;
    }
    this.patchCardInPlace(cardIdx, { animateBody: willExpand });
  }

  private toggleInlineSubfolderInPlace(cardIdx: number, folderPath: string): void {
    const willExpand = !this.plugin.isFolderExpanded(folderPath);
    void this.plugin.toggleFolderExpanded(folderPath);
    if (!willExpand && this.playSubfolderCollapseSlide(cardIdx, folderPath)) {
      return;
    }
    this.patchCardInPlace(cardIdx, { animateSubfolderPath: willExpand ? folderPath : undefined });
  }

  // [ID 6.5.51] 포커스 레벨 맞춤형 [ / ] 접기·펼치기 (부분 카드 갱신으로 화살표 깜박임 0)
  // -> 직속 영역에 포커스가 있으면 보드 전체를 일괄 접기/펼치기하고,
  // -> 특정 폴더 카드나 하위 폴더 내부에 포커스가 있으면 해당 폴더 스코프의 하위 폴더들만 레벨에 맞게 접고 펼침.
  private setAllSubfoldersExpanded(expanded: boolean): void {
    const collectAllSubfolders = (folder: TFolder, out: string[]) => {
      for (const child of folder.children) {
        if (child instanceof TFolder) {
          const p = normalizeFolderRef(child);
          if (p) out.push(p);
          collectAllSubfolders(child, out);
        }
      }
    };

    const isFlowMode = this.plugin.settings.gridCols === "flow";
    const curCard = this.renderedCards[this.focusedCardIndex];

    // 1) 직속 영역(루트 카드) 또는 최근 파일 카드 포커스 시: 현재 보드 전체 일괄 접기/펼치기 (카드 헤더 유지한 채 본문만 패치)
    if (!curCard || curCard.isRootCard || curCard.isRecentCard) {
      const folderPaths: string[] = [];
      const sectionPaths: string[] = [];
      const prevCollapsedIdx = new Set<number>();
      this.renderedCards.forEach((card, idx) => {
        if (card.isRootCard) return;
        sectionPaths.push(this.getCardOrderKey(card));
        if (card.isCollapsedSection) prevCollapsedIdx.add(idx);
        if (card.isRecentCard) return;
        const folder = getFolderByPath(this.app, card.folderPath);
        if (folder) collectAllSubfolders(folder, folderPaths);
      });

      if (isFlowMode && sectionPaths.length > 0) {
        void this.plugin.setFlowSectionsCollapsedBatch(sectionPaths, !expanded);
      }
      if (folderPaths.length > 0) {
        void this.plugin.setFoldersExpandedBatch(folderPaths, expanded);
      }

      this.renderedCards.forEach((card, idx) => {
        if (card.isRootCard) return;
        this.patchCardInPlace(idx, {
          animateBody: expanded && isFlowMode && prevCollapsedIdx.has(idx),
          fastRevealOnly: true,
          skipSync: true
        });
      });
      this.syncFocusAndSelectionDOM();
      this.renderSelectionBar();
      if (isFlowMode) this.scheduleFlowColResizersSync();
      return;
    }

    // 2) 특정 폴더 카드 또는 내부 하위 폴더 포커스 시: 해당 폴더 스코프만 레벨별 접기/펼치기
    const cardIdx = this.focusedCardIndex;
    const targetFolderPath = this.getFocusedTargetFolderPath();
    const targetFolder = getFolderByPath(this.app, targetFolderPath);
    const isCardRootScope = targetFolderPath === curCard.folderPath;
    const subfolders: string[] = [];
    if (targetFolder) {
      collectAllSubfolders(targetFolder, subfolders);
    }

    if (expanded) {
      const wasSectionCollapsed = isFlowMode && this.plugin.isFlowSectionCollapsed(curCard.folderPath);
      if (wasSectionCollapsed) {
        void this.plugin.setFlowSectionsCollapsedBatch([curCard.folderPath], false);
      }
      const toExpand = isCardRootScope ? subfolders : [targetFolderPath, ...subfolders];
      const hasNewlyExpanding = toExpand.some((p) => !this.plugin.isFolderExpanded(p));
      if (toExpand.length > 0) {
        void this.plugin.setFoldersExpandedBatch(toExpand, true);
      }
      this.patchCardInPlace(cardIdx, {
        animateBody: wasSectionCollapsed,
        animateSubfolderPath: !wasSectionCollapsed && hasNewlyExpanding ? targetFolderPath : undefined
      });
    } else {
      const hasExpandedDescendant = subfolders.some((p) => this.plugin.isFolderExpanded(p));
      if (hasExpandedDescendant) {
        void this.plugin.setFoldersExpandedBatch(subfolders, false);
        this.patchCardInPlace(cardIdx);
      } else if (!isCardRootScope) {
        void this.plugin.setFoldersExpandedBatch([targetFolderPath], false);
        this.focusedItemKey = `folder:${targetFolderPath}`;
        if (!this.playSubfolderCollapseSlide(cardIdx, targetFolderPath)) {
          this.patchCardInPlace(cardIdx);
        }
      } else if (isFlowMode) {
        void this.plugin.setFlowSectionsCollapsedBatch([curCard.folderPath], true);
        this.focusedItemKey = CARD_HEADER_KEY;
        if (!this.playFlowSectionCollapseSlide(cardIdx, curCard.folderPath)) {
          this.patchCardInPlace(cardIdx);
        }
      } else {
        this.patchCardInPlace(cardIdx);
      }
    }

    this.scrollFocusedIntoView();
  }

  private jumpToCardByIndex(cardIdx: number): void {
    if (cardIdx < 0 || cardIdx >= this.renderedCards.length) return;
    const targetCard = this.renderedCards[cardIdx];
    const firstFileIdx = targetCard.items.findIndex((it) => it.type === "file");
    this.focusCardItem(cardIdx, firstFileIdx >= 0 ? firstFileIdx : 0, {
      clearSelection: true,
      updatePreview: true
    });
  }

  private triageToCardByIndex(cardIdx: number): void {
    if (cardIdx < 0 || cardIdx >= this.renderedCards.length) return;
    if (this.renderedCards[cardIdx]?.isRecentCard) return;
    const sources = this.resolveCarrySourcePaths();
    if (sources.length === 0) return;
    const targetPath = this.renderedCards[cardIdx].folderPath;
    if (this.isInvalidDropDest(targetPath, sources)) return;
    this.focusedCardIndex = cardIdx;
    void this.moveFiles(sources, targetPath);
  }

  // =========================================================
  // 폴더 카드 순서 변경 (헤더 드래그 & Shift+←/→)
  // =========================================================
  private handleCardDragStart(e: DragEvent, folderPath: string, title: string): void {
    if (!e.dataTransfer) return;
    this.draggingCardPath = folderPath;
    this.activeDragPaths = [];
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData(CARD_REORDER_MIME, folderPath);

    const ghost = document.body.createDiv({
      cls: "fb-drag-ghost",
      text: title
    });
    e.dataTransfer.setDragImage(ghost, 12, 12);
    window.requestAnimationFrame(() => ghost.remove());
  }

  private clearReorderHighlight(): void {
    if (this.reorderTargetEl) {
      this.reorderTargetEl.removeClass("is-reorder-before", "is-reorder-after");
      this.reorderTargetEl = null;
    }
  }

  private async applyFolderCardReorder(
    sourceKey: string,
    targetKey: string,
    position: "before" | "after"
  ): Promise<void> {
    const allCardKeys = this.renderedCards.map((c) => this.getCardOrderKey(c));
    const fromIdx = allCardKeys.indexOf(sourceKey);
    if (fromIdx === -1 || sourceKey === targetKey) return;

    allCardKeys.splice(fromIdx, 1);
    const targetIdx = allCardKeys.indexOf(targetKey);
    if (targetIdx === -1) return;

    const insertIdx = position === "before" ? targetIdx : targetIdx + 1;
    allCardKeys.splice(insertIdx, 0, sourceKey);

    await this.plugin.setFolderOrder(this.plugin.settings.gridCols, this.currentFolderPath, allCardKeys);
    this.renderAll();

    const newCardIdx = this.renderedCards.findIndex((c) => this.getCardOrderKey(c) === sourceKey);
    if (newCardIdx >= 0) {
      const movedCard = this.renderedCards[newCardIdx];
      if (movedCard.isRootCard && this.plugin.settings.gridCols === "flow" && newCardIdx === 0) {
        this.focusCardItem(newCardIdx, 0, { clearSelection: true, updatePreview: false });
      } else {
        this.focusCardHeader(newCardIdx);
      }
    }
  }

  // [ID 6.5.66] 현재 레이아웃 모드의 폴더 순서를 1회성으로 깔끔하게 정리 (정렬 고정 없음 · 이후 즉시 수동 드래그 가능)
  // -> 검색 필터 중에도 실제 전체 하위 폴더 기준으로 정렬해 누락 없이 현재 모드 버킷에만 반영함.
  private getFolderRecursiveStats(folder: TFolder): { count: number; latestMtime: number } {
    let count = 0;
    let latestMtime = 0;
    const walk = (f: TFolder) => {
      for (const child of f.children) {
        if (child instanceof TFile) {
          count += 1;
          if (child.stat.mtime > latestMtime) latestMtime = child.stat.mtime;
        } else if (child instanceof TFolder) {
          count += 1;
          walk(child);
        }
      }
    };
    walk(folder);
    return { count, latestMtime };
  }

  private pickAvailableIcon(candidates: string[], fallback = "list"): string {
    for (const id of candidates) {
      if (getIcon(id)) return id;
    }
    return fallback;
  }

  private openFolderSortMenu(anchorEl: HTMLElement): void {
    const menu = new Menu();
    menu.addItem((item) =>
      item
        .setTitle(i18n.sortFolderNameAsc())
        .setIcon(this.pickAvailableIcon(["arrow-down-az", "arrow-down-a-z", "sort-asc", "arrow-down"]))
        .onClick(() => {
          void this.applyOneShotFolderSort("name-asc");
        })
    );
    menu.addItem((item) =>
      item
        .setTitle(i18n.sortFolderNameDesc())
        .setIcon(this.pickAvailableIcon(["arrow-up-za", "arrow-up-z-a", "sort-desc", "arrow-up"]))
        .onClick(() => {
          void this.applyOneShotFolderSort("name-desc");
        })
    );
    menu.addItem((item) =>
      item
        .setTitle(i18n.sortFolderCountDesc())
        .setIcon(this.pickAvailableIcon(["arrow-down-wide-narrow", "bar-chart-2", "list-ordered", "hash"]))
        .onClick(() => {
          void this.applyOneShotFolderSort("count-desc");
        })
    );
    menu.addItem((item) =>
      item
        .setTitle(i18n.sortFolderMtimeDesc())
        .setIcon(this.pickAvailableIcon(["clock", "history"]))
        .onClick(() => {
          void this.applyOneShotFolderSort("mtime-desc");
        })
    );

    const rect = anchorEl.getBoundingClientRect();
    menu.showAtPosition({ x: Math.round(rect.left), y: Math.round(rect.bottom + 4) });
  }

  // [ID 6.5.90] 현재 화면 카드 크기 일괄 적용 드롭다운 메뉴 (Flow · Vertical · Horizontal 모드 자동 적응)
  // -> 실수로 전체 볼트를 덮어쓰지 않도록 현재 화면 카드에만 적용하며, 직전 스냅샷을 undoStack에 저장해 Cmd+Z 복원을 지원함.
  private openBatchCardSizeMenu(anchorEl: HTMLElement): void {
    const menu = new Menu();
    const mode = this.plugin.settings.gridCols;
    const cards = this.renderedCards;
    const hasCards = cards.length > 0;

    if (mode === "flow") {
      const flowOptions: Array<{
        spec: "sm" | "md" | "lg" | "inf";
        title: string;
        shortLabel: string;
        icon: string;
      }> = [
        {
          spec: "sm",
          title: i18n.flowPresetSmAria(),
          shortLabel: i18n.flowPresetSm(),
          icon: this.pickAvailableIcon(["minimize-2", "chevrons-down-up"])
        },
        {
          spec: "md",
          title: i18n.flowPresetMdAria(),
          shortLabel: i18n.flowPresetMd(),
          icon: this.pickAvailableIcon(["equal", "minus", "list"])
        },
        {
          spec: "lg",
          title: i18n.flowPresetLgAria(),
          shortLabel: i18n.flowPresetLg(),
          icon: this.pickAvailableIcon(["maximize-2", "chevrons-up-down"])
        },
        {
          spec: "inf",
          title: i18n.batchFlowSizeInf(),
          shortLabel: i18n.flowPresetInf(),
          icon: this.pickAvailableIcon(["infinity", "unfold-vertical", "expand", "maximize"])
        }
      ];

      for (const opt of flowOptions) {
        const isAllMatch =
          hasCards &&
          cards.every((c) => {
            const cfg = this.plugin.getFlowWindowConfig(this.getFlowWindowKey(c));
            return cfg.preset === opt.spec;
          });
        menu.addItem((item) =>
          item
            .setTitle(opt.title)
            .setIcon(opt.icon)
            .setChecked(isAllMatch)
            .setDisabled(!hasCards)
            .onClick(() => {
              void this.applyBatchFlowCardSize(opt.spec, opt.shortLabel);
            })
        );
      }
    } else {
      const gridMode: "vertical" | "horizontal" = mode;
      const allowedUnits = this.getAllowedCardRowUnits(this.getCardGridAvailHeight());
      const allAutoDefault =
        hasCards && cards.every((c) => this.plugin.getCardRowUnits(gridMode, this.getCardOrderKey(c)) === null);

      for (const units of allowedUnits) {
        const label = this.formatCardRowUnitsLabel(units);
        const isAllMatch =
          hasCards && cards.every((c) => this.plugin.getCardRowUnits(gridMode, this.getCardOrderKey(c)) === units);
        const icon =
          units <= 4
            ? this.pickAvailableIcon(["minimize-2", "chevrons-down-up"])
            : units <= 6
              ? this.pickAvailableIcon(["equal", "minus", "rows-2"])
              : this.pickAvailableIcon(["maximize-2", "chevrons-up-down"]);
        menu.addItem((item) =>
          item
            .setTitle(label)
            .setIcon(icon)
            .setChecked(isAllMatch)
            .setDisabled(!hasCards)
            .onClick(() => {
              void this.applyBatchGridCardSize(gridMode, units, label);
            })
        );
      }

      menu.addSeparator();
      menu.addItem((item) =>
        item
          .setTitle(i18n.batchGridSizeAuto())
          .setIcon("rotate-ccw")
          .setChecked(allAutoDefault)
          .setDisabled(!hasCards)
          .onClick(() => {
            void this.applyBatchGridCardSize(gridMode, null, i18n.batchGridSizeAutoShort());
          })
      );
    }

    const rect = anchorEl.getBoundingClientRect();
    menu.showAtPosition({ x: Math.round(rect.left), y: Math.round(rect.bottom + 4) });
  }

  private async applyBatchFlowCardSize(spec: "sm" | "md" | "lg" | "inf", label: string): Promise<void> {
    const cards = this.renderedCards;
    if (cards.length === 0) return;

    const changedUndoEntries: Array<{ key: string; prevSpec: FlowWindowSizeSpec | undefined }> = [];
    const batchUpdates: Array<{ key: string; spec: FlowWindowSizeSpec }> = [];
    for (const card of cards) {
      const key = this.getFlowWindowKey(card);
      const curCfg = this.plugin.getFlowWindowConfig(key);
      const nextCfg: FlowWindowSizeConfig = {
        preset: spec,
        locked: spec === "inf" ? false : Boolean(curCfg.locked)
      };
      if (!areFlowWindowSizeConfigsEqual(curCfg, nextCfg)) {
        const rawPrev = this.plugin.settings.flowWindowSizes[key];
        const prevSnapshot =
          rawPrev && typeof rawPrev === "object" ? { ...rawPrev } : rawPrev;
        changedUndoEntries.push({ key, prevSpec: prevSnapshot });
      }
      batchUpdates.push({ key, spec: nextCfg });
    }

    if (changedUndoEntries.length > 0) {
      this.pushUndoEntry({ kind: "flow-size", entries: changedUndoEntries });
      await this.plugin.setFlowWindowSizeSpecsBatch(batchUpdates);
      if (this.plugin.settings.gridCols === "flow") {
        this.renderGrid(this.renderedCards);
        this.syncFocusAndSelectionDOM();
        this.scrollFocusedIntoView();
      }
    }
    new Notice(i18n.batchCardSizeApplied(label, cards.length));
  }

  private async applyBatchGridCardSize(
    gridMode: "vertical" | "horizontal",
    units: number | null,
    label: string
  ): Promise<void> {
    const cards = this.renderedCards;
    if (cards.length === 0) return;

    const changedUndoEntries: Array<{ key: string; prevUnits: number | null }> = [];
    const batchUpdates: Array<{ key: string; units: number | null }> = [];
    for (const card of cards) {
      const key = this.getCardOrderKey(card);
      const prevUnits = this.plugin.getCardRowUnits(gridMode, key);
      if (prevUnits !== units) {
        changedUndoEntries.push({ key, prevUnits });
      }
      batchUpdates.push({ key, units });
    }

    if (changedUndoEntries.length > 0) {
      this.pushUndoEntry({ kind: "grid-size", mode: gridMode, entries: changedUndoEntries });
      await this.plugin.setCardRowUnitsBatch(gridMode, batchUpdates);
      if (this.plugin.settings.gridCols === gridMode) {
        this.syncCardRowSpansInPlace();
        this.scheduleFlowColResizersSync();
      }
    }
    new Notice(i18n.batchCardSizeApplied(label, cards.length));
  }

  private async applyOneShotFolderSort(
    criterion: "name-asc" | "name-desc" | "count-desc" | "mtime-desc"
  ): Promise<void> {
    const mode = this.plugin.settings.gridCols;
    const parentPath = this.currentFolderPath;

    if (criterion === "name-asc") {
      await this.plugin.clearFolderOrder(mode, parentPath);
      this.renderAll();
      return;
    }

    const currentFolder = parentPath ? getFolderByPath(this.app, parentPath) : this.app.vault.getRoot();
    if (!currentFolder) return;

    const childFolders = currentFolder.children.filter((c): c is TFolder => c instanceof TFolder);
    const hasRootFiles = currentFolder.children.some((c) => c instanceof TFile);
    const statsMap = new Map<string, { count: number; latestMtime: number }>();
    if (criterion === "count-desc" || criterion === "mtime-desc") {
      for (const f of childFolders) {
        statsMap.set(f.path, this.getFolderRecursiveStats(f));
      }
    }

    childFolders.sort((a, b) => {
      if (criterion === "name-desc") {
        return b.name.localeCompare(a.name, undefined, { numeric: true });
      }
      if (criterion === "count-desc") {
        const ca = statsMap.get(a.path)?.count ?? 0;
        const cb = statsMap.get(b.path)?.count ?? 0;
        if (cb !== ca) return cb - ca;
        return a.name.localeCompare(b.name, undefined, { numeric: true });
      }
      const ma = statsMap.get(a.path)?.latestMtime ?? 0;
      const mb = statsMap.get(b.path)?.latestMtime ?? 0;
      if (mb !== ma) return mb - ma;
      return a.name.localeCompare(b.name, undefined, { numeric: true });
    });

    const orderedKeys: string[] = [];
    if (hasRootFiles) orderedKeys.push(ROOT_CARD_ORDER_KEY);
    if (!parentPath && this.plugin.settings.showRecentFilesCard) {
      orderedKeys.push(RECENT_CARD_ORDER_KEY);
    }
    for (const f of childFolders) {
      orderedKeys.push(normalizeFolderRef(f));
    }

    await this.plugin.setFolderOrder(mode, parentPath, orderedKeys);
    this.renderAll();
  }

  private async shiftFolderCardOrder(delta: -1 | 1): Promise<void> {
    const curCard = this.renderedCards[this.focusedCardIndex];
    if (!curCard) return;

    const prevItemKey = this.focusedItemKey;
    const allCardKeys = this.renderedCards.map((c) => this.getCardOrderKey(c));
    const curKey = this.getCardOrderKey(curCard);
    const idx = allCardKeys.indexOf(curKey);
    if (idx === -1) return;
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= allCardKeys.length) return;

    const [moved] = allCardKeys.splice(idx, 1);
    allCardKeys.splice(nextIdx, 0, moved);

    await this.plugin.setFolderOrder(this.plugin.settings.gridCols, this.currentFolderPath, allCardKeys);
    this.renderAll();

    const newCardIdx = this.renderedCards.findIndex((c) => this.getCardOrderKey(c) === moved);
    if (newCardIdx >= 0) {
      const movedCard = this.renderedCards[newCardIdx];
      if (movedCard.isRootCard) {
        if (prevItemKey && prevItemKey !== CARD_HEADER_KEY) {
          const itemIdx = movedCard.items.findIndex((it) => it.key === prevItemKey);
          this.focusCardItem(newCardIdx, itemIdx >= 0 ? itemIdx : 0, {
            clearSelection: true,
            updatePreview: false
          });
        } else if (this.plugin.settings.gridCols === "flow" && newCardIdx === 0) {
          this.focusCardItem(newCardIdx, 0, { clearSelection: true, updatePreview: false });
        } else {
          this.focusCardHeader(newCardIdx);
        }
      } else {
        this.focusCardHeader(newCardIdx);
      }
    }
  }

  // =========================================================
  // 드래그 앤 드롭 & 링크 안전 일괄 이동 + Undo
  // =========================================================
  private handleDragStart(e: DragEvent, path: string): void {
    if (!e.dataTransfer) return;
    this.draggingCardPath = null;

    if (this.selectedPaths.has(path) && this.selectedPaths.size > 1) {
      this.activeDragPaths = [...this.selectedPaths];
    } else {
      this.activeDragPaths = [path];
    }

    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData(DRAG_MIME, JSON.stringify(this.activeDragPaths));

    const firstItem = this.app.vault.getAbstractFileByPath(this.activeDragPaths[0]);
    const label = firstItem
      ? firstItem instanceof TFile && firstItem.extension === "md"
        ? firstItem.basename
        : firstItem.name
      : path;
    const ghost = document.body.createDiv({
      cls: "fb-drag-ghost",
      text:
        this.activeDragPaths.length > 1
          ? i18n.dragGhostMulti(label, this.activeDragPaths.length - 1)
          : label
    });
    e.dataTransfer.setDragImage(ghost, 12, 12);
    window.requestAnimationFrame(() => ghost.remove());
  }

  // [ID 6.5.102] 드롭 대상 정밀 해석 -> 하위 폴더 내부 파일 위에서도 해당 하위 폴더를 대상으로 인식하고, 카드 헤더/직속 파일/빈 공간은 카드로 인식
  private resolveDropTarget(target: EventTarget | null):
    | { kind: "crumb"; el: HTMLElement; folderPath: string }
    | { kind: "card"; el: HTMLElement; folderPath: string }
    | { kind: "subfolder"; cardEl: HTMLElement; folderPath: string; folderRowEl: HTMLElement | null }
    | null {
    if (!(target instanceof Element)) return null;

    const crumbEl = target.closest<HTMLElement>(".fb-crumb-btn[data-drop-folder]");
    if (crumbEl) {
      return { kind: "crumb", el: crumbEl, folderPath: normalizeFolderStr(crumbEl.getAttribute("data-drop-folder")) };
    }

    const cardEl = target.closest<HTMLElement>(".fb-card[data-drop-folder]");
    if (!cardEl) return null;
    const cardFolderPath = normalizeFolderStr(cardEl.getAttribute("data-drop-folder"));

    const rowEl = target.closest<HTMLElement>(".fb-row");
    if (rowEl && cardEl.contains(rowEl)) {
      if (rowEl.hasClass("nav-folder-title") && rowEl.hasAttribute("data-drop-folder")) {
        const folderPath = normalizeFolderStr(rowEl.getAttribute("data-drop-folder"));
        if (folderPath && folderPath !== cardFolderPath) {
          return { kind: "subfolder", cardEl, folderPath, folderRowEl: rowEl };
        }
      } else if (rowEl.hasClass("nav-file-title")) {
        const filePath = rowEl.dataset.path || "";
        if (filePath) {
          const parentFolder = getParentFolderPath(filePath);
          if (parentFolder && parentFolder !== cardFolderPath) {
            return { kind: "subfolder", cardEl, folderPath: parentFolder, folderRowEl: null };
          }
        }
      }
    }

    return { kind: "card", el: cardEl, folderPath: cardFolderPath };
  }

  private clearPinReorderHighlight(): void {
    if (this.pinReorderTargetEl) {
      this.pinReorderTargetEl.removeClass("is-pin-reorder-before");
      this.pinReorderTargetEl.removeClass("is-pin-reorder-after");
      this.pinReorderTargetEl = null;
    }
  }

  private clearSubfolderDropHighlight(): void {
    for (const row of this.highlightedSubfolderRows) {
      row.removeClass("is-drop-sub-single", "is-drop-sub-start", "is-drop-sub-mid", "is-drop-sub-end");
    }
    this.highlightedSubfolderRows = [];
    this.currentDropSubfolderKey = null;
  }

  private setDropHighlight(el: HTMLElement | null): void {
    if (el !== null) {
      this.clearSubfolderDropHighlight();
    }
    if (this.currentDropEl === el) return;
    if (this.currentDropEl) this.currentDropEl.removeClass("is-drag-over");
    this.currentDropEl = el;
    if (this.currentDropEl) this.currentDropEl.addClass("is-drag-over");
  }

  private setSubfolderDropHighlight(cardEl: HTMLElement, folderPath: string, forceRefresh = false): void {
    if (this.currentDropEl) {
      this.currentDropEl.removeClass("is-drag-over");
      this.currentDropEl = null;
    }
    const cardIdx = cardEl.dataset.cardIndex || "";
    const key = `${cardIdx}::${folderPath}`;
    if (!forceRefresh && this.currentDropSubfolderKey === key && this.highlightedSubfolderRows.length > 0) {
      return;
    }

    this.clearSubfolderDropHighlight();
    const prefix = `${folderPath}/`;
    const matched = Array.from(cardEl.querySelectorAll<HTMLElement>(".fb-row")).filter((row) => {
      const p = normalizeFolderStr(row.dataset.path);
      return p === folderPath || p.startsWith(prefix);
    });
    if (matched.length === 0) return;

    if (matched.length === 1) {
      matched[0].addClass("is-drop-sub-single");
    } else {
      matched[0].addClass("is-drop-sub-start");
      for (let i = 1; i < matched.length - 1; i++) {
        matched[i].addClass("is-drop-sub-mid");
      }
      matched[matched.length - 1].addClass("is-drop-sub-end");
    }
    this.highlightedSubfolderRows = matched;
    this.currentDropSubfolderKey = key;
  }

  // [ID 6.5.102] 접힌 하위 폴더 위 580ms 호버 시 자동 펼침 (Spring-loaded folder)
  private clearDragSpringTimer(): void {
    if (this.dragSpringTimer !== null) {
      window.clearTimeout(this.dragSpringTimer);
      this.dragSpringTimer = null;
    }
    this.dragSpringTargetKey = null;
  }

  private updateDragSpringLoad(cardEl: HTMLElement | null, folderRowEl: HTMLElement | null, folderPath: string): void {
    if (!cardEl || !folderRowEl || !folderPath) {
      this.clearDragSpringTimer();
      return;
    }
    const isCollapsed = Boolean(folderRowEl.querySelector(".collapse-icon.is-collapsed"));
    if (!isCollapsed || this.isInvalidDropDest(folderPath, this.activeDragPaths)) {
      this.clearDragSpringTimer();
      return;
    }
    const cardIdx = Number(cardEl.dataset.cardIndex);
    if (!Number.isFinite(cardIdx)) {
      this.clearDragSpringTimer();
      return;
    }
    const key = `${cardIdx}::${folderPath}`;
    if (this.dragSpringTargetKey === key) return;

    this.clearDragSpringTimer();
    this.dragSpringTargetKey = key;
    this.dragSpringTimer = window.setTimeout(() => {
      this.dragSpringTimer = null;
      this.dragSpringTargetKey = null;
      if (this.activeDragPaths.length === 0) return;
      if (this.plugin.isFolderExpanded(folderPath)) return;
      void this.plugin.setFolderExpanded(folderPath, true);
      this.patchCardInPlace(cardIdx, { animateSubfolderPath: folderPath });
      const liveCard = this.gridEl?.querySelector<HTMLElement>(`.fb-card[data-card-index="${cardIdx}"]`);
      if (liveCard) {
        this.setSubfolderDropHighlight(liveCard, folderPath, true);
      }
    }, 580);
  }

  // [ID 6.5.102] 드래그 중 카드 내부(Horizontal/Vertical 네이티브 + Flow 가상 윈도우) 및 전체 보드 캔버스 가장자리 자동 스크롤
  private stopDragAutoScroll(): void {
    if (this.dragScrollRaf !== null) {
      window.cancelAnimationFrame(this.dragScrollRaf);
      this.dragScrollRaf = null;
    }
    this.dragScrollLastTs = 0;
    this.dragEdgeEnteredAt = 0;
    this.dragFlowStepAccum = 0;
    this.dragCardHoverEl = null;
  }

  private ensureDragAutoScrollRunning(): void {
    if (this.dragScrollRaf !== null) return;
    this.dragScrollLastTs = performance.now();
    const step = (now: number) => {
      this.dragScrollRaf = null;
      if (this.activeDragPaths.length === 0 && !this.draggingCardPath) {
        this.stopDragAutoScroll();
        return;
      }
      const dt = Math.min(48, Math.max(8, now - this.dragScrollLastTs));
      this.dragScrollLastTs = now;
      this.runDragAutoScrollFrame(now, dt);
      this.dragScrollRaf = window.requestAnimationFrame(step);
    };
    this.dragScrollRaf = window.requestAnimationFrame(step);
  }

  private runDragAutoScrollFrame(now: number, dt: number): void {
    if (!this.canvasEl) return;
    const x = this.dragPointerX;
    const y = this.dragPointerY;
    const mode = this.plugin.settings.gridCols;
    let inAnyEdge = false;
    let cardScrolledVertically = false;

    // 1) 카드 내부 세로 자동 스크롤 (파일 드래그 중일 때)
    const cardEl = this.dragCardHoverEl;
    if (this.activeDragPaths.length > 0 && cardEl && cardEl.isConnected) {
      const cardEdge = 34;
      if (mode === "flow") {
        if (cardEl.getAttribute("data-windowed") === "true") {
          const cardIdx = Number(cardEl.dataset.cardIndex);
          const cardModel = this.renderedCards[cardIdx];
          if (cardModel && !cardModel.isCollapsedSection) {
            const limit = this.getFlowWindowLimit(cardModel, cardIdx);
            const maxOffset = Number.isFinite(limit) ? Math.max(0, cardModel.items.length - limit) : 0;
            if (maxOffset > 0) {
              const colW = this.getEffectiveFlowColWidth();
              const rows = Array.from(cardEl.querySelectorAll<HTMLElement>(".fb-row"));
              let segTop = Infinity;
              let segBottom = -Infinity;
              for (const rEl of rows) {
                const rr = rEl.getBoundingClientRect();
                if (rr.width <= 0 || rr.height <= 0) continue;
                if (Math.abs(rr.left + rr.width / 2 - x) <= colW / 2 + 18) {
                  if (rr.top < segTop) segTop = rr.top;
                  if (rr.bottom > segBottom) segBottom = rr.bottom;
                }
              }
              if (segTop < segBottom) {
                const curOffset = this.getFlowWindowOffset(cardModel);
                let dir = 0;
                let ratio = 0;
                if (y >= segTop - 16 && y - segTop < cardEdge && curOffset > 0) {
                  dir = -1;
                  ratio = Math.max(0, Math.min(1, (cardEdge - Math.max(0, y - segTop)) / cardEdge));
                } else if (y <= segBottom + 16 && segBottom - y < cardEdge && curOffset < maxOffset) {
                  dir = 1;
                  ratio = Math.max(0, Math.min(1, (cardEdge - Math.max(0, segBottom - y)) / cardEdge));
                }
                if (dir !== 0) {
                  inAnyEdge = true;
                  cardScrolledVertically = true;
                  if (this.dragEdgeEnteredAt === 0) this.dragEdgeEnteredAt = now;
                  if (now - this.dragEdgeEnteredAt >= 150) {
                    this.dragFlowStepAccum += dt * (1 + ratio * 1.4);
                    if (this.dragFlowStepAccum >= 160) {
                      this.dragFlowStepAccum = 0;
                      const nextOffset = Math.max(0, Math.min(maxOffset, curOffset + dir));
                      if (nextOffset !== curOffset) {
                        this.flowScrollOffsets.set(this.getFlowWindowKey(cardModel), nextOffset);
                        this.updateFlowWindowDOM(cardIdx);
                        if (this.currentDropSubfolderKey) {
                          const sep = this.currentDropSubfolderKey.indexOf("::");
                          if (sep >= 0) {
                            const subPath = this.currentDropSubfolderKey.slice(sep + 2);
                            this.setSubfolderDropHighlight(cardEl, subPath, true);
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      } else {
        const bodyEl = cardEl.querySelector<HTMLElement>(".fb-card-body");
        if (bodyEl && bodyEl.scrollHeight > bodyEl.clientHeight + 1) {
          const br = bodyEl.getBoundingClientRect();
          if (x >= br.left && x <= br.right && y >= br.top && y <= br.bottom) {
            const maxScroll = bodyEl.scrollHeight - bodyEl.clientHeight;
            let dir = 0;
            let ratio = 0;
            if (y - br.top < cardEdge && bodyEl.scrollTop > 0) {
              dir = -1;
              ratio = Math.max(0, Math.min(1, (cardEdge - (y - br.top)) / cardEdge));
            } else if (br.bottom - y < cardEdge && bodyEl.scrollTop < maxScroll) {
              dir = 1;
              ratio = Math.max(0, Math.min(1, (cardEdge - (br.bottom - y)) / cardEdge));
            }
            if (dir !== 0) {
              inAnyEdge = true;
              cardScrolledVertically = true;
              if (this.dragEdgeEnteredAt === 0) this.dragEdgeEnteredAt = now;
              if (now - this.dragEdgeEnteredAt >= 150) {
                const speed = 135 + ratio * 320;
                bodyEl.scrollTop = Math.max(0, Math.min(maxScroll, bodyEl.scrollTop + dir * speed * (dt / 1000)));
              }
            }
          }
        }
      }
    }

    // 2) 전체 보드 캔버스 가장자리 자동 스크롤 (Flow/Horizontal 좌·우, Vertical 상·하)
    const cr = this.canvasEl.getBoundingClientRect();
    const canvasEdge = 44;
    if (this.canvasEl.hasClass("is-horizontal-scroll")) {
      const maxLeft = this.canvasEl.scrollWidth - this.canvasEl.clientWidth;
      if (maxLeft > 1 && y >= cr.top && y <= cr.bottom) {
        let dir = 0;
        let ratio = 0;
        if (x >= cr.left && x - cr.left < canvasEdge && this.canvasEl.scrollLeft > 0) {
          dir = -1;
          ratio = Math.max(0, Math.min(1, (canvasEdge - (x - cr.left)) / canvasEdge));
        } else if (x <= cr.right && cr.right - x < canvasEdge && this.canvasEl.scrollLeft < maxLeft) {
          dir = 1;
          ratio = Math.max(0, Math.min(1, (canvasEdge - (cr.right - x)) / canvasEdge));
        }
        if (dir !== 0) {
          inAnyEdge = true;
          if (this.dragEdgeEnteredAt === 0) this.dragEdgeEnteredAt = now;
          if (now - this.dragEdgeEnteredAt >= 150) {
            const speed = 220 + ratio * 520;
            this.canvasEl.scrollLeft = Math.max(0, Math.min(maxLeft, this.canvasEl.scrollLeft + dir * speed * (dt / 1000)));
          }
        }
      }
    } else {
      const maxTop = this.canvasEl.scrollHeight - this.canvasEl.clientHeight;
      const strictOuterEdge = 24;
      const distTop = y - cr.top;
      const distBottom = cr.bottom - y;
      const allowCanvasVert = !cardScrolledVertically || distTop < strictOuterEdge || distBottom < strictOuterEdge;
      if (allowCanvasVert && maxTop > 1 && x >= cr.left && x <= cr.right) {
        let dir = 0;
        let ratio = 0;
        if (distTop >= 0 && distTop < canvasEdge && this.canvasEl.scrollTop > 0) {
          dir = -1;
          ratio = Math.max(0, Math.min(1, (canvasEdge - distTop) / canvasEdge));
        } else if (distBottom >= 0 && distBottom < canvasEdge && this.canvasEl.scrollTop < maxTop) {
          dir = 1;
          ratio = Math.max(0, Math.min(1, (canvasEdge - distBottom) / canvasEdge));
        }
        if (dir !== 0) {
          inAnyEdge = true;
          if (this.dragEdgeEnteredAt === 0) this.dragEdgeEnteredAt = now;
          if (now - this.dragEdgeEnteredAt >= 150) {
            const speed = 200 + ratio * 460;
            this.canvasEl.scrollTop = Math.max(0, Math.min(maxTop, this.canvasEl.scrollTop + dir * speed * (dt / 1000)));
          }
        }
      }
    }

    if (!inAnyEdge) {
      this.dragEdgeEnteredAt = 0;
      this.dragFlowStepAccum = 0;
    }
  }

  private handleDragOver(e: DragEvent): void {
    if (this.draggingCardPath || this.activeDragPaths.length > 0) {
      this.dragPointerX = e.clientX;
      this.dragPointerY = e.clientY;
      this.dragCardHoverEl = e.target instanceof Element ? e.target.closest<HTMLElement>(".fb-card") : null;
      this.ensureDragAutoScrollRunning();
    }

    if (this.draggingCardPath) {
      const cardEl = e.target instanceof Element ? e.target.closest<HTMLElement>(".fb-card") : null;
      if (!cardEl) {
        this.clearReorderHighlight();
        e.preventDefault();
        return;
      }
      const targetKey = cardEl.dataset.orderKey || "";
      if (!targetKey || targetKey === this.draggingCardPath) {
        this.clearReorderHighlight();
        return;
      }
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = "move";

      const rect = cardEl.getBoundingClientRect();
      const isFlow = this.plugin.settings.gridCols === "flow";
      const pos: "before" | "after" = isFlow
        ? e.clientY < rect.top + rect.height / 2
          ? "before"
          : "after"
        : e.clientX < rect.left + rect.width / 2
          ? "before"
          : "after";
      if (this.reorderTargetEl !== cardEl || this.reorderPosition !== pos) {
        this.clearReorderHighlight();
        this.reorderTargetEl = cardEl;
        this.reorderPosition = pos;
        cardEl.addClass(pos === "before" ? "is-reorder-before" : "is-reorder-after");
      }
      return;
    }

    if (this.activeDragPaths.length === 0) return;

    // [ID 6.5.96] 같은 폴더 안의 핀 고정 항목끼리 드래그 순서 변경 (폴더 행은 상/하 28% 경계선 = 순서 변경, 중앙 44% = 폴더 안 이동)
    if (this.activeDragPaths.length === 1) {
      const srcPath = this.activeDragPaths[0];
      if (this.plugin.isItemPinned(srcPath)) {
        const rowEl =
          e.target instanceof Element ? e.target.closest<HTMLElement>('.fb-row[data-pinned="true"]') : null;
        const targetPath = rowEl?.dataset.path || "";
        if (
          rowEl &&
          targetPath &&
          targetPath !== srcPath &&
          getParentFolderPath(targetPath) === getParentFolderPath(srcPath)
        ) {
          const rect = rowEl.getBoundingClientRect();
          const ratio = (e.clientY - rect.top) / Math.max(1, rect.height);
          const isFolderRow = rowEl.hasClass("nav-folder-title");
          let reorderPos: "before" | "after" | null = null;
          if (!isFolderRow) {
            reorderPos = ratio < 0.5 ? "before" : "after";
          } else if (ratio < 0.28) {
            reorderPos = "before";
          } else if (ratio > 0.72) {
            reorderPos = "after";
          }

          if (reorderPos) {
            this.setDropHighlight(null);
            this.clearSubfolderDropHighlight();
            this.clearDragSpringTimer();
            e.preventDefault();
            if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
            if (this.pinReorderTargetEl !== rowEl || this.pinReorderPosition !== reorderPos) {
              this.clearPinReorderHighlight();
              this.pinReorderTargetEl = rowEl;
              this.pinReorderPosition = reorderPos;
              rowEl.addClass(reorderPos === "before" ? "is-pin-reorder-before" : "is-pin-reorder-after");
            }
            return;
          }
        }
      }
    }

    this.clearPinReorderHighlight();
    const dropTarget = this.resolveDropTarget(e.target);
    if (!dropTarget) {
      this.setDropHighlight(null);
      this.clearSubfolderDropHighlight();
      this.clearDragSpringTimer();
      // 캔버스 빈 영역 가장자리에서도 자동 스크롤용 dragover가 끊기지 않도록 허용
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = "none";
      return;
    }

    // 자기 자신/하위 폴더 순환 드롭 또는 이미 전부 같은 폴더에 있는 경우 하이라이트 생략
    const isInvalid = this.isInvalidDropDest(dropTarget.folderPath, this.activeDragPaths);
    const isSameFolder = this.activeDragPaths.every((p) => getParentFolderPath(p) === dropTarget.folderPath);
    if (isInvalid || isSameFolder) {
      this.setDropHighlight(null);
      this.clearSubfolderDropHighlight();
      if (dropTarget.kind === "subfolder") {
        this.updateDragSpringLoad(dropTarget.cardEl, dropTarget.folderRowEl, dropTarget.folderPath);
      } else {
        this.clearDragSpringTimer();
      }
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = "none";
      return;
    }

    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = "move";

    if (dropTarget.kind === "subfolder") {
      this.setSubfolderDropHighlight(dropTarget.cardEl, dropTarget.folderPath);
      this.updateDragSpringLoad(dropTarget.cardEl, dropTarget.folderRowEl, dropTarget.folderPath);
    } else {
      this.clearDragSpringTimer();
      this.setDropHighlight(dropTarget.el);
    }
  }

  private handleDragLeave(e: DragEvent): void {
    if (this.draggingCardPath && this.reorderTargetEl) {
      if (e.relatedTarget instanceof Node && this.reorderTargetEl.contains(e.relatedTarget)) return;
      if (e.target === this.reorderTargetEl) this.clearReorderHighlight();
      return;
    }
    if (this.pinReorderTargetEl) {
      if (e.relatedTarget instanceof Node && this.pinReorderTargetEl.contains(e.relatedTarget)) return;
      if (e.target === this.pinReorderTargetEl) this.clearPinReorderHighlight();
    }
    if (e.target === this.contentEl && !(e.relatedTarget instanceof Node && this.contentEl.contains(e.relatedTarget))) {
      this.setDropHighlight(null);
      this.clearSubfolderDropHighlight();
      this.clearDragSpringTimer();
      this.stopDragAutoScroll();
      return;
    }
    if (!this.currentDropEl) return;
    if (e.relatedTarget instanceof Node && this.currentDropEl.contains(e.relatedTarget)) return;
    if (e.target === this.currentDropEl) this.setDropHighlight(null);
  }

  private handleDrop(e: DragEvent): void {
    if (this.draggingCardPath) {
      const srcPath = this.draggingCardPath;
      const targetEl = this.reorderTargetEl;
      const pos = this.reorderPosition;
      this.handleDragEnd();
      if (targetEl) {
        e.preventDefault();
        const targetKey = targetEl.dataset.orderKey || "";
        if (targetKey && targetKey !== srcPath) {
          void this.applyFolderCardReorder(srcPath, targetKey, pos);
        }
      }
      return;
    }

    if (this.pinReorderTargetEl && this.activeDragPaths.length === 1) {
      const srcPath = this.activeDragPaths[0];
      const targetPath = this.pinReorderTargetEl.dataset.path || "";
      const pos = this.pinReorderPosition;
      e.preventDefault();
      this.handleDragEnd();
      if (srcPath && targetPath && srcPath !== targetPath) {
        const prevPinnedItems = [...this.plugin.getPinnedItems()];
        void this.plugin.reorderPinnedItem(srcPath, targetPath, pos).then((changed) => {
          if (changed) {
            this.pushUndoEntry({ kind: "pin", prevPinnedItems });
            this.renderAll();
          }
        });
      }
      return;
    }

    const dropTarget = this.resolveDropTarget(e.target);
    if (!dropTarget) {
      this.handleDragEnd();
      return;
    }
    e.preventDefault();

    let paths = this.activeDragPaths;
    if (paths.length === 0 && e.dataTransfer) {
      try {
        const parsed: unknown = JSON.parse(e.dataTransfer.getData(DRAG_MIME) || "[]");
        paths = Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
      } catch {
        paths = [];
      }
    }

    if (paths.length > 0) {
      void this.moveFiles(paths, dropTarget.folderPath);
    }

    this.handleDragEnd();
  }

  private handleDragEnd(): void {
    this.activeDragPaths = [];
    this.draggingCardPath = null;
    this.setDropHighlight(null);
    this.clearSubfolderDropHighlight();
    this.clearDragSpringTimer();
    this.stopDragAutoScroll();
    this.clearReorderHighlight();
    this.clearPinReorderHighlight();
  }

  // [ID 6.5.22] 파일 및 폴더 통합 이동 + 순환 이동(자기 자신/하위로 이동) 방어 + Undo
  private async moveFiles(sourcePaths: string[], rawDestFolderPath: string): Promise<void> {
    const destFolderPath = normalizeFolderStr(rawDestFolderPath);
    const unique = [...new Set(sourcePaths)];
    const moves: MoveUndoEntry["moves"] = [];
    let skipped = 0;
    let firstMovedType: "file" | "folder" = "file";

    for (const srcPath of unique) {
      const target = this.app.vault.getAbstractFileByPath(srcPath);
      if (!target) continue;
      if (target instanceof TFolder && this.isInvalidDropDest(destFolderPath, [target.path])) {
        skipped++;
        continue;
      }

      const currentParent = normalizeFolderRef(target.parent);
      if (currentParent === destFolderPath) continue;

      const destPath = normalizePath(destFolderPath ? `${destFolderPath}/${target.name}` : target.name);
      if (this.app.vault.getAbstractFileByPath(destPath)) {
        skipped++;
        continue;
      }

      try {
        await this.app.fileManager.renameFile(target, destPath);
        if (moves.length === 0) {
          firstMovedType = target instanceof TFolder ? "folder" : "file";
        }
        moves.push({ fromPath: srcPath, toPath: destPath });
      } catch {
        skipped++;
      }
    }

    if (moves.length > 0) {
      this.pushUndoEntry({ kind: "move", moves });

      this.selectedPaths.clear();
      this.selectionAnchorIndex = null;
      this.focusedItemKey = `${firstMovedType}:${moves[0].toPath}`;

      const destName = destFolderPath || this.app.vault.getName();
      new Notice(i18n.movedItems(moves.length, destName));
      this.renderAll();
      this.scrollFocusedIntoView();
    } else if (skipped > 0) {
      new Notice(i18n.moveFailedConflict());
    } else {
      this.syncFocusAndSelectionDOM();
    }
  }

  // [ID 6.5.82 / 6.5.90] 통합 실행 취소 (Cmd/Ctrl+Z) -> 파일 이동 · 형광펜/굵게 스타일 · 카드 크기 일괄 변경을 시간 역순으로 복원
  private async undoLastMove(): Promise<void> {
    const entry = this.undoStack.pop();
    if (!entry) return;

    if (entry.kind === "pin") {
      await this.plugin.restorePinnedItems(entry.prevPinnedItems);
      this.renderAll();
      new Notice(i18n.undidPin());
      return;
    }

    if (entry.kind === "flow-size") {
      await this.plugin.setFlowWindowSizeSpecsBatch(
        entry.entries.map((it) => ({ key: it.key, spec: it.prevSpec }))
      );
      if (this.plugin.settings.gridCols === "flow") {
        this.renderGrid(this.renderedCards);
        this.syncFocusAndSelectionDOM();
      }
      new Notice(i18n.undidCardSize(entry.entries.length));
      return;
    }

    if (entry.kind === "grid-size") {
      await this.plugin.setCardRowUnitsBatch(
        entry.mode,
        entry.entries.map((it) => ({ key: it.key, units: it.prevUnits }))
      );
      if (this.plugin.settings.gridCols === entry.mode) {
        this.syncCardRowSpansInPlace();
        this.scheduleFlowColResizersSync();
      }
      new Notice(i18n.undidCardSize(entry.entries.length));
      return;
    }

    if (entry.kind === "style") {
      await this.plugin.restoreItemStyles(
        entry.items.map((it) => ({
          path: it.path,
          highlight: it.prevHighlight,
          bold: it.prevBold
        }))
      );
      this.syncItemStylesInPlace(entry.items.map((it) => it.path));
      new Notice(i18n.undidStyle(entry.items.length));
      return;
    }

    let restored = 0;
    for (const move of entry.moves) {
      const target = this.app.vault.getAbstractFileByPath(move.toPath);
      if (!target) continue;
      if (this.app.vault.getAbstractFileByPath(move.fromPath)) continue;
      try {
        await this.app.fileManager.renameFile(target, move.fromPath);
        restored++;
      } catch {
        // 복원 실패 항목 건너뜀
      }
    }

    if (restored > 0) {
      new Notice(i18n.undidMove(restored));
      this.renderAll();
    }
  }

  // =========================================================
  // 키보드 2D 탐색 · Shift 다중 선택 · Option 들고 이동 · Cmd 점프 & X/V
  // =========================================================
  // [ID 6.5.99] 설정창·모달·메뉴 열림 또는 보드 바깥 DOM 포커스 시 키보드 이벤트 누수 원천 차단
  private isEventTargetOutsideBoard(target: EventTarget | null): boolean {
    if (!this.containerEl) return true;
    if (target instanceof Node && target !== document.body && target !== document.documentElement) {
      if (!this.containerEl.contains(target)) return true;
    }
    const active = document.activeElement;
    if (active?.instanceOf(Node) && active !== document.body && active !== document.documentElement) {
      if (!this.containerEl.contains(active)) return true;
    }
    return false;
  }

  private isViewActive(evt?: KeyboardEvent): boolean {
    if (this.isSubModalOpen || this.isInlineRenaming) return false;
    if (this.isModalOrOverlayOpen()) return false;
    if (this.isEventTargetOutsideBoard(evt?.target ?? null)) return false;
    return this.app.workspace.getActiveViewOfType(FolderBoardView) === this;
  }

  // [ID 6.5.24] Vertical · Horizontal · Flow 모드에서 동일 열의 바로 위·아래 카드/섹션 탐색
  // -> getBoundingClientRect() 화면 좌표를 사용해 세로·가로 스크롤 그리드 양쪽에서 동일 열 카드만 정확히 매칭함.
  private findVerticalNeighborCard(cardIdx: number, direction: "up" | "down"): number {
    if (this.plugin.settings.verticalEdgeBehavior !== "adaptive") return -1;

    // Flow 연속 다단 모드에서는 폴더들이 끊김 없이 순차적으로 이어지므로 바로 다음/이전 폴더로 자연스럽게 연결
    if (this.plugin.settings.gridCols === "flow") {
      const next = cardIdx + (direction === "down" ? 1 : -1);
      return next >= 0 && next < this.renderedCards.length ? next : -1;
    }

    const cardEls = Array.from(this.gridEl.querySelectorAll<HTMLElement>(".fb-card"));
    const curEl = cardEls.find((el) => Number(el.dataset.cardIndex) === cardIdx);
    if (!curEl) return -1;

    const curRect = curEl.getBoundingClientRect();
    const threshold = 8;
    const sameColTolerance = 28;

    let bestIdx = -1;
    let bestRowDist = Infinity;

    for (const el of cardEls) {
      const idx = Number(el.dataset.cardIndex);
      if (idx === cardIdx) continue;
      const r = el.getBoundingClientRect();
      const dy = r.top - curRect.top;
      if (direction === "down" && dy <= threshold) continue;
      if (direction === "up" && dy >= -threshold) continue;

      const colDist = Math.abs(r.left - curRect.left);
      if (colDist > sameColTolerance) continue;

      const rowDist = Math.abs(dy);
      if (rowDist < bestRowDist) {
        bestRowDist = rowDist;
        bestIdx = idx;
      }
    }

    return bestIdx;
  }

  // [ID 6.5.65] Vertical/Horizontal 다단 카드 모드 공간 좌표 기반 좌/우 인접 카드 탐색
  // -> Horizontal(column dense) 및 높이 가변 그리드에서도 인덱스 순서가 아닌 실제 시각적 좌/우 카드로 자연 이동함.
  private findCardHorizontalNeighbor(cardIdx: number, direction: "left" | "right"): number {
    const cardEls = Array.from(this.gridEl.querySelectorAll<HTMLElement>(".fb-card"));
    const curEl = cardEls.find((el) => Number(el.dataset.cardIndex) === cardIdx);
    if (!curEl) return -1;

    const curRect = curEl.getBoundingClientRect();
    const curCenterY = curRect.top + curRect.height / 2;
    const colThreshold = 28;

    let bestIdx = -1;
    let bestColDist = Infinity;
    let bestRowDist = Infinity;

    for (const el of cardEls) {
      const idx = Number(el.dataset.cardIndex);
      if (idx === cardIdx) continue;
      const r = el.getBoundingClientRect();
      const dx = r.left - curRect.left;
      if (direction === "right" && dx <= colThreshold) continue;
      if (direction === "left" && dx >= -colThreshold) continue;

      const colDist = Math.abs(dx);
      const rowDist = Math.abs(r.top + r.height / 2 - curCenterY);
      if (colDist < bestColDist - colThreshold || (Math.abs(colDist - bestColDist) <= colThreshold && rowDist < bestRowDist)) {
        bestColDist = colDist;
        bestRowDist = rowDist;
        bestIdx = idx;
      }
    }

    return bestIdx;
  }

  // [ID 6.5.40] 여러줄 모드(flow)에서 현재 포커스된 파일/헤더의 실제 화면 좌표(Y) 기준 옆 열 탐색
  // -> 같은 폴더 내에서도 상단 파일과 하단 파일 옆에 놓인 폴더가 다르므로, 카드 최상단이 아닌 현재 행 위치에서 수평 인접 항목·폴더를 찾음.
  private getActiveAnchorRect(): DOMRect | null {
    const el =
      this.gridEl.querySelector<HTMLElement>(".fb-row.is-focused") ||
      this.gridEl.querySelector<HTMLElement>(".fb-card-header.is-header-focused") ||
      this.gridEl.querySelector<HTMLElement>(`.fb-card[data-card-index="${this.focusedCardIndex}"]`);
    return el ? el.getBoundingClientRect() : null;
  }

  private findFlowHorizontalNavTarget(direction: "left" | "right"): { cardIdx: number; itemKey: string } | null {
    const anchor = this.getActiveAnchorRect();
    if (!anchor) return null;

    const curX = anchor.left;
    const curCenterY = anchor.top + anchor.height / 2;
    const colThreshold = 40;

    const nodes = Array.from(
      this.gridEl.querySelectorAll<HTMLElement>(".fb-row, .fb-card-header, .fb-empty-card")
    );
    const candidates: Array<{ cardIdx: number; itemKey: string; rect: DOMRect }> = [];
    for (const el of nodes) {
      const cardEl = el.closest<HTMLElement>(".fb-card");
      if (!cardEl) continue;
      const cardIdx = Number(cardEl.dataset.cardIndex);
      if (Number.isNaN(cardIdx)) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) continue;
      const itemKey = el.classList.contains("fb-row") ? el.dataset.itemKey || "" : CARD_HEADER_KEY;
      candidates.push({ cardIdx, itemKey, rect });
    }

    let best: { cardIdx: number; itemKey: string } | null = null;
    let bestColDist = Infinity;
    let bestRowDist = Infinity;

    for (const c of candidates) {
      const dx = c.rect.left - curX;
      if (direction === "right" && dx <= colThreshold) continue;
      if (direction === "left" && dx >= -colThreshold) continue;

      const colDist = Math.abs(dx);
      const rowDist = Math.abs(c.rect.top + c.rect.height / 2 - curCenterY);
      if (
        colDist < bestColDist - colThreshold ||
        (Math.abs(colDist - bestColDist) <= colThreshold && rowDist < bestRowDist)
      ) {
        bestColDist = colDist;
        bestRowDist = rowDist;
        best = { cardIdx: c.cardIdx, itemKey: c.itemKey };
      }
    }

    // [ID 6.5.100] Flow 모드 좌/우 끝 열 경계 정지 (무순환)
    // -> 맨 왼쪽/오른쪽 끝에서 반대편 끝으로 래핑되면 현재 위치를 잃고 혼란스러우므로 null을 반환해 제자리에서 멈춤.
    return best;
  }

  private findFlowHorizontalCarryTarget(
    direction: "left" | "right",
    anchorX: number,
    anchorY: number,
    excludeFolderPath: string | null
  ): { cardIdx: number; folderPath: string; rect: DOMRect } | null {
    const colThreshold = 40;
    const nodes = Array.from(
      this.gridEl.querySelectorAll<HTMLElement>(".fb-row, .fb-card-header, .fb-empty-card")
    );

    const candidates: Array<{ cardIdx: number; folderPath: string; rect: DOMRect }> = [];
    for (const el of nodes) {
      const cardEl = el.closest<HTMLElement>(".fb-card");
      if (!cardEl) continue;
      const cardIdx = Number(cardEl.dataset.cardIndex);
      const card = this.renderedCards[cardIdx];
      if (!card || card.isRecentCard) continue;
      const folderPath = normalizeFolderStr(card.folderPath);
      if (this.isInvalidDropDest(folderPath, this.carryPaths)) continue;
      if (excludeFolderPath !== null && folderPath === excludeFolderPath) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) continue;
      candidates.push({ cardIdx, folderPath, rect });
    }

    let best: { cardIdx: number; folderPath: string; rect: DOMRect } | null = null;
    let bestColDist = Infinity;
    let bestRowDist = Infinity;

    for (const c of candidates) {
      const dx = c.rect.left - anchorX;
      if (direction === "right" && dx <= colThreshold) continue;
      if (direction === "left" && dx >= -colThreshold) continue;

      const colDist = Math.abs(dx);
      const rowDist = Math.abs(c.rect.top + c.rect.height / 2 - anchorY);
      if (
        colDist < bestColDist - colThreshold ||
        (Math.abs(colDist - bestColDist) <= colThreshold && rowDist < bestRowDist)
      ) {
        bestColDist = colDist;
        bestRowDist = rowDist;
        best = c;
      }
    }

    if (best) return best;

    // 끝 열에서 반대편 끝 열의 가장 가까운 높이 폴더로 래핑
    let wrapBest: { cardIdx: number; folderPath: string; rect: DOMRect } | null = null;
    let extremeX = direction === "right" ? Infinity : -Infinity;
    let wrapRowDist = Infinity;

    for (const c of candidates) {
      const isMoreExtreme =
        direction === "right" ? c.rect.left < extremeX - colThreshold : c.rect.left > extremeX + colThreshold;
      const isSameExtreme = Math.abs(c.rect.left - extremeX) <= colThreshold;
      const rowDist = Math.abs(c.rect.top + c.rect.height / 2 - anchorY);
      if (isMoreExtreme || (isSameExtreme && rowDist < wrapRowDist)) {
        extremeX = c.rect.left;
        wrapRowDist = rowDist;
        wrapBest = c;
      }
    }

    return wrapBest;
  }

  private focusCardHeader(cardIdx: number): void {
    this.focusedCardIndex = cardIdx;
    this.focusedItemKey = CARD_HEADER_KEY;
    this.selectedPaths.clear();
    this.selectionAnchorIndex = null;
    this.syncFocusAndSelectionDOM();
    this.renderSelectionBar();
    this.scrollFocusedIntoView();
  }

  // [ID 6.5.27 / 6.5.86] Cmd/Ctrl + 방향키 빠른 점프 (viewScope와 handleKeydown 공용)
  private handleModArrowJump(
    key: "ArrowUp" | "ArrowDown" | "ArrowLeft" | "ArrowRight",
    shiftKey: boolean
  ): void {
    if (this.renderedCards.length === 0) return;

    if (key === "ArrowUp" || key === "ArrowDown") {
      const { card, itemIndex } = this.findFocusedCardAndIndex();
      if (!card || card.items.length === 0) return;
      const targetIdx = key === "ArrowUp" ? 0 : card.items.length - 1;

      if (shiftKey) {
        const anchor = this.selectionAnchorIndex ?? (itemIndex >= 0 ? itemIndex : 0);
        this.selectionAnchorIndex = anchor;
        this.ensureFlowWindowIncludes(this.focusedCardIndex, targetIdx);
        this.selectRangeInCard(this.focusedCardIndex, anchor, targetIdx);
      } else {
        this.focusCardItem(this.focusedCardIndex, targetIdx, {
          clearSelection: true,
          updatePreview: true
        });
      }
      return;
    }

    const nextIdx = key === "ArrowLeft" ? 0 : this.renderedCards.length - 1;
    const targetCard = this.renderedCards[nextIdx];
    const firstFileIdx = targetCard.items.findIndex((it) => it.type === "file");
    this.focusCardItem(nextIdx, firstFileIdx >= 0 ? firstFileIdx : 0, {
      clearSelection: true,
      updatePreview: true
    });
  }

  private handleKeyup(e: KeyboardEvent): void {
    if (this.carryPaths.length === 0) return;
    // [ID 6.5.25] Option(Alt) 키를 떼는 순간 들고 있던 파일/폴더를 대상 폴더로 확정 이동
    if (e.key === "Alt") {
      this.commitCarryMode();
    }
  }

  private handleKeydown(e: KeyboardEvent): void {
    if (this.handledKeyEvents.has(e)) return;
    // [ID 6.5.84] 옵시디언 전역 핫키가 이미 소비한 이벤트(e.defaultPrevented) 및 방금 보드 활성화 직후 동일 이벤트 관통 차단
    if (e.defaultPrevented || performance.now() < this.suppressKeydownUntil) return;
    // [ID 6.5.85] macOS의 Ctrl 조합(Ctrl+⌘+F 전체화면, Ctrl+⌘+Space 이모지 등) 및 Windows의 Win 키 조합은 100% 통과시킴
    if (hasForeignMod(e)) return;
    // [ID 6.5.81] 형광펜 팔레트가 열려 있는 동안 보드 방향키·단축키가 이중 실행되지 않도록 즉시 차단
    if (this.highlightPaletteEl) return;
    if (!this.isViewActive(e)) return;
    const meta = isPrimaryMod(e);
    const code = e.code;

    // [ID 6.5.31 / 6.5.97] Cmd/Ctrl + F: 보드 내에서는 검색창 포커스, 마크다운 편집기 본문 커서 시 노트 내 찾기에 양보
    if (meta && !e.shiftKey && !e.altKey && code === "KeyF") {
      if (this.isEditorContentFocused()) return;
      e.preventDefault();
      e.stopPropagation();
      this.focusSearchBox();
      return;
    }

    if (
      e.target instanceof HTMLElement &&
      (e.target.isContentEditable || e.target.closest('input, textarea, select, [contenteditable="true"], .cm-editor'))
    ) {
      if (e.target.closest("input, textarea, select") && !meta && !e.shiftKey && !e.altKey && e.key === "Escape") {
        e.target.blur();
        this.shellEl?.focus();
      }
      return;
    }

    if (!meta && !e.shiftKey && !e.altKey && e.key === "Escape") {
      if (this.carryPaths.length > 0) {
        e.preventDefault();
        this.cancelCarryMode();
        return;
      }
      if (this.clipboardPaths.length > 0) {
        e.preventDefault();
        this.clipboardMode = null;
        this.clipboardPaths = [];
        this.syncFocusAndSelectionDOM();
        this.renderCarryPill();
        this.renderSelectionBar();
        return;
      }
      if (this.selectedPaths.size > 0) {
        e.preventDefault();
        this.selectedPaths.clear();
        this.selectionAnchorIndex = null;
        this.syncFocusAndSelectionDOM();
        this.renderSelectionBar();
      } else if (this.quickLookOpen) {
        e.preventDefault();
        this.quickLookOpen = false;
        this.quickLookPath = null;
        void this.updateQuickLook();
        this.updateToolbarStates();
      }
      return;
    }

    // ? (Shift+/): 단축키 치트시트 모달 열기
    if (!meta && !e.altKey && (e.key === "?" || (e.shiftKey && code === "Slash"))) {
      e.preventDefault();
      e.stopPropagation();
      this.openShortcutHelpModal();
      return;
    }

    // / (슬래시): 한 손 검색창 포커스
    if (!meta && !e.shiftKey && !e.altKey && code === "Slash") {
      e.preventDefault();
      e.stopPropagation();
      this.focusSearchBox();
      return;
    }

    // Cmd/Ctrl + Z: 마지막 이동 되돌리기 (한글 IME 안전하게 e.code 사용)
    if (meta && !e.shiftKey && !e.altKey && code === "KeyZ") {
      if (this.undoStack.length > 0) {
        e.preventDefault();
        e.stopPropagation();
        void this.undoLastMove();
      }
      return;
    }

    // Cmd/Ctrl + A: 현재 포커스된 카드 내 모든 항목 전체 선택
    if (meta && !e.shiftKey && !e.altKey && code === "KeyA") {
      e.preventDefault();
      e.stopPropagation();
      this.selectAllInFocusedCard();
      return;
    }

    // [ID 6.5.26] Cmd/Ctrl + C / X / V: 복사 · 잘라내기 · 붙여넣기
    if (meta && !e.shiftKey && !e.altKey && code === "KeyC") {
      if (!this.hasSelectedText() && this.copySelectedOrFocused()) {
        e.preventDefault();
        e.stopPropagation();
      }
      return;
    }

    if (meta && !e.shiftKey && !e.altKey && code === "KeyX") {
      if (!this.hasSelectedText() && this.cutSelectedOrFocused()) {
        e.preventDefault();
        e.stopPropagation();
      }
      return;
    }

    if (meta && !e.shiftKey && !e.altKey && code === "KeyV") {
      if (this.clipboardPaths.length > 0 && this.clipboardMode) {
        e.preventDefault();
        e.stopPropagation();
        void this.pasteClipboardToFocusedFolder();
      }
      return;
    }

    // Cmd/Ctrl + Backspace 또는 Delete: 선택/포커스 항목 휴지통 삭제
    if (
      (meta && !e.shiftKey && !e.altKey && code === "Backspace") ||
      (!meta && !e.shiftKey && !e.altKey && code === "Delete")
    ) {
      e.preventDefault();
      e.stopPropagation();
      void this.deleteFocusedOrSelected();
      return;
    }

    // F2 또는 R: 포커스된 파일/폴더 이름 바꾸기
    if (
      (!meta && !e.shiftKey && !e.altKey && code === "F2") ||
      (!meta && !e.shiftKey && !e.altKey && code === "KeyR")
    ) {
      e.preventDefault();
      e.stopPropagation();
      this.renameFocusedItem();
      return;
    }

    // [ / ]: 현재 보드의 모든 하위 폴더 일괄 접기 / 일괄 펼치기
    if (!meta && !e.shiftKey && !e.altKey && (code === "BracketLeft" || code === "BracketRight")) {
      e.preventDefault();
      e.stopPropagation();
      void this.setAllSubfoldersExpanded(code === "BracketRight");
      return;
    }

    // N / Shift+N: 포커스 폴더에 새 노트 / 새 폴더 생성
    if (!meta && !e.altKey && code === "KeyN") {
      e.preventDefault();
      e.stopPropagation();
      if (e.shiftKey) this.promptCreateFolder();
      else this.promptCreateNote();
      return;
    }

    // [ID 6.5.81] = / ⌘+Shift+H: 형광펜 팔레트(= 연타 시 최근 색 토글), ⌘+B / *: 굵게(Bold) 토글
    if ((!meta && !e.shiftKey && !e.altKey && code === "Equal") || (meta && e.shiftKey && !e.altKey && code === "KeyH")) {
      if (this.highlightPaletteEl || this.getStyleTargetPaths().length > 0) {
        e.preventDefault();
        e.stopPropagation();
        this.triggerHighlightShortcut();
      }
      return;
    }

    if (
      (meta && !e.shiftKey && !e.altKey && code === "KeyB") ||
      (!meta && !e.altKey && (e.key === "*" || code === "NumpadMultiply"))
    ) {
      if (this.getStyleTargetPaths().length > 0) {
        e.preventDefault();
        e.stopPropagation();
        void this.toggleBoldForTargets();
      }
      return;
    }

    // [ID 6.5.96] P: 폴더 내 포커스/선택 항목(파일·하위폴더) 상단 고정 토글
    if (!meta && !e.shiftKey && !e.altKey && code === "KeyP") {
      if (this.getPinTargetPaths().length > 0) {
        e.preventDefault();
        e.stopPropagation();
        void this.togglePinForTargets();
      }
      return;
    }

    // [ID 6.5.111] L: Flow 모드 포커스 카드 높이 강제 고정(자물쇠) 토글
    if (!meta && !e.shiftKey && !e.altKey && code === "KeyL") {
      if (this.plugin.settings.gridCols === "flow" && this.renderedCards[this.focusedCardIndex]) {
        e.preventDefault();
        e.stopPropagation();
        void this.toggleFlowCardHeightLock(this.focusedCardIndex);
      }
      return;
    }

    // [ID 6.5.72] B: 북마크 드롭다운 메뉴 즉시 열기 (헤더 북마크 버튼 우선, 숨김 시 보드 우측 툴바 기준)
    if (!meta && !e.shiftKey && !e.altKey && code === "KeyB") {
      e.preventDefault();
      e.stopPropagation();
      const anchor =
        this.leaf.view.containerEl.querySelector<HTMLElement>(".fb-header-bookmark-btn") ??
        this.qlBtnEl ??
        this.shellEl;
      this.plugin.openBookmarksMenu(anchor, this.leaf);
      return;
    }

    if (this.renderedCards.length === 0) return;

    // 1~9: N번째 카드로 즉시 점프 / Option + 1~9: N번째 카드로 원클릭 이동(트리아지)
    if (!meta && !e.shiftKey && /^Digit[1-9]$/.test(code)) {
      const cardIdx = Number(code.slice(5)) - 1;
      if (cardIdx < this.renderedCards.length) {
        e.preventDefault();
        e.stopPropagation();
        if (e.altKey) this.triageToCardByIndex(cardIdx);
        else this.jumpToCardByIndex(cardIdx);
      }
      return;
    }

    // [ID 6.5.14] Option(Alt) + 방향키: 업계 표준 항목 들고 이동 → Option(Alt) 키를 떼면 드롭
    if (
      e.altKey &&
      !meta &&
      (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "ArrowUp" || e.key === "ArrowDown")
    ) {
      e.preventDefault();
      e.stopPropagation();
      const dirMap = {
        ArrowLeft: "left",
        ArrowRight: "right",
        ArrowUp: "up",
        ArrowDown: "down"
      } as const;
      this.beginOrStepCarry(dirMap[e.key]);
      return;
    }

    // [ID 6.5.80] PageUp/PageDown (Mac Fn+↑/↓) · U/D: 현재 카드 내 15개씩 빠른 점프 (Tab·방향키 흐름 보존)
    // -> 목표 항목이 이미 현재 화면에 보이면 스크롤하지 않고 커서만 이동하며, 화면 밖으로 나갈 때만 ensureFlowWindowIncludes로 최소 스크롤함.
    const isPageKey = e.key === "PageDown" || e.key === "PageUp";
    const isUDKey = !e.shiftKey && (code === "KeyD" || code === "KeyU");
    if (!meta && !e.altKey && (isPageKey || isUDKey)) {
      e.preventDefault();
      e.stopPropagation();
      const { card, itemIndex } = this.findFocusedCardAndIndex();
      if (!card || card.items.length === 0) return;

      const isDown = e.key === "PageDown" || code === "KeyD";
      const delta = isDown ? CARD_PAGE_JUMP_STEP : -CARD_PAGE_JUMP_STEP;
      const targetIdx =
        itemIndex === -1
          ? isDown
            ? Math.min(card.items.length - 1, CARD_PAGE_JUMP_STEP - 1)
            : 0
          : Math.max(0, Math.min(card.items.length - 1, itemIndex + delta));

      if (isPageKey && e.shiftKey) {
        const anchor = this.selectionAnchorIndex ?? (itemIndex >= 0 ? itemIndex : 0);
        this.selectionAnchorIndex = anchor;
        this.ensureFlowWindowIncludes(this.focusedCardIndex, targetIdx);
        this.selectRangeInCard(this.focusedCardIndex, anchor, targetIdx);
      } else {
        this.focusCardItem(this.focusedCardIndex, targetIdx, {
          clearSelection: true,
          updatePreview: true
        });
      }
      return;
    }

    // [ID 6.5.27] Cmd/Ctrl + 방향키: 업계 표준 빠른 점프 (↑/↓ 맨 위·맨 아래 항목, ←/→ 첫·끝 카드)
    if (meta && !e.altKey && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
      e.preventDefault();
      e.stopPropagation();
      this.handleModArrowJump(e.key, e.shiftKey);
      return;
    }

    if (meta && !e.altKey && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
      e.preventDefault();
      e.stopPropagation();
      this.handleModArrowJump(e.key, false);
      return;
    }

    // Shift + 위/아래 방향키: 범위 다중 선택 (미리보기는 변경하지 않음)
    if (e.shiftKey && !meta && !e.altKey && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      e.stopPropagation();
      const { card, itemIndex } = this.findFocusedCardAndIndex();
      if (!card || card.items.length === 0) return;

      const curIdx = itemIndex === -1 ? 0 : itemIndex;
      if (this.selectionAnchorIndex === null) {
        this.selectionAnchorIndex = curIdx;
      }
      const delta = e.key === "ArrowDown" ? 1 : -1;
      const nextIdx = Math.max(0, Math.min(curIdx + delta, card.items.length - 1));
      this.selectRangeInCard(this.focusedCardIndex, this.selectionAnchorIndex, nextIdx);
      return;
    }

    // Shift + 좌/우: 폴더 카드 헤더 포커스 또는 직속 카드 포커스 상태에서 카드 순서 좌우 이동
    const curFocusedCard = this.renderedCards[this.focusedCardIndex];
    if (
      e.shiftKey &&
      !meta &&
      !e.altKey &&
      (this.focusedItemKey === CARD_HEADER_KEY || Boolean(curFocusedCard?.isRootCard)) &&
      (e.key === "ArrowLeft" || e.key === "ArrowRight")
    ) {
      e.preventDefault();
      e.stopPropagation();
      void this.shiftFolderCardOrder(e.key === "ArrowRight" ? 1 : -1);
      return;
    }

    // [ID 6.5.76] 좌/우 방향키: Flow는 인접 열 공간 탐색 유지, Vertical·Horizontal은 카드 순서(1→2→3…) 순차 이동
    // -> Vertical/Horizontal 그리드에서 행·열 배치에 막히지 않고 아래줄·오른쪽 끝 카드까지 좌우 키만으로 자연스럽게 순회함.
    if (!meta && !e.altKey && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
      e.preventDefault();
      e.stopPropagation();
      const dir = e.key === "ArrowRight" ? "right" : "left";
      if (this.plugin.settings.gridCols === "flow") {
        const spatial = this.findFlowHorizontalNavTarget(dir);
        if (spatial) {
          const targetCard = this.renderedCards[spatial.cardIdx];
          if (targetCard) {
            if (spatial.itemKey === CARD_HEADER_KEY) {
              if (!targetCard.isRootCard) {
                this.focusCardHeader(spatial.cardIdx);
              } else {
                this.focusCardItem(spatial.cardIdx, 0, { clearSelection: true, updatePreview: true });
              }
              return;
            }
            const itemIdx = targetCard.items.findIndex((it) => it.key === spatial.itemKey);
            this.focusCardItem(spatial.cardIdx, itemIdx >= 0 ? itemIdx : 0, {
              clearSelection: true,
              updatePreview: true
            });
            return;
          }
        }
        // [ID 6.5.100] Flow 모드 좌/우 경계 정지 -> 더 이상 인접 열/카드가 없으면 순환하지 않고 딱 멈춤
        const spatialCardIdx = this.findCardHorizontalNeighbor(this.focusedCardIndex, dir);
        if (spatialCardIdx >= 0) {
          this.jumpToCardByIndex(spatialCardIdx);
        }
        return;
      }

      if (this.renderedCards.length > 0) {
        const delta = dir === "right" ? 1 : -1;
        const nextIdx = (this.focusedCardIndex + delta + this.renderedCards.length) % this.renderedCards.length;
        this.jumpToCardByIndex(nextIdx);
      }
      return;
    }

    // [ID 6.5.18] 위/아래 이동 (모드 적응형: 위·아래 연결 카드가 있으면 이동, 최상단·최하단 끝에서는 순환하지 않고 안정적으로 멈춤)
    if (!meta && !e.altKey && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      e.stopPropagation();
      const { card, itemIndex } = this.findFocusedCardAndIndex();
      if (!card) return;

      const hasHeaderStop = !card.isRootCard || this.plugin.settings.gridCols !== "flow" || this.focusedCardIndex > 0;
      const onHeader = this.focusedItemKey === CARD_HEADER_KEY;
      const count = card.items.length;
      const shouldLoopAtEdge = this.plugin.settings.verticalEdgeBehavior === "loop";

      if (count === 0) {
        const neighborIdx = this.findVerticalNeighborCard(
          this.focusedCardIndex,
          e.key === "ArrowUp" ? "up" : "down"
        );
        if (neighborIdx >= 0) {
          const neighbor = this.renderedCards[neighborIdx];
          if (e.key === "ArrowUp") {
            if (neighbor.items.length > 0) {
              this.focusCardItem(neighborIdx, neighbor.items.length - 1);
            } else if (!neighbor.isRootCard) {
              this.focusCardHeader(neighborIdx);
            }
          } else {
            if (!neighbor.isRootCard) {
              this.focusCardHeader(neighborIdx);
            } else {
              this.focusCardItem(neighborIdx, 0);
            }
          }
          return;
        }
        if (e.key === "ArrowUp" && this.focusedCardIndex === 0) {
          this.focusSearchBox();
          return;
        }
        if (hasHeaderStop) this.focusCardHeader(this.focusedCardIndex);
        return;
      }

      if (e.key === "ArrowUp") {
        // [ID 6.5.71] 맨 첫 번째 카드 최상단(직속 첫 항목 또는 첫 카드 헤더)에서 ↑ 입력 시 검색창으로 자연 연결
        if (onHeader || (!hasHeaderStop && itemIndex <= 0)) {
          const aboveIdx = this.findVerticalNeighborCard(this.focusedCardIndex, "up");
          if (aboveIdx >= 0) {
            const aboveCard = this.renderedCards[aboveIdx];
            if (aboveCard.items.length > 0) {
              this.focusCardItem(aboveIdx, aboveCard.items.length - 1, {
                clearSelection: true,
                updatePreview: true
              });
            } else if (!aboveCard.isRootCard) {
              this.focusCardHeader(aboveIdx);
            }
          } else if (this.focusedCardIndex === 0) {
            this.focusSearchBox();
          } else if (shouldLoopAtEdge) {
            this.focusCardItem(this.focusedCardIndex, count - 1, {
              clearSelection: true,
              updatePreview: true
            });
          }
        } else if (itemIndex <= 0) {
          if (this.focusedCardIndex === 0 && card.isRootCard) {
            this.focusSearchBox();
          } else {
            // 첫 번째 항목에서 ↑ -> 카드 폴더 헤더 포커스 (Enter로 진입 가능)
            this.focusCardHeader(this.focusedCardIndex);
          }
        } else {
          this.focusCardItem(this.focusedCardIndex, itemIndex - 1, {
            clearSelection: true,
            updatePreview: true
          });
        }
      } else {
        // ArrowDown
        if (onHeader || itemIndex === -1) {
          this.focusCardItem(this.focusedCardIndex, 0, {
            clearSelection: true,
            updatePreview: true
          });
        } else if (itemIndex >= count - 1) {
          // 아래쪽 연결 카드가 있으면 그 카드 헤더로 이동, 최하단 끝에서는 loop 설정이 아닐 경우 제자리에 멈춤
          const belowIdx = this.findVerticalNeighborCard(this.focusedCardIndex, "down");
          if (belowIdx >= 0) {
            const belowCard = this.renderedCards[belowIdx];
            if (!belowCard.isRootCard) {
              this.focusCardHeader(belowIdx);
            } else {
              this.focusCardItem(belowIdx, 0, {
                clearSelection: true,
                updatePreview: true
              });
            }
          } else if (shouldLoopAtEdge) {
            if (hasHeaderStop) {
              this.focusCardHeader(this.focusedCardIndex);
            } else {
              this.focusCardItem(this.focusedCardIndex, 0, {
                clearSelection: true,
                updatePreview: true
              });
            }
          }
        } else {
          this.focusCardItem(this.focusedCardIndex, itemIndex + 1, {
            clearSelection: true,
            updatePreview: true
          });
        }
      }
      return;
    }

    // [ID 6.5.77] Tab / Shift+Tab: 모든 레이아웃 모드에서 다음·이전 카드로 순차 이동 (우측 편집기 진입은 Space 2회로 일원화)
    if (!meta && !e.altKey && e.key === "Tab") {
      e.preventDefault();
      e.stopPropagation();
      if (this.renderedCards.length > 0) {
        const delta = e.shiftKey ? -1 : 1;
        const nextIdx = (this.focusedCardIndex + delta + this.renderedCards.length) % this.renderedCards.length;
        this.jumpToCardByIndex(nextIdx);
      }
      return;
    }

    // [ID 6.5.63 / 6.5.85 / 6.5.94] 순수 Space: 파일 빠른 편집 열기·닫기 토글 (macOS Quick Look 감각) / 폴더 접기·펼치기
    // -> ⌘+Space·Ctrl+⌘+Space(이모지)·Option/Shift+Space 가로채기 방지.
    if (!meta && !e.shiftKey && !e.altKey && e.code === "Space") {
      e.preventDefault();
      e.stopPropagation();
      const { card, item } = this.findFocusedCardAndIndex();
      if (
        this.plugin.settings.gridCols === "flow" &&
        this.focusedItemKey === CARD_HEADER_KEY &&
        card &&
        !card.isRootCard
      ) {
        this.toggleFlowSectionInPlace(this.focusedCardIndex, this.getCardOrderKey(card));
        return;
      }
      if (item?.type === "folder") {
        this.toggleInlineSubfolderInPlace(this.focusedCardIndex, item.path);
      } else if (item?.type === "file") {
        const file = getFileByPath(this.app, item.path);
        if (!this.quickLookOpen || !this.isQuickEditLeafAlive()) {
          this.quickLookOpen = true;
          void this.updateQuickLook(file);
        } else if (this.quickLookPath !== item.path) {
          void this.updateQuickLook(file);
        } else {
          this.closeQuickEditLeaf(true);
        }
        this.updateToolbarStates();
      }
      return;
    }

    // [ID 6.5.94] Enter / Shift+Enter -> 빠른 편집이 열려 있을 때 순수 Enter는 우측 편집기 커서 진입, 닫혀 있을 땐 전체 화면 열기
    if (e.key === "Enter") {
      if (e.altKey || (meta && e.shiftKey)) return;
      e.preventDefault();
      e.stopPropagation();
      const { card, item } = this.findFocusedCardAndIndex();
      if (this.focusedItemKey === CARD_HEADER_KEY && card && !card.isRootCard && !card.isRecentCard) {
        this.navigateToFolder(card.folderPath);
        return;
      }
      if (e.shiftKey && card && !card.isRootCard && !card.isRecentCard) {
        this.navigateToFolder(card.folderPath);
        return;
      }
      if (item?.type === "folder") {
        this.enterInlineSubfolderLevel(item.path);
      } else if (item?.type === "file") {
        const file = getFileByPath(this.app, item.path);
        if (!meta && this.quickLookOpen && this.isQuickEditLeafAlive()) {
          if (this.quickLookPath !== item.path && file) {
            void this.updateQuickLook(file, false).then(() => this.focusQuickEditLeaf());
          } else {
            this.focusQuickEditLeaf();
          }
        } else if (file) {
          void this.openFile(file, meta);
        }
      } else if (card && !card.isRootCard && !card.isRecentCard) {
        this.navigateToFolder(card.folderPath);
      }
      return;
    }

    // Backspace: 순수 Backspace일 때만 상위 폴더로 복귀 (Option/Shift+Backspace 등 보조키 조합 통과)
    if (!meta && !e.shiftKey && !e.altKey && e.key === "Backspace" && this.currentFolderPath) {
      e.preventDefault();
      e.stopPropagation();
      this.goUp();
    }
  }
}
