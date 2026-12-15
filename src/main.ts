// [ID 6.6] Folder Board 옵시디언 플러그인 엔트리포인트
// -> ItemView 등록, 리본/커맨드, 설정 탭, 영속 펼침·접힘 상태 및 사용자 지정 폴더 순서를 관리함.
import {
  Command,
  ItemView,
  Menu,
  Plugin,
  TAbstractFile,
  TFile,
  TFolder,
  WorkspaceLeaf,
  WorkspaceSidedock,
  getIcon,
  setIcon
} from "obsidian";
import { FolderBoardView, VIEW_TYPE_FOLDER_BOARD } from "./board-view";
import {
  PlainTextFileView,
  UnsupportedPreviewView,
  VIEW_TYPE_PLAIN_TEXT,
  VIEW_TYPE_UNSUPPORTED_PREVIEW
} from "./file-preview-views";
import { i18n, isKoreanLocale, setLanguageMode } from "./i18n";
import { FolderBoardSettingTab } from "./settings";
import {
  DEFAULT_SETTINGS,
  HIGHLIGHT_COLORS,
  RECENT_CARD_ORDER_KEY,
  ROOT_CARD_ORDER_KEY,
  areFlowWindowSizeConfigsEqual,
  normalizeFlowWindowSizeSpec,
  type FlowWindowSizeConfig,
  type FlowWindowSizeSpec,
  type FolderBoardSettings,
  type HighlightColor,
  type LanguageMode,
  type LayoutColumns,
  type SortMode
} from "./types";

// [ID 6.6.26] 경로 영속성 디바운스 및 14일 유예 Mark-and-Sweep GC 상수
// -> 대량 삭제·이동 시 디스크 쓰기를 1회로 병합하고, 오프라인 탐색기 삭제 찌꺼기는 동기화·브랜치 전환 오삭제 없이 14일 유예 후 정리함.
const VIRTUAL_CARD_KEYS = new Set<string>(["", ROOT_CARD_ORDER_KEY, RECENT_CARD_ORDER_KEY]);
const VAULT_SAVE_DEBOUNCE_MS = 200;
const ORPHAN_PRUNE_STARTUP_DELAY_MS = 4000;
const ORPHAN_PRUNE_CHECK_INTERVAL_MS = 24 * 60 * 60 * 1000;
const ORPHAN_PRUNE_GRACE_MS = 14 * 24 * 60 * 60 * 1000;
const ORPHAN_PRUNE_LOCAL_STORAGE_KEY = "folder-board:last-prune-at";

export default class FolderBoardPlugin extends Plugin {
  settings: FolderBoardSettings = { ...DEFAULT_SETTINGS };
  private expandedSet = new Set<string>();
  private collapsedFlowSet = new Set<string>();
  private boldSet = new Set<string>();
  private pinnedOrderMap = new Map<string, number>();
  private openBoardCmd: Command | null = null;
  private openBoardHereCmd: Command | null = null;
  private closeReturnBoardCmd: Command | null = null;
  // [ID 6.6.13] Folder Board 활성 시 좌측 사이드바 자동 접힘/복원 상태 추적
  // -> 보드가 직접 접었을 때만(leftSidebarCollapsedByBoard) 다른 탭 전환 시 복원해 수동 접힘 상태를 존중함.
  private leftSidebarCollapsedByBoard = false;
  private lastBoardVisible = false;
  private sidebarSyncRaf: number | null = null;
  private startupTimer: number | null = null;
  private debouncedSaveTimer: number | null = null;
  private orphanPruneTimer: number | null = null;

  async onload(): Promise<void> {
    await this.loadSettings();

    this.registerView(VIEW_TYPE_FOLDER_BOARD, (leaf) => new FolderBoardView(leaf, this));
    // [ID 6.8] 미등록 텍스트 파일 내장 편집 뷰 및 빠른 편집 미지원 파일 안전 안내 뷰 등록 (registerExtensions 미사용 -> 타 플러그인 무충돌)
    this.registerView(VIEW_TYPE_PLAIN_TEXT, (leaf) => new PlainTextFileView(leaf));
    this.registerView(VIEW_TYPE_UNSUPPORTED_PREVIEW, (leaf) => new UnsupportedPreviewView(leaf));

    this.addRibbonIcon("layout-grid", "Open folder board", () => {
      void this.activateBoardView();
    });

    this.openBoardCmd = this.addCommand({
      id: "open",
      name: this.buildOpenCommandLabel(false),
      callback: () => {
        void this.activateBoardView();
      }
    });

    this.openBoardHereCmd = this.addCommand({
      id: "open-here",
      name: this.buildOpenCommandLabel(true),
      callback: () => {
        const active = this.app.workspace.getActiveFile();
        const folderPath = active?.parent && !active.parent.isRoot() ? active.parent.path : "";
        void this.activateBoardView(folderPath);
      }
    });

    // [ID 6.6.23] 현재 비고정 탭(또는 Space Quick Edit 분할창)을 닫고 Folder Board로 복귀하는 커맨드
    // -> 강제 기본 단축키를 넣지 않아 충돌을 막고, 사용자가 옵시디언 설정 → 단축키에서 원하는 키(예: Ctrl+Shift+Enter)를 자유 지정함.
    this.closeReturnBoardCmd = this.addCommand({
      id: "close-tab-and-return",
      name: i18n.closeAndReturnCommandLabel(),
      callback: () => {
        void this.closeTabAndReturnToBoard();
      }
    });

    this.addSettingTab(new FolderBoardSettingTab(this.app, this));

    // [ID 6.6.11] 좌측 기본 파일 탐색기 상단 툴바 + 일반 노트 헤더(← → 옆) 복귀 버튼 주입
    // [ID 6.6.18] 옵시디언 실제 시작(!layoutReady) 시점에만 시작 페이지 자동 실행 (설정창에서 플러그인 껐다 켤 때는 미실행)
    const isAppStartup = !this.app.workspace.layoutReady;
    this.app.workspace.onLayoutReady(() => {
      this.injectFileExplorerLaunchButtons();
      this.syncLeafReturnButtons();
      this.scheduleLeftSidebarSync();
      if (isAppStartup) {
        this.scheduleStartupPage();
      }
      this.scheduleOrphanPrune();
    });
    this.registerEvent(
      this.app.workspace.on("layout-change", () => {
        this.injectFileExplorerLaunchButtons();
        this.syncLeafReturnButtons();
        this.scheduleLeftSidebarSync();
      })
    );
    this.registerEvent(
      this.app.workspace.on("active-leaf-change", () => {
        this.syncLeafReturnButtons();
        this.scheduleLeftSidebarSync();
      })
    );
    this.registerEvent(
      this.app.workspace.on("file-open", () => {
        this.syncLeafReturnButtons();
      })
    );
    // [ID 6.6.26] 파일·폴더 이름 변경·이동·삭제·재생성 전역 추적 (보드 탭 개폐와 무관 + 디바운스 저장)
    // -> 스타일·핀뿐 아니라 폴더 펼침·접힘·크기·순서와 하위 경로까지 일괄 갱신·정리하고, 유예 중 재등장 경로는 즉시 복구함.
    this.registerEvent(
      this.app.vault.on("rename", (file, oldPath) => {
        this.handleVaultRename(file, oldPath);
      })
    );
    this.registerEvent(
      this.app.vault.on("delete", (file) => {
        this.handleVaultDelete(file);
      })
    );
    this.registerEvent(
      this.app.vault.on("create", (file) => {
        this.handleVaultCreate(file);
      })
    );
  }

  // [ID 6.6.18] 옵시디언 시작 시 지정 화면 자동 열기 (기존 탭 유지, 타 플러그인 로딩 지연 방어)
  // -> onLayoutReady 직후 짧은 지연(160ms)을 두어 캘린더 메모 등 타 플러그인 명령어가 모두 등록된 뒤 안전하게 실행함.
  private scheduleStartupPage(): void {
    if (this.settings.startupPageMode === "none") return;
    if (this.startupTimer !== null) {
      window.clearTimeout(this.startupTimer);
    }
    this.startupTimer = window.setTimeout(() => {
      this.startupTimer = null;
      void this.applyStartupPage();
    }, 160);
  }

  private async applyStartupPage(): Promise<void> {
    const mode = this.settings.startupPageMode;
    if (mode === "none") return;

    if (mode === "folder-board") {
      await this.activateBoardView();
      return;
    }

    if (mode === "note") {
      const targetPath = (this.settings.startupNotePath || "").trim();
      if (!targetPath) return;
      const abstractFile = this.app.vault.getAbstractFileByPath(targetPath);
      if (!(abstractFile instanceof TFile)) return;

      let existingLeaf: WorkspaceLeaf | null = null;
      this.app.workspace.iterateAllLeaves((leaf) => {
        if (existingLeaf) return;
        if (leaf.getRoot() !== this.app.workspace.rootSplit) return;
        const leafFile = (leaf.view as { file?: TFile | null } | undefined)?.file;
        if (leafFile?.path === abstractFile.path) {
          existingLeaf = leaf;
        }
      });

      if (existingLeaf) {
        this.app.workspace.setActiveLeaf(existingLeaf, { focus: true });
      } else {
        const newLeaf = this.app.workspace.getLeaf("tab");
        await newLeaf.openFile(abstractFile, { active: true });
      }
      return;
    }

    if (mode === "command") {
      const cmdId = (this.settings.startupCommandId || "").trim();
      if (!cmdId) return;
      try {
        const cmds = (
          this.app as unknown as {
            commands?: { executeCommandById?: (id: string) => boolean };
          }
        ).commands;
        cmds?.executeCommandById?.(cmdId);
      } catch {
        // 대상 플러그인이 꺼져 있거나 삭제된 경우 조용히 무시
      }
    }
  }

  // [ID 6.6.13] Folder Board 가시성 기준 좌측 사이드바 스마트 자동 접힘·복원
  // -> 1) 수동 접힘 존중(직접 접어둔 사이드바는 나갔다 와도 안 펼침),
  // -> 2) Space 우측 분할 편집기 편집 중에는 보드가 여전히 화면에 보이므로 사이드바가 튀어나오지 않음,
  // -> 3) 보드 화면에서 사용자가 직접 사이드바를 펼치면 재접힘하지 않음.
  private getDesktopLeftSplit(): WorkspaceSidedock | null {
    const split = this.app.workspace.leftSplit;
    return split instanceof WorkspaceSidedock ? split : null;
  }

  private isAnyFolderBoardVisible(): boolean {
    const leaves = this.app.workspace.getLeavesOfType(VIEW_TYPE_FOLDER_BOARD);
    for (const leaf of leaves) {
      if (leaf.getRoot() !== this.app.workspace.rootSplit) continue;
      const el = leaf.view?.containerEl;
      if (el && el.isConnected && el.offsetParent !== null) {
        return true;
      }
    }
    return false;
  }

  private scheduleLeftSidebarSync(): void {
    if (this.sidebarSyncRaf !== null) {
      window.cancelAnimationFrame(this.sidebarSyncRaf);
    }
    this.sidebarSyncRaf = window.requestAnimationFrame(() => {
      this.sidebarSyncRaf = null;
      this.syncLeftSidebarAutoCollapse();
    });
  }

  private syncLeftSidebarAutoCollapse(): void {
    const leftSplit = this.getDesktopLeftSplit();
    const nowVisible = this.isAnyFolderBoardVisible();
    const wasVisible = this.lastBoardVisible;
    this.lastBoardVisible = nowVisible;

    if (!leftSplit) return;

    if (!this.settings.autoCollapseLeftSidebar) {
      if (this.leftSidebarCollapsedByBoard) {
        leftSplit.expand();
        this.leftSidebarCollapsedByBoard = false;
      }
      return;
    }

    if (nowVisible && !wasVisible) {
      // 보드 화면에 새로 진입: 좌측 패널이 열려 있었을 때만 접고 플래그 기록
      if (!leftSplit.collapsed) {
        leftSplit.collapse();
        this.leftSidebarCollapsedByBoard = true;
      } else {
        this.leftSidebarCollapsedByBoard = false;
      }
    } else if (!nowVisible && wasVisible) {
      // 보드 화면에서 완전히 벗어남: 보드가 접었던 경우에만 원래대로 펼침
      if (this.leftSidebarCollapsedByBoard) {
        leftSplit.expand();
        this.leftSidebarCollapsedByBoard = false;
      }
    } else if (nowVisible && !leftSplit.collapsed) {
      // 보드 화면에서 사용자가 직접 좌측 패널을 열었으면 자동 복원 대상 해제 (강제 재접힘 안 함)
      this.leftSidebarCollapsedByBoard = false;
    }
  }

  async setAutoCollapseLeftSidebar(enabled: boolean): Promise<void> {
    this.settings.autoCollapseLeftSidebar = enabled;
    await this.saveSettings();

    const leftSplit = this.getDesktopLeftSplit();
    if (leftSplit) {
      if (enabled && this.isAnyFolderBoardVisible()) {
        if (!leftSplit.collapsed) {
          leftSplit.collapse();
          this.leftSidebarCollapsedByBoard = true;
        }
      } else if (!enabled && this.leftSidebarCollapsedByBoard) {
        leftSplit.expand();
        this.leftSidebarCollapsedByBoard = false;
      }
    }

    for (const leaf of this.app.workspace.getLeavesOfType(VIEW_TYPE_FOLDER_BOARD)) {
      if (leaf.view instanceof FolderBoardView) {
        leaf.view.syncSidebarCollapseButtonState();
      }
    }
  }

  // [ID 6.6.25] Flow 모드 하위 폴더 세로 가이드선 표시 토글 -> 툴바 버튼과 설정 탭 양방향 동기화
  async setShowFlowSubfolderGuides(enabled: boolean): Promise<void> {
    this.settings.showFlowSubfolderGuides = enabled;
    await this.saveSettings();
    for (const leaf of this.app.workspace.getLeavesOfType(VIEW_TYPE_FOLDER_BOARD)) {
      if (leaf.view instanceof FolderBoardView) {
        leaf.view.syncFlowSubfolderGuidesState();
      }
    }
  }

  // [ID 6.6.27] Flow 모드 카드 상시 테두리·배경 토글 -> 열린 모든 보드 탭에 즉시 동기화
  async setShowFlowCardBorders(enabled: boolean): Promise<void> {
    this.settings.showFlowCardBorders = enabled;
    await this.saveSettings();
    for (const leaf of this.app.workspace.getLeavesOfType(VIEW_TYPE_FOLDER_BOARD)) {
      if (leaf.view instanceof FolderBoardView) {
        leaf.view.syncFlowCardBordersState();
      }
    }
  }

  // [ID 6.6.28] Flow 열 분할 스냅 모드 토글 -> 열린 모든 보드 탭의 레이아웃·리사이저를 즉시 재동기화
  async setFlowSplitMode(enabled: boolean): Promise<void> {
    this.settings.flowSplitMode = enabled;
    await this.saveSettings();
    for (const leaf of this.app.workspace.getLeavesOfType(VIEW_TYPE_FOLDER_BOARD)) {
      if (leaf.view instanceof FolderBoardView) {
        leaf.view.syncFlowSplitModeState(true);
      }
    }
  }

  // [ID 6.6.11] 옵시디언 기본 탐색기 헤더 버튼 주입 및 언로드 정리
  // -> .nav-buttons-container 맨 뒤에 네이티브 클래스로 1개만 추가해 테마·타 플러그인 버튼과 자연스럽게 어우러짐.
  private injectFileExplorerLaunchButtons(): void {
    const leaves = this.app.workspace.getLeavesOfType("file-explorer");
    for (const leaf of leaves) {
      const buttonsEl = leaf.view.containerEl.querySelector<HTMLElement>(".nav-header .nav-buttons-container");
      if (!buttonsEl || buttonsEl.querySelector(".fb-explorer-launch-btn")) continue;

      const btn = buttonsEl.createDiv({
        cls: "clickable-icon nav-action-button fb-explorer-launch-btn",
        attr: { "aria-label": i18n.explorerLaunchAria() }
      });
      setIcon(btn, "layout-grid");
      btn.addEventListener("click", (e: MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.metaKey || e.ctrlKey) {
          const active = this.app.workspace.getActiveFile();
          const folderPath = active?.parent && !active.parent.isRoot() ? active.parent.path : "";
          void this.activateBoardView(folderPath);
        } else {
          void this.activateBoardView();
        }
      });
    }
  }

  private removeFileExplorerLaunchButtons(): void {
    document.querySelectorAll(".fb-explorer-launch-btn").forEach((el) => el.remove());
  }

  // [ID 6.6.17] 일반 노트 상단 헤더 좌측(← → 옆) 복귀 버튼 + [ID 6.6.19] 모든 탭 우측(.view-actions) 볼트·북마크·설정 버튼
  // + [ID 6.6.22] Space Quick Edit 분할창 전용 전체 화면 확장(⤢) 버튼 동기화
  syncLeafReturnButtons(): void {
    const showReturn = this.settings.showReturnButtonInNoteHeader;
    const showUtility = this.settings.showHeaderUtilityButtons;

    if (!showReturn) {
      this.removeLeafReturnButtons();
    }
    if (!showUtility) {
      this.removeLeafHeaderUtilityButtons();
    }

    const quickEditOwnerMap = new Map<WorkspaceLeaf, FolderBoardView>();
    for (const boardLeaf of this.app.workspace.getLeavesOfType(VIEW_TYPE_FOLDER_BOARD)) {
      if (boardLeaf.view instanceof FolderBoardView) {
        const qe = boardLeaf.view.getQuickEditLeaf();
        if (qe) quickEditOwnerMap.set(qe, boardLeaf.view);
      }
    }

    this.app.workspace.iterateAllLeaves((leaf) => {
      const containerEl = leaf.view?.containerEl;
      if (!containerEl) return;

      const isRootTab = leaf.getRoot() === this.app.workspace.rootSplit;
      const isBoard = leaf.view.getViewType() === VIEW_TYPE_FOLDER_BOARD;
      const quickEditOwner = quickEditOwnerMap.get(leaf) ?? null;
      const isQuickEdit = quickEditOwner !== null;

      // 0) Space Quick Edit 전용 전체 화면 확장(⤢) 버튼 (호버 시 단축키 툴팁 표시 · 미지원 안내 뷰는 제외)
      if (!isQuickEdit || leaf.view.getViewType() === VIEW_TYPE_UNSUPPORTED_PREVIEW) {
        containerEl.querySelectorAll(".fb-quick-expand-btn").forEach((el) => el.remove());
      } else {
        const actionsEl = containerEl.querySelector<HTMLElement>(".view-header .view-actions");
        if (actionsEl) {
          const existingExpand = actionsEl.querySelector<HTMLElement>(".fb-quick-expand-btn");
          if (existingExpand) {
            existingExpand.setAttr("aria-label", i18n.quickEditExpandAria());
          } else {
            const expandBtn = createEl("button", {
              cls: "clickable-icon view-action fb-quick-expand-btn",
              attr: {
                "aria-label": i18n.quickEditExpandAria(),
                "data-tooltip-position": "bottom"
              }
            });
            setIcon(expandBtn, "maximize-2");
            expandBtn.addEventListener("click", (e: MouseEvent) => {
              e.preventDefault();
              e.stopPropagation();
              void quickEditOwner.promoteQuickEditToFullView();
            });
            actionsEl.insertBefore(expandBtn, actionsEl.firstChild);
          }
        }
      }

      // 1) 좌측 복귀 버튼 (일반 루트 탭 전용: 사이드바·보드 탭·Quick Edit 제외)
      if (showReturn) {
        if (!isRootTab || isBoard || isQuickEdit) {
          containerEl.querySelectorAll(".fb-leaf-return-btn").forEach((el) => el.remove());
        } else {
          const navHost =
            containerEl.querySelector<HTMLElement>(".view-header .view-header-nav-buttons") ||
            containerEl.querySelector<HTMLElement>(".view-header .view-header-left");
          if (navHost) {
            const existing = navHost.querySelector<HTMLElement>(".fb-leaf-return-btn");
            if (existing) {
              existing.setAttr("aria-label", i18n.noteHeaderReturnAria());
            } else {
              const btn = navHost.createEl("button", {
                cls: "clickable-icon view-action fb-leaf-return-btn",
                attr: {
                  "aria-label": i18n.noteHeaderReturnAria(),
                  "data-tooltip-position": "bottom"
                }
              });
              setIcon(btn, "layout-grid");
              btn.addEventListener("click", (e: MouseEvent) => {
                e.preventDefault();
                e.stopPropagation();
                let targetFolder: string | undefined;
                if (e.metaKey || e.ctrlKey) {
                  const leafFile =
                    (leaf.view as { file?: { parent?: { isRoot?: () => boolean; path?: string } | null } | null }).file ??
                    this.app.workspace.getActiveFile();
                  const parent = leafFile?.parent;
                  targetFolder = parent && !parent.isRoot?.() && parent.path ? parent.path : "";
                }
                if (e.altKey) {
                  void this.activateBoardView(targetFolder);
                } else {
                  void this.closeTabAndReturnToBoard(leaf, targetFolder);
                }
              });
            }
          }
        }
      }

      // 2) 우측 전역 유틸리티 버튼: 볼트 전환 · 북마크 · 설정 (보드 포함 모든 루트 탭, 사이드바·Quick Edit 제외)
      if (showUtility) {
        if (!isRootTab || isQuickEdit) {
          containerEl
            .querySelectorAll(".fb-header-utility-btn, .fb-header-utility-sep")
            .forEach((el) => el.remove());
        } else {
          const actionsEl = containerEl.querySelector<HTMLElement>(".view-header .view-actions");
          if (actionsEl) {
            const existingVault = actionsEl.querySelector<HTMLElement>(".fb-header-vault-btn");
            const existingBookmark = actionsEl.querySelector<HTMLElement>(".fb-header-bookmark-btn");
            const existingSettings = actionsEl.querySelector<HTMLElement>(".fb-header-settings-btn");

            if (existingVault && existingBookmark && existingSettings) {
              existingVault.setAttr("aria-label", i18n.vaultSwitcherAria());
              existingBookmark.setAttr("aria-label", isBoard ? i18n.bookmarksAria() : i18n.headerBookmarksAria());
              existingSettings.setAttr("aria-label", i18n.settingsAria());
            } else {
              actionsEl
                .querySelectorAll(".fb-header-utility-btn, .fb-header-utility-sep")
                .forEach((el) => el.remove());

              const insertAnchor = actionsEl.firstChild;

              const vaultBtn = createEl("button", {
                cls: "clickable-icon view-action fb-header-utility-btn fb-header-vault-btn",
                attr: { "aria-label": i18n.vaultSwitcherAria() }
              });
              setIcon(vaultBtn, this.pickAvailableIcon(["vault", "hard-drive", "layers", "database"], "database"));
              vaultBtn.addEventListener("click", (e: MouseEvent) => {
                e.preventDefault();
                e.stopPropagation();
                this.openVaultSwitcher();
              });

              const bookmarkBtn = createEl("button", {
                cls: "clickable-icon view-action fb-header-utility-btn fb-header-bookmark-btn",
                attr: { "aria-label": isBoard ? i18n.bookmarksAria() : i18n.headerBookmarksAria() }
              });
              setIcon(bookmarkBtn, "bookmark");
              bookmarkBtn.addEventListener("click", (e: MouseEvent) => {
                e.preventDefault();
                e.stopPropagation();
                this.openBookmarksMenu(bookmarkBtn, leaf);
              });

              const settingsBtn = createEl("button", {
                cls: "clickable-icon view-action fb-header-utility-btn fb-header-settings-btn",
                attr: { "aria-label": i18n.settingsAria() }
              });
              setIcon(settingsBtn, "settings");
              settingsBtn.addEventListener("click", (e: MouseEvent) => {
                e.preventDefault();
                e.stopPropagation();
                this.openObsidianSettings(e.metaKey || e.ctrlKey);
              });
              settingsBtn.addEventListener("contextmenu", (e: MouseEvent) => {
                e.preventDefault();
                e.stopPropagation();
                this.openObsidianSettings(true);
              });

              const sepEl = createSpan({
                cls: "fb-header-utility-sep",
                attr: { "aria-hidden": "true" }
              });

              actionsEl.insertBefore(vaultBtn, insertAnchor);
              actionsEl.insertBefore(bookmarkBtn, insertAnchor);
              actionsEl.insertBefore(settingsBtn, insertAnchor);
              actionsEl.insertBefore(sepEl, insertAnchor);
            }
          }
        }
      }
    });
  }

  private removeLeafReturnButtons(): void {
    document.querySelectorAll(".fb-leaf-return-btn").forEach((el) => el.remove());
  }

  private removeLeafHeaderUtilityButtons(): void {
    document.querySelectorAll(".fb-header-utility-btn, .fb-header-utility-sep").forEach((el) => el.remove());
  }

  private removeQuickEditExpandButtons(): void {
    document.querySelectorAll(".fb-quick-expand-btn").forEach((el) => el.remove());
  }

  private pickAvailableIcon(candidates: string[], fallback: string): string {
    for (const id of candidates) {
      if (getIcon(id)) return id;
    }
    return fallback;
  }

  // [ID 6.6.19] 공용 볼트 전환기 · 옵시디언 설정 · 코어 북마크 드롭다운 실행기
  // -> 보드 내부(브레드크럼·B 단축키)와 모든 탭 상단 헤더 유틸리티 버튼이 단일 구현을 공유함.
  executeObsidianCommand(commandId: string): boolean {
    const cmds = (
      this.app as unknown as {
        commands?: { executeCommandById?: (id: string) => boolean };
      }
    ).commands;
    return Boolean(cmds?.executeCommandById?.(commandId));
  }

  openVaultSwitcher(): void {
    this.executeObsidianCommand("app:open-vault");
  }

  openObsidianSettings(openPluginTab = false): void {
    const settingApi = (
      this.app as unknown as {
        setting?: { open?: () => void; openTabById?: (id: string) => void };
      }
    ).setting;
    if (settingApi?.open) {
      settingApi.open();
      if (openPluginTab && settingApi.openTabById) {
        settingApi.openTabById(this.manifest.id);
      }
      return;
    }
    this.executeObsidianCommand("app:open-settings");
  }

  openBookmarksMenu(anchorEl: HTMLElement, sourceLeaf?: WorkspaceLeaf): void {
    interface ObsidianBookmarkItem {
      type?: string;
      title?: string;
      path?: string;
      subpath?: string;
      query?: string;
      url?: string;
      items?: ObsidianBookmarkItem[];
    }
    interface BookmarksPluginLike {
      enabled?: boolean;
      instance?: {
        items?: ObsidianBookmarkItem[];
        openBookmark?: (item: ObsidianBookmarkItem, newLeaf?: boolean) => void;
      };
    }

    const bookmarksPlugin = (
      this.app as unknown as {
        internalPlugins?: { plugins?: { bookmarks?: BookmarksPluginLike } };
      }
    ).internalPlugins?.plugins?.bookmarks;

    const menu = new Menu();
    const enabled = Boolean(bookmarksPlugin?.enabled);
    const instance = bookmarksPlugin?.instance;
    const rawItems = enabled && Array.isArray(instance?.items) ? instance.items : [];
    const boardView = sourceLeaf?.view instanceof FolderBoardView ? sourceLeaf.view : null;

    let addedCount = 0;

    const appendItems = (items: ObsidianBookmarkItem[], depth: number) => {
      const indent = depth > 0 ? "　".repeat(Math.min(depth, 3)) : "";
      for (const bm of items) {
        if (bm.type === "group") {
          const groupTitle = bm.title || "Group";
          menu.addItem((mi) =>
            mi
              .setTitle(`${indent}▸ ${groupTitle}`)
              .setIcon("bookmark")
              .setDisabled(true)
          );
          if (Array.isArray(bm.items) && bm.items.length > 0) {
            appendItems(bm.items, depth + 1);
          }
          continue;
        }

        if (bm.type === "folder" && bm.path) {
          const folderPath = bm.path.replace(/^\/+|\/+$/g, "");
          const fallbackName = folderPath.split("/").pop() || this.app.vault.getName();
          const label = bm.title || fallbackName;
          addedCount++;
          menu.addItem((mi) =>
            mi
              .setTitle(`${indent}${label}`)
              .setIcon("folder")
              .onClick(() => {
                if (boardView) {
                  boardView.setFolderPath(folderPath);
                } else {
                  void this.activateBoardView(folderPath);
                }
              })
          );
          continue;
        }

        if (bm.type === "file" && bm.path) {
          const filePath = bm.path;
          const af = this.app.vault.getAbstractFileByPath(filePath);
          const file = af instanceof TFile ? af : null;
          const fallbackName = file
            ? file.extension === "md"
              ? file.basename
              : file.name
            : filePath.split("/").pop() || filePath;
          const label = bm.title || (bm.subpath ? `${fallbackName}${bm.subpath}` : fallbackName);
          addedCount++;
          menu.addItem((mi) =>
            mi
              .setTitle(`${indent}${label}`)
              .setIcon("file-text")
              .onClick(() => {
                if (boardView) {
                  if (bm.subpath && instance?.openBookmark) {
                    instance.openBookmark(bm, false);
                  } else if (file) {
                    void boardView.openBookmarkedFile(file);
                  } else if (instance?.openBookmark) {
                    instance.openBookmark(bm, false);
                  }
                } else if (instance?.openBookmark) {
                  instance.openBookmark(bm, false);
                } else if (file) {
                  void this.app.workspace.getLeaf(false).openFile(file, { active: true });
                }
              })
          );
          continue;
        }

        if (bm.type === "search" || bm.type === "graph" || bm.type === "url") {
          const label = bm.title || bm.query || bm.url || bm.type;
          const icon = bm.type === "search" ? "search" : bm.type === "graph" ? "git-fork" : "globe";
          addedCount++;
          menu.addItem((mi) =>
            mi
              .setTitle(`${indent}${label}`)
              .setIcon(icon)
              .onClick(() => {
                instance?.openBookmark?.(bm, false);
              })
          );
        }
      }
    };

    if (!enabled) {
      menu.addItem((mi) => mi.setTitle(i18n.bookmarksDisabled()).setDisabled(true));
    } else if (rawItems.length === 0) {
      menu.addItem((mi) => mi.setTitle(i18n.bookmarksEmpty()).setDisabled(true));
    } else {
      appendItems(rawItems, 0);
      if (addedCount === 0) {
        menu.addItem((mi) => mi.setTitle(i18n.bookmarksEmpty()).setDisabled(true));
      }
    }

    if (enabled) {
      menu.addSeparator();
      menu.addItem((mi) =>
        mi
          .setTitle(i18n.openBookmarksPane())
          .setIcon("bookmark")
          .onClick(() => {
            this.executeObsidianCommand("bookmarks:open");
          })
      );
    }

    const rect = anchorEl.getBoundingClientRect();
    menu.showAtPosition({ x: Math.round(rect.left), y: Math.round(rect.bottom + 4) });
  }

  // [ID 6.6.9] 커맨드 팔레트(Cmd+P) 사용자 지정 문구 및 언어 즉시 반영 (핫키 ID 보존)
  // -> 한국어 환경에서는 기본 한글 별칭("폴더 보드 열기")을 자동 부가하고, 영문 환경에서는 깔끔한 영문 라벨을 표시함.
  private buildOpenCommandLabel(inCurrentFolder: boolean): string {
    const rawAlias = (this.settings.openCommandAlias || "").trim();
    const effectiveAlias = rawAlias
      ? !isKoreanLocale() && rawAlias === "폴더 보드 열기"
        ? ""
        : rawAlias
      : i18n.defaultCommandAlias();

    if (!inCurrentFolder) {
      return effectiveAlias ? `Open 2D Folder Board · ${effectiveAlias}` : "Open 2D Folder Board";
    }
    return effectiveAlias
      ? `Open 2D Folder Board in current folder · ${effectiveAlias} (${i18n.currentFolderSuffix()})`
      : "Open 2D Folder Board in current folder";
  }

  syncCommandNames(): void {
    const prefix = `${this.manifest.name}: `;
    if (this.openBoardCmd) {
      this.openBoardCmd.name = `${prefix}${this.buildOpenCommandLabel(false)}`;
    }
    if (this.openBoardHereCmd) {
      this.openBoardHereCmd.name = `${prefix}${this.buildOpenCommandLabel(true)}`;
    }
    if (this.closeReturnBoardCmd) {
      this.closeReturnBoardCmd.name = `${prefix}${i18n.closeAndReturnCommandLabel()}`;
    }
  }

  // [ID 6.6.16] 언어 설정 변경 시 재시작 없이 명령어·탐색기 버튼·열린 보드 뷰 일괄 갱신
  async setLanguageModeSetting(mode: LanguageMode): Promise<void> {
    this.settings.languageMode = mode;
    setLanguageMode(mode);
    await this.saveSettings();
    this.syncCommandNames();
    document.querySelectorAll<HTMLElement>(".fb-explorer-launch-btn").forEach((el) => {
      el.setAttr("aria-label", i18n.explorerLaunchAria());
    });
    this.syncLeafReturnButtons();
    for (const leaf of this.app.workspace.getLeavesOfType(VIEW_TYPE_FOLDER_BOARD)) {
      if (leaf.view instanceof FolderBoardView) {
        leaf.view.syncLocaleLabels();
        leaf.view.refresh();
      }
    }
  }

  onunload(): void {
    if (this.startupTimer !== null) {
      window.clearTimeout(this.startupTimer);
      this.startupTimer = null;
    }
    if (this.orphanPruneTimer !== null) {
      window.clearTimeout(this.orphanPruneTimer);
      this.orphanPruneTimer = null;
    }
    if (this.debouncedSaveTimer !== null) {
      window.clearTimeout(this.debouncedSaveTimer);
      this.debouncedSaveTimer = null;
      void this.saveSettings();
    }
    if (this.sidebarSyncRaf !== null) {
      window.cancelAnimationFrame(this.sidebarSyncRaf);
      this.sidebarSyncRaf = null;
    }
    if (this.leftSidebarCollapsedByBoard) {
      this.getDesktopLeftSplit()?.expand();
      this.leftSidebarCollapsedByBoard = false;
    }
    this.removeFileExplorerLaunchButtons();
    this.removeLeafReturnButtons();
    this.removeLeafHeaderUtilityButtons();
    this.removeQuickEditExpandButtons();
  }

  async activateBoardView(folderPath?: string): Promise<WorkspaceLeaf> {
    const existing = this.app.workspace.getLeavesOfType(VIEW_TYPE_FOLDER_BOARD);
    let leaf: WorkspaceLeaf;

    if (existing.length > 0) {
      leaf = existing[0];
    } else {
      leaf = this.app.workspace.getLeaf("tab");
      await leaf.setViewState({
        type: VIEW_TYPE_FOLDER_BOARD,
        active: true,
        state: { folderPath: folderPath ?? "" }
      });
      if (this.settings.autoPinTab) {
        leaf.setPinned(true);
      }
    }

    // [ID 6.6.12] 메인 탭 전환 시 revealLeaf()의 갈색 강조 깜박임 방지
    // -> 사이드바 서랍에 도킹된 경우에만 revealLeaf()를 호출하고, 메인 탭은 setActiveLeaf()로 즉시 깔끔하게 전환함.
    if (leaf.getRoot() !== this.app.workspace.rootSplit) {
      await this.app.workspace.revealLeaf(leaf);
    }
    if (leaf.view instanceof FolderBoardView) {
      leaf.view.suppressKeydownBriefly();
    }
    this.app.workspace.setActiveLeaf(leaf, { focus: true });

    if (folderPath !== undefined && leaf.view instanceof FolderBoardView) {
      leaf.view.setFolderPath(folderPath);
    }

    return leaf;
  }

  // [ID 6.6.23] 현재 비고정 탭(또는 Space Quick Edit 분할창)을 안전하게 닫고 Folder Board로 복귀
  // -> 1) Space Quick Edit 분할창이면 분할창만 닫고 보드로 포커스 복귀,
  // -> 2) 일반 비고정(unpinned) 루트 탭이면 보드를 먼저 활성화한 뒤 원본 탭을 닫아 빈 화면 방지,
  // -> 3) 핀 고정(Pinned) 탭·사이드바·보드 탭 자체는 절대 닫지 않고 보드로만 전환함.
  private isLeafPinned(leaf: WorkspaceLeaf): boolean {
    const pinnedProp = (leaf as unknown as { pinned?: boolean }).pinned;
    if (typeof pinnedProp === "boolean") return pinnedProp;
    return Boolean(leaf.getViewState().pinned);
  }

  async closeTabAndReturnToBoard(
    sourceLeaf?: WorkspaceLeaf | null,
    folderPath?: string
  ): Promise<void> {
    const activeLeaf =
      sourceLeaf ??
      this.app.workspace.getActiveViewOfType(ItemView)?.leaf ??
      this.app.workspace.getMostRecentLeaf(this.app.workspace.rootSplit);

    // 1) Space Quick Edit 분할창(또는 Quick Edit이 열린 보드 탭)에서 호출 시: 분할창만 닫고 보드 포커스 복귀
    for (const boardLeaf of this.app.workspace.getLeavesOfType(VIEW_TYPE_FOLDER_BOARD)) {
      if (boardLeaf.view instanceof FolderBoardView) {
        const qe = boardLeaf.view.getQuickEditLeaf();
        if (qe && (activeLeaf === qe || activeLeaf === boardLeaf)) {
          boardLeaf.view.closeQuickEditFromOutside();
          if (folderPath !== undefined) {
            boardLeaf.view.setFolderPath(folderPath);
          }
          return;
        }
      }
    }

    // 2) 일반 루트 탭: Folder Board를 먼저 열거나 활성화한 뒤, 비고정(unpinned) 원본 탭만 안전하게 닫음
    const shouldCloseSource =
      Boolean(activeLeaf) &&
      activeLeaf !== null &&
      activeLeaf.getRoot() === this.app.workspace.rootSplit &&
      activeLeaf.view.getViewType() !== VIEW_TYPE_FOLDER_BOARD &&
      !this.isLeafPinned(activeLeaf);

    const boardLeaf = await this.activateBoardView(folderPath);

    if (shouldCloseSource && activeLeaf && activeLeaf !== boardLeaf) {
      activeLeaf.detach();
      this.app.workspace.setActiveLeaf(boardLeaf, { focus: true });
      if (boardLeaf.view instanceof FolderBoardView) {
        boardLeaf.view.focusBoardShell();
      }
    }
  }

  refreshOpenViews(): void {
    for (const leaf of this.app.workspace.getLeavesOfType(VIEW_TYPE_FOLDER_BOARD)) {
      if (leaf.view instanceof FolderBoardView) {
        leaf.view.refresh();
      }
    }
  }

  syncOpenBoardPinState(pinned: boolean): void {
    for (const leaf of this.app.workspace.getLeavesOfType(VIEW_TYPE_FOLDER_BOARD)) {
      leaf.setPinned(pinned);
      if (leaf.view instanceof FolderBoardView) {
        leaf.view.syncPinButtonState();
      }
    }
  }

  syncOpenBoardStartupState(): void {
    for (const leaf of this.app.workspace.getLeavesOfType(VIEW_TYPE_FOLDER_BOARD)) {
      if (leaf.view instanceof FolderBoardView) {
        leaf.view.syncStartupButtonState();
      }
    }
  }

  async loadSettings(): Promise<void> {
    const saved = (await this.loadData()) as (Omit<Partial<FolderBoardSettings>, "gridCols"> & { gridCols?: unknown }) | null;
    this.settings = Object.assign<FolderBoardSettings, FolderBoardSettings, typeof saved>(
      {} as FolderBoardSettings,
      DEFAULT_SETTINGS,
      saved
    );

    // [ID 6.6.14] 구버전 레이아웃 설정(2/3/4/auto/scroll) → Flow/Vertical/Horizontal 자동 마이그레이션
    const rawLayout: unknown = saved?.gridCols;
    if (rawLayout === 2 || rawLayout === 3 || rawLayout === 4) {
      this.settings.gridCols = "vertical";
      if (typeof saved?.verticalCols !== "number") {
        this.settings.verticalCols = rawLayout;
      }
    } else if (rawLayout === "auto") {
      this.settings.gridCols = "vertical";
    } else if (rawLayout === "scroll") {
      this.settings.gridCols = "horizontal";
    } else if (
      this.settings.gridCols !== "flow" &&
      this.settings.gridCols !== "vertical" &&
      this.settings.gridCols !== "horizontal"
    ) {
      this.settings.gridCols = DEFAULT_SETTINGS.gridCols;
    }

    if (typeof this.settings.verticalCols !== "number" || !Number.isFinite(this.settings.verticalCols)) {
      this.settings.verticalCols = DEFAULT_SETTINGS.verticalCols;
    } else {
      this.settings.verticalCols = Math.max(1, Math.min(6, Math.round(this.settings.verticalCols)));
    }
    if (typeof this.settings.horizontalCols !== "number" || !Number.isFinite(this.settings.horizontalCols)) {
      this.settings.horizontalCols = DEFAULT_SETTINGS.horizontalCols;
    } else {
      this.settings.horizontalCols = Math.max(1, Math.min(6, Math.round(this.settings.horizontalCols)));
    }
    // [ID 6.6.15] 모드별 독립 카드 높이(cardRowUnitsByMode) 및 독립 폴더 순서(folderOrderByMode) 초기화·마이그레이션
    const savedUnitsByMode = saved?.cardRowUnitsByMode;
    this.settings.cardRowUnitsByMode = {
      vertical:
        savedUnitsByMode?.vertical && typeof savedUnitsByMode.vertical === "object"
          ? { ...savedUnitsByMode.vertical }
          : {},
      horizontal:
        savedUnitsByMode?.horizontal && typeof savedUnitsByMode.horizontal === "object"
          ? { ...savedUnitsByMode.horizontal }
          : {}
    };
    if (saved?.cardRowUnits && typeof saved.cardRowUnits === "object") {
      for (const [k, v] of Object.entries(saved.cardRowUnits)) {
        if (typeof v === "number" && Number.isFinite(v) && !(k in this.settings.cardRowUnitsByMode.vertical)) {
          this.settings.cardRowUnitsByMode.vertical[k] = v;
        }
      }
      delete this.settings.cardRowUnits;
    }
    if (Array.isArray(this.settings.tallGridCards) && this.settings.tallGridCards.length > 0) {
      for (const k of this.settings.tallGridCards) {
        if (!(k in this.settings.cardRowUnitsByMode.vertical)) {
          this.settings.cardRowUnitsByMode.vertical[k] = 12;
        }
      }
      delete this.settings.tallGridCards;
    }

    const savedOrderByMode = saved?.folderOrderByMode;
    this.settings.folderOrderByMode = {
      flow:
        savedOrderByMode?.flow && typeof savedOrderByMode.flow === "object"
          ? { ...savedOrderByMode.flow }
          : {},
      vertical:
        savedOrderByMode?.vertical && typeof savedOrderByMode.vertical === "object"
          ? { ...savedOrderByMode.vertical }
          : {},
      horizontal:
        savedOrderByMode?.horizontal && typeof savedOrderByMode.horizontal === "object"
          ? { ...savedOrderByMode.horizontal }
          : {}
    };
    // 구버전 공용 folderOrder → 각 모드 초기값으로 1회 복제 후 이후부터 완전 독립 저장
    if (saved?.folderOrder && typeof saved.folderOrder === "object") {
      const legacyEntries = Object.entries(saved.folderOrder);
      if (legacyEntries.length > 0) {
        for (const mode of ["flow", "vertical", "horizontal"] as const) {
          if (Object.keys(this.settings.folderOrderByMode[mode]).length === 0) {
            for (const [parentKey, list] of legacyEntries) {
              if (Array.isArray(list)) {
                this.settings.folderOrderByMode[mode][parentKey] = [...list];
              }
            }
          }
        }
      }
      delete this.settings.folderOrder;
    }
    if (typeof this.settings.flowColumnWidth !== "number" || !Number.isFinite(this.settings.flowColumnWidth)) {
      this.settings.flowColumnWidth = DEFAULT_SETTINGS.flowColumnWidth;
    }
    if (typeof this.settings.flowSplitMode !== "boolean") {
      this.settings.flowSplitMode = DEFAULT_SETTINGS.flowSplitMode;
    }
    // [ID 6.6.28] 초광폭 모니터 6분할 초과 지원 -> 상한을 6으로 자르지 않고 최소 1 이상의 정수로 보존함
    if (typeof this.settings.flowCols !== "number" || !Number.isFinite(this.settings.flowCols)) {
      this.settings.flowCols = DEFAULT_SETTINGS.flowCols;
    } else {
      this.settings.flowCols = Math.max(1, Math.round(this.settings.flowCols));
    }
    if (
      typeof this.settings.quickLookSplitRatio !== "number" ||
      !Number.isFinite(this.settings.quickLookSplitRatio)
    ) {
      this.settings.quickLookSplitRatio = DEFAULT_SETTINGS.quickLookSplitRatio;
    }
    if (!this.settings.flowWindowSizes || typeof this.settings.flowWindowSizes !== "object") {
      this.settings.flowWindowSizes = {};
    }
    if (!this.settings.folderSortModes || typeof this.settings.folderSortModes !== "object") {
      this.settings.folderSortModes = {};
    } else {
      const cleanSortModes: Record<string, SortMode> = {};
      for (const [k, v] of Object.entries(this.settings.folderSortModes)) {
        if (v === "name" || v === "mtime") {
          cleanSortModes[k] = v;
        }
      }
      this.settings.folderSortModes = cleanSortModes;
    }
    // 구버전 expandedFlowWindows 설정을 소/중/대 규격("lg")으로 자동 마이그레이션
    if (Array.isArray(this.settings.expandedFlowWindows) && this.settings.expandedFlowWindows.length > 0) {
      for (const k of this.settings.expandedFlowWindows) {
        if (!(k in this.settings.flowWindowSizes)) {
          this.settings.flowWindowSizes[k] = "lg";
        }
      }
      delete this.settings.expandedFlowWindows;
    }
    if (
      this.settings.languageMode !== "auto" &&
      this.settings.languageMode !== "en" &&
      this.settings.languageMode !== "ko"
    ) {
      this.settings.languageMode = DEFAULT_SETTINGS.languageMode;
    }
    setLanguageMode(this.settings.languageMode);

    if (typeof this.settings.openCommandAlias !== "string") {
      this.settings.openCommandAlias = DEFAULT_SETTINGS.openCommandAlias;
    }
    if (typeof this.settings.autoPinTab !== "boolean") {
      this.settings.autoPinTab = DEFAULT_SETTINGS.autoPinTab;
    }
    if (typeof this.settings.autoCollapseLeftSidebar !== "boolean") {
      this.settings.autoCollapseLeftSidebar = DEFAULT_SETTINGS.autoCollapseLeftSidebar;
    }
    if (typeof this.settings.showReturnButtonInNoteHeader !== "boolean") {
      this.settings.showReturnButtonInNoteHeader = DEFAULT_SETTINGS.showReturnButtonInNoteHeader;
    }
    if (typeof this.settings.showHeaderUtilityButtons !== "boolean") {
      this.settings.showHeaderUtilityButtons = DEFAULT_SETTINGS.showHeaderUtilityButtons;
    }
    if (
      this.settings.startupPageMode !== "none" &&
      this.settings.startupPageMode !== "folder-board" &&
      this.settings.startupPageMode !== "note" &&
      this.settings.startupPageMode !== "command"
    ) {
      this.settings.startupPageMode = DEFAULT_SETTINGS.startupPageMode;
    }
    if (typeof this.settings.startupNotePath !== "string") {
      this.settings.startupNotePath = DEFAULT_SETTINGS.startupNotePath;
    }
    if (typeof this.settings.startupCommandId !== "string") {
      this.settings.startupCommandId = DEFAULT_SETTINGS.startupCommandId;
    }
    if (typeof this.settings.showRecentFilesCard !== "boolean") {
      this.settings.showRecentFilesCard = DEFAULT_SETTINGS.showRecentFilesCard;
    }
    if (typeof this.settings.showFlowSubfolderGuides !== "boolean") {
      this.settings.showFlowSubfolderGuides = DEFAULT_SETTINGS.showFlowSubfolderGuides;
    }
    if (typeof this.settings.showFlowCardBorders !== "boolean") {
      this.settings.showFlowCardBorders = DEFAULT_SETTINGS.showFlowCardBorders;
    }
    if (
      typeof this.settings.recentFilesCount !== "number" ||
      !Number.isFinite(this.settings.recentFilesCount) ||
      this.settings.recentFilesCount < 1
    ) {
      this.settings.recentFilesCount = DEFAULT_SETTINGS.recentFilesCount;
    } else {
      this.settings.recentFilesCount = Math.max(1, Math.min(50, Math.round(this.settings.recentFilesCount)));
    }
    const validHighlightSet = new Set<string>(HIGHLIGHT_COLORS);
    const sanitizedHighlights: Record<string, HighlightColor> = {};
    if (this.settings.itemHighlights && typeof this.settings.itemHighlights === "object") {
      for (const [k, v] of Object.entries(this.settings.itemHighlights)) {
        if (typeof k === "string" && k && typeof v === "string" && validHighlightSet.has(v)) {
          sanitizedHighlights[k] = v;
        }
      }
    }
    this.settings.itemHighlights = sanitizedHighlights;
    if (!validHighlightSet.has(this.settings.lastHighlightColor)) {
      this.settings.lastHighlightColor = DEFAULT_SETTINGS.lastHighlightColor;
    }
    const rawBold = Array.isArray(this.settings.boldItems)
      ? this.settings.boldItems.filter((p): p is string => typeof p === "string" && p.length > 0)
      : [];
    const seenPinned = new Set<string>();
    const sanitizedPinned: string[] = [];
    if (Array.isArray(this.settings.pinnedItems)) {
      for (const raw of this.settings.pinnedItems) {
        if (typeof raw !== "string") continue;
        const clean = raw.replace(/^\/+|\/+$/g, "");
        if (clean && !seenPinned.has(clean)) {
          seenPinned.add(clean);
          sanitizedPinned.push(clean);
        }
      }
    }
    this.settings.pinnedItems = sanitizedPinned;
    const sanitizedMissing: Record<string, number> = {};
    if (this.settings.missingPaths && typeof this.settings.missingPaths === "object") {
      for (const [k, v] of Object.entries(this.settings.missingPaths)) {
        const clean = this.normalizeStoredPath(k);
        if (clean && !VIRTUAL_CARD_KEYS.has(clean) && typeof v === "number" && Number.isFinite(v) && v > 0) {
          sanitizedMissing[clean] = v;
        }
      }
    }
    if (Object.keys(sanitizedMissing).length > 0) {
      this.settings.missingPaths = sanitizedMissing;
    } else {
      delete this.settings.missingPaths;
    }
    this.expandedSet = new Set(this.settings.expandedFolders || []);
    this.collapsedFlowSet = new Set(this.settings.collapsedFlowSections || []);
    this.boldSet = new Set(rawBold);
    this.rebuildPinnedIndex();
  }

  async saveSettings(): Promise<void> {
    if (this.debouncedSaveTimer !== null) {
      window.clearTimeout(this.debouncedSaveTimer);
      this.debouncedSaveTimer = null;
    }
    this.settings.expandedFolders = [...this.expandedSet];
    this.settings.collapsedFlowSections = [...this.collapsedFlowSet];
    this.settings.boldItems = [...this.boldSet];
    if (this.settings.missingPaths && Object.keys(this.settings.missingPaths).length === 0) {
      delete this.settings.missingPaths;
    }
    await this.saveData(this.settings);
  }

  // [ID 6.6.26] 볼트 대량 삭제·이동 시 연속 saveData() 호출을 1회 디스크 쓰기로 병합
  private scheduleDebouncedSave(): void {
    if (this.debouncedSaveTimer !== null) {
      window.clearTimeout(this.debouncedSaveTimer);
    }
    this.debouncedSaveTimer = window.setTimeout(() => {
      this.debouncedSaveTimer = null;
      void this.saveSettings();
    }, VAULT_SAVE_DEBOUNCE_MS);
  }

  // [ID 6.6.20] 파일·폴더 이름 텍스트 형광펜 색상 및 굵게(Bold) 영속 관리 + 경로 변경/삭제 자동 추적
  getItemHighlight(path: string): HighlightColor | null {
    const clean = path.replace(/^\/+|\/+$/g, "");
    return this.settings.itemHighlights[clean] ?? null;
  }

  isItemBold(path: string): boolean {
    const clean = path.replace(/^\/+|\/+$/g, "");
    return this.boldSet.has(clean);
  }

  async setItemsHighlight(paths: string[], color: HighlightColor | null): Promise<void> {
    let changed = false;
    for (const raw of paths) {
      const clean = raw.replace(/^\/+|\/+$/g, "");
      if (!clean) continue;
      if (color === null) {
        if (clean in this.settings.itemHighlights) {
          delete this.settings.itemHighlights[clean];
          changed = true;
        }
      } else if (this.settings.itemHighlights[clean] !== color) {
        this.settings.itemHighlights[clean] = color;
        changed = true;
      }
    }
    if (color !== null && this.settings.lastHighlightColor !== color) {
      this.settings.lastHighlightColor = color;
      changed = true;
    }
    if (changed) {
      await this.saveSettings();
    }
  }

  async toggleItemsBold(paths: string[]): Promise<boolean> {
    const cleaned = [...new Set(paths.map((p) => p.replace(/^\/+|\/+$/g, "")).filter(Boolean))];
    if (cleaned.length === 0) return false;
    const allBold = cleaned.every((p) => this.boldSet.has(p));
    const nextBold = !allBold;
    for (const p of cleaned) {
      if (nextBold) this.boldSet.add(p);
      else this.boldSet.delete(p);
    }
    await this.saveSettings();
    return nextBold;
  }

  // [ID 6.6.21] Cmd+Z 실행 취소용 다중 항목 형광펜·굵게 상태 일괄 복원
  async restoreItemStyles(
    items: Array<{ path: string; highlight: HighlightColor | null; bold: boolean }>
  ): Promise<void> {
    let changed = false;
    for (const item of items) {
      const clean = item.path.replace(/^\/+|\/+$/g, "");
      if (!clean) continue;
      if (item.highlight === null) {
        if (clean in this.settings.itemHighlights) {
          delete this.settings.itemHighlights[clean];
          changed = true;
        }
      } else if (this.settings.itemHighlights[clean] !== item.highlight) {
        this.settings.itemHighlights[clean] = item.highlight;
        changed = true;
      }
      const hadBold = this.boldSet.has(clean);
      if (item.bold && !hadBold) {
        this.boldSet.add(clean);
        changed = true;
      } else if (!item.bold && hadBold) {
        this.boldSet.delete(clean);
        changed = true;
      }
    }
    if (changed) {
      await this.saveSettings();
    }
  }

  // [ID 6.6.26] 통합 경로 정규화·접두사 매칭 및 실시간 rename/delete/create 추적 + 14일 유예 Mark-and-Sweep GC
  // -> 메모리 상태는 동기적으로 즉시 갱신해 UI 리렌더 일관성을 보장하고, 디스크 저장만 디바운스로 묶음.
  private normalizeStoredPath(raw: string): string {
    return raw.replace(/^\/+|\/+$/g, "");
  }

  private getParentFolderPath(cleanPath: string): string {
    const slashIdx = cleanPath.lastIndexOf("/");
    return slashIdx >= 0 ? cleanPath.slice(0, slashIdx) : "";
  }

  private remapPathPrefix(path: string, cleanOld: string, cleanNew: string): string | null {
    if (path === cleanOld) return cleanNew;
    const prefix = `${cleanOld}/`;
    if (path.startsWith(prefix)) return `${cleanNew}/${path.slice(prefix.length)}`;
    return null;
  }

  private matchesPathOrDescendant(path: string, cleanTarget: string): boolean {
    return path === cleanTarget || path.startsWith(`${cleanTarget}/`);
  }

  private handleVaultRename(file: TAbstractFile, oldPath: string): void {
    const cleanOld = this.normalizeStoredPath(oldPath);
    const cleanNew = this.normalizeStoredPath(file.path);
    if (!cleanOld || !cleanNew || cleanOld === cleanNew) return;

    let changed = false;

    // 1) 시작 노트 경로 추적 (파일 직접 변경 및 상위 폴더 이동·이름 변경 모두 포함)
    if (this.settings.startupNotePath) {
      const remappedStartup = this.remapPathPrefix(
        this.normalizeStoredPath(this.settings.startupNotePath),
        cleanOld,
        cleanNew
      );
      if (remappedStartup !== null) {
        this.settings.startupNotePath = remappedStartup;
        changed = true;
        this.syncOpenBoardStartupState();
      }
    }

    // 2) 형광펜 · 굵게 · 핀 경로 및 하위 경로 갱신
    let highlightsChanged = false;
    const nextHighlights: Record<string, HighlightColor> = {};
    for (const [k, v] of Object.entries(this.settings.itemHighlights)) {
      const remapped = this.remapPathPrefix(k, cleanOld, cleanNew);
      if (remapped !== null) {
        nextHighlights[remapped] = v;
        highlightsChanged = true;
      } else {
        nextHighlights[k] = v;
      }
    }
    if (highlightsChanged) {
      this.settings.itemHighlights = nextHighlights;
      changed = true;
    }

    let boldChanged = false;
    const nextBold = new Set<string>();
    for (const k of this.boldSet) {
      const remapped = this.remapPathPrefix(k, cleanOld, cleanNew);
      if (remapped !== null) {
        nextBold.add(remapped);
        boldChanged = true;
      } else {
        nextBold.add(k);
      }
    }
    if (boldChanged) {
      this.boldSet = nextBold;
      changed = true;
    }

    let pinnedChanged = false;
    const nextPinned: string[] = [];
    const seenNextPinned = new Set<string>();
    for (const k of this.settings.pinnedItems) {
      const remapped = this.remapPathPrefix(k, cleanOld, cleanNew);
      const updated = remapped ?? k;
      if (remapped !== null) pinnedChanged = true;
      if (!seenNextPinned.has(updated)) {
        seenNextPinned.add(updated);
        nextPinned.push(updated);
      }
    }
    if (pinnedChanged) {
      this.settings.pinnedItems = nextPinned;
      this.rebuildPinnedIndex();
      changed = true;
    }

    // 3) 폴더 전용 상태(펼침 · Flow 접힘 · 카드 크기/높이 · 모드별 폴더 순서)와 하위 경로 일괄 갱신
    if (file instanceof TFolder) {
      let expandedChanged = false;
      const nextExpanded = new Set<string>();
      for (const k of this.expandedSet) {
        const remapped = this.remapPathPrefix(k, cleanOld, cleanNew);
        if (remapped !== null) {
          nextExpanded.add(remapped);
          expandedChanged = true;
        } else {
          nextExpanded.add(k);
        }
      }
      if (expandedChanged) {
        this.expandedSet = nextExpanded;
        changed = true;
      }

      let collapsedChanged = false;
      const nextCollapsed = new Set<string>();
      for (const k of this.collapsedFlowSet) {
        if (VIRTUAL_CARD_KEYS.has(k)) {
          nextCollapsed.add(k);
          continue;
        }
        const remapped = this.remapPathPrefix(k, cleanOld, cleanNew);
        if (remapped !== null) {
          nextCollapsed.add(remapped);
          collapsedChanged = true;
        } else {
          nextCollapsed.add(k);
        }
      }
      if (collapsedChanged) {
        this.collapsedFlowSet = nextCollapsed;
        changed = true;
      }

      let flowSizeChanged = false;
      const nextFlowSizes: Record<string, FlowWindowSizeSpec> = {};
      for (const [k, v] of Object.entries(this.settings.flowWindowSizes)) {
        if (VIRTUAL_CARD_KEYS.has(k)) {
          nextFlowSizes[k] = v;
          continue;
        }
        const remapped = this.remapPathPrefix(k, cleanOld, cleanNew);
        if (remapped !== null) {
          nextFlowSizes[remapped] = v;
          flowSizeChanged = true;
        } else {
          nextFlowSizes[k] = v;
        }
      }
      if (flowSizeChanged) {
        this.settings.flowWindowSizes = nextFlowSizes;
        changed = true;
      }

      let folderSortChanged = false;
      const nextFolderSortModes: Record<string, SortMode> = {};
      for (const [k, v] of Object.entries(this.settings.folderSortModes)) {
        if (VIRTUAL_CARD_KEYS.has(k)) {
          nextFolderSortModes[k] = v;
          continue;
        }
        const remapped = this.remapPathPrefix(k, cleanOld, cleanNew);
        if (remapped !== null) {
          nextFolderSortModes[remapped] = v;
          folderSortChanged = true;
        } else {
          nextFolderSortModes[k] = v;
        }
      }
      if (folderSortChanged) {
        this.settings.folderSortModes = nextFolderSortModes;
        changed = true;
      }

      for (const cardMode of ["vertical", "horizontal"] as const) {
        const prevBucket = this.settings.cardRowUnitsByMode[cardMode];
        let bucketChanged = false;
        const nextBucket: Record<string, number> = {};
        for (const [k, v] of Object.entries(prevBucket)) {
          if (VIRTUAL_CARD_KEYS.has(k)) {
            nextBucket[k] = v;
            continue;
          }
          const remapped = this.remapPathPrefix(k, cleanOld, cleanNew);
          if (remapped !== null) {
            nextBucket[remapped] = v;
            bucketChanged = true;
          } else {
            nextBucket[k] = v;
          }
        }
        if (bucketChanged) {
          this.settings.cardRowUnitsByMode[cardMode] = nextBucket;
          changed = true;
        }
      }

      // 같은 부모 내 이름 변경은 자리 유지, 다른 부모로 이동한 경우 옛 부모 목록에서 제거해 찌꺼기 방지
      const oldParent = this.getParentFolderPath(cleanOld);
      const newParent = this.getParentFolderPath(cleanNew);
      const sameParent = oldParent === newParent;

      for (const layoutMode of ["flow", "vertical", "horizontal"] as const) {
        const prevMap = this.settings.folderOrderByMode[layoutMode];
        let modeChanged = false;
        const nextOrder: Record<string, string[]> = {};
        for (const [parentKey, list] of Object.entries(prevMap)) {
          const remappedParent = VIRTUAL_CARD_KEYS.has(parentKey)
            ? null
            : this.remapPathPrefix(parentKey, cleanOld, cleanNew);
          const updatedParent = remappedParent ?? parentKey;
          if (remappedParent !== null) modeChanged = true;

          const updatedList: string[] = [];
          const seenItem = new Set<string>();
          for (const item of list) {
            if (VIRTUAL_CARD_KEYS.has(item)) {
              if (!seenItem.has(item)) {
                seenItem.add(item);
                updatedList.push(item);
              }
              continue;
            }
            if (item === cleanOld && parentKey === oldParent && !sameParent) {
              modeChanged = true;
              continue;
            }
            const remappedItem = this.remapPathPrefix(item, cleanOld, cleanNew);
            const nextItem = remappedItem ?? item;
            if (remappedItem !== null) modeChanged = true;
            if (!seenItem.has(nextItem)) {
              seenItem.add(nextItem);
              updatedList.push(nextItem);
            }
          }
          if (updatedList.length !== list.length) modeChanged = true;
          if (updatedList.length > 0) {
            nextOrder[updatedParent] = updatedList;
          }
        }
        if (modeChanged) {
          this.settings.folderOrderByMode[layoutMode] = nextOrder;
          changed = true;
        }
      }
    }

    // 4) 유예 GC 목록에 해당 경로가 있었다면 살아있는 경로이므로 즉시 해제
    if (this.settings.missingPaths) {
      let missingChanged = false;
      for (const k of Object.keys(this.settings.missingPaths)) {
        if (this.matchesPathOrDescendant(k, cleanOld) || this.matchesPathOrDescendant(k, cleanNew)) {
          delete this.settings.missingPaths[k];
          missingChanged = true;
        }
      }
      if (missingChanged) {
        if (Object.keys(this.settings.missingPaths).length === 0) {
          delete this.settings.missingPaths;
        }
        changed = true;
      }
    }

    if (changed) {
      this.scheduleDebouncedSave();
    }
  }

  private handleVaultDelete(file: TAbstractFile): void {
    const clean = this.normalizeStoredPath(file.path);
    if (!clean || VIRTUAL_CARD_KEYS.has(clean)) return;

    const changed = this.purgePathsMatching((k) => this.matchesPathOrDescendant(this.normalizeStoredPath(k), clean));
    if (changed) {
      this.scheduleDebouncedSave();
    }
  }

  private handleVaultCreate(file: TAbstractFile): void {
    if (!this.settings.missingPaths) return;
    const clean = this.normalizeStoredPath(file.path);
    if (!clean || !(clean in this.settings.missingPaths)) return;

    delete this.settings.missingPaths[clean];
    if (Object.keys(this.settings.missingPaths).length === 0) {
      delete this.settings.missingPaths;
    }
    this.scheduleDebouncedSave();
  }

  // [ID 6.6.26] 조건에 일치하는 모든 경로 메타데이터 일괄 제거 (가상 카드 키 "", "__root__", "__recent__" 항상 보호)
  private purgePathsMatching(shouldRemove: (path: string) => boolean): boolean {
    let changed = false;

    for (const k of Object.keys(this.settings.itemHighlights)) {
      if (shouldRemove(k)) {
        delete this.settings.itemHighlights[k];
        changed = true;
      }
    }

    for (const k of [...this.boldSet]) {
      if (shouldRemove(k)) {
        this.boldSet.delete(k);
        changed = true;
      }
    }

    const nextPinned = this.settings.pinnedItems.filter((k) => !shouldRemove(k));
    if (nextPinned.length !== this.settings.pinnedItems.length) {
      this.settings.pinnedItems = nextPinned;
      this.rebuildPinnedIndex();
      changed = true;
    }

    for (const k of [...this.expandedSet]) {
      if (!VIRTUAL_CARD_KEYS.has(k) && shouldRemove(k)) {
        this.expandedSet.delete(k);
        changed = true;
      }
    }

    for (const k of [...this.collapsedFlowSet]) {
      if (!VIRTUAL_CARD_KEYS.has(k) && shouldRemove(k)) {
        this.collapsedFlowSet.delete(k);
        changed = true;
      }
    }

    for (const k of Object.keys(this.settings.flowWindowSizes)) {
      if (!VIRTUAL_CARD_KEYS.has(k) && shouldRemove(k)) {
        delete this.settings.flowWindowSizes[k];
        changed = true;
      }
    }

    for (const k of Object.keys(this.settings.folderSortModes)) {
      if (!VIRTUAL_CARD_KEYS.has(k) && shouldRemove(k)) {
        delete this.settings.folderSortModes[k];
        changed = true;
      }
    }

    for (const cardMode of ["vertical", "horizontal"] as const) {
      const bucket = this.settings.cardRowUnitsByMode[cardMode];
      for (const k of Object.keys(bucket)) {
        if (!VIRTUAL_CARD_KEYS.has(k) && shouldRemove(k)) {
          delete bucket[k];
          changed = true;
        }
      }
    }

    for (const layoutMode of ["flow", "vertical", "horizontal"] as const) {
      const prevMap = this.settings.folderOrderByMode[layoutMode];
      let modeChanged = false;
      const nextOrder: Record<string, string[]> = {};
      for (const [parentKey, list] of Object.entries(prevMap)) {
        if (!VIRTUAL_CARD_KEYS.has(parentKey) && shouldRemove(parentKey)) {
          modeChanged = true;
          continue;
        }
        const filtered = list.filter((item) => VIRTUAL_CARD_KEYS.has(item) || !shouldRemove(item));
        if (filtered.length !== list.length) modeChanged = true;
        if (filtered.length > 0) {
          nextOrder[parentKey] = filtered;
        }
      }
      if (modeChanged) {
        this.settings.folderOrderByMode[layoutMode] = nextOrder;
        changed = true;
      }
    }

    if (this.settings.missingPaths) {
      for (const k of Object.keys(this.settings.missingPaths)) {
        if (shouldRemove(k)) {
          delete this.settings.missingPaths[k];
          changed = true;
        }
      }
      if (Object.keys(this.settings.missingPaths).length === 0) {
        delete this.settings.missingPaths;
      }
    }

    return changed;
  }

  // [ID 6.6.26] 하루 1회 유휴 시점 14일 유예 Mark-and-Sweep GC
  // -> lastPruneAt은 볼트별 localStorage에 저장해 찌꺼기 없는 날에는 data.json 쓰기·Sync/Git diff를 0으로 유지함.
  private scheduleOrphanPrune(): void {
    if (this.orphanPruneTimer !== null) {
      window.clearTimeout(this.orphanPruneTimer);
    }
    this.orphanPruneTimer = window.setTimeout(() => {
      this.orphanPruneTimer = null;
      void this.runOrphanPruneIfDue();
    }, ORPHAN_PRUNE_STARTUP_DELAY_MS);
  }

  private async runOrphanPruneIfDue(): Promise<void> {
    const now = Date.now();
    const rawLast: unknown = this.app.loadLocalStorage(ORPHAN_PRUNE_LOCAL_STORAGE_KEY);
    if (typeof rawLast === "number" && Number.isFinite(rawLast) && now - rawLast < ORPHAN_PRUNE_CHECK_INTERVAL_MS) {
      return;
    }

    // 볼트가 완전히 비어 있으면(초기 동기화·마운트 실패 등) 오삭제 방지를 위해 검사 자체를 보류함
    const root = this.app.vault.getRoot();
    if (!root || root.children.length === 0) {
      return;
    }

    const folderCandidates = new Set<string>();
    const anyCandidates = new Set<string>();

    const addFolderCandidate = (raw: string) => {
      const clean = this.normalizeStoredPath(raw);
      if (clean && !VIRTUAL_CARD_KEYS.has(clean)) folderCandidates.add(clean);
    };
    const addAnyCandidate = (raw: string) => {
      const clean = this.normalizeStoredPath(raw);
      if (clean && !VIRTUAL_CARD_KEYS.has(clean)) anyCandidates.add(clean);
    };

    for (const k of this.expandedSet) addFolderCandidate(k);
    for (const k of this.collapsedFlowSet) addFolderCandidate(k);
    for (const k of Object.keys(this.settings.flowWindowSizes)) addFolderCandidate(k);
    for (const k of Object.keys(this.settings.folderSortModes)) addFolderCandidate(k);
    for (const cardMode of ["vertical", "horizontal"] as const) {
      for (const k of Object.keys(this.settings.cardRowUnitsByMode[cardMode])) {
        addFolderCandidate(k);
      }
    }
    for (const layoutMode of ["flow", "vertical", "horizontal"] as const) {
      for (const [parentKey, list] of Object.entries(this.settings.folderOrderByMode[layoutMode])) {
        addFolderCandidate(parentKey);
        for (const item of list) addFolderCandidate(item);
      }
    }

    for (const k of Object.keys(this.settings.itemHighlights)) addAnyCandidate(k);
    for (const k of this.boldSet) addAnyCandidate(k);
    for (const k of this.settings.pinnedItems) addAnyCandidate(k);

    const allReferenced = new Set<string>([...folderCandidates, ...anyCandidates]);
    const nextMissing: Record<string, number> = { ...(this.settings.missingPaths ?? {}) };
    const expiredPaths = new Set<string>();
    let changed = false;

    // 이미 다른 경로로 정리·초기화되어 더 이상 참조되지 않는 stale missingPaths 항목 제거
    for (const k of Object.keys(nextMissing)) {
      if (!allReferenced.has(k)) {
        delete nextMissing[k];
        changed = true;
      }
    }

    for (const path of allReferenced) {
      const af = this.app.vault.getAbstractFileByPath(path);
      const exists = folderCandidates.has(path) && !anyCandidates.has(path) ? af instanceof TFolder : af !== null;
      if (exists) {
        if (path in nextMissing) {
          delete nextMissing[path];
          changed = true;
        }
      } else {
        const firstSeen = nextMissing[path];
        if (typeof firstSeen !== "number" || !Number.isFinite(firstSeen)) {
          nextMissing[path] = now;
          changed = true;
        } else if (now - firstSeen >= ORPHAN_PRUNE_GRACE_MS) {
          expiredPaths.add(path);
        }
      }
    }

    if (Object.keys(nextMissing).length > 0) {
      this.settings.missingPaths = nextMissing;
    } else if (this.settings.missingPaths) {
      delete this.settings.missingPaths;
      changed = true;
    }

    if (expiredPaths.size > 0) {
      if (this.purgePathsMatching((k) => expiredPaths.has(this.normalizeStoredPath(k)))) {
        changed = true;
      }
    }

    this.app.saveLocalStorage(ORPHAN_PRUNE_LOCAL_STORAGE_KEY, now);

    if (changed) {
      await this.saveSettings();
    }
  }

  // [ID 6.6.24] 폴더 내 파일·하위폴더 상단 고정(Pin) 영속 관리 (고정 순서 유지 + 드래그 순서 변경 + Cmd+Z 복원)
  private rebuildPinnedIndex(): void {
    this.pinnedOrderMap.clear();
    this.settings.pinnedItems.forEach((p, idx) => {
      this.pinnedOrderMap.set(p, idx);
    });
  }

  getPinnedItems(): string[] {
    return this.settings.pinnedItems;
  }

  isItemPinned(path: string): boolean {
    const clean = path.replace(/^\/+|\/+$/g, "");
    return this.pinnedOrderMap.has(clean);
  }

  getItemPinOrder(path: string): number {
    const clean = path.replace(/^\/+|\/+$/g, "");
    return this.pinnedOrderMap.get(clean) ?? -1;
  }

  async toggleItemsPinned(paths: string[]): Promise<boolean> {
    const cleaned = [...new Set(paths.map((p) => p.replace(/^\/+|\/+$/g, "")).filter(Boolean))];
    if (cleaned.length === 0) return false;

    const allPinned = cleaned.every((p) => this.pinnedOrderMap.has(p));
    if (allPinned) {
      const removeSet = new Set(cleaned);
      this.settings.pinnedItems = this.settings.pinnedItems.filter((p) => !removeSet.has(p));
    } else {
      // 새로 고정된 항목은 고정한 순서대로 기존 핀 목록 뒤에 추가(1 → 2 → 3)
      for (const p of cleaned) {
        if (!this.pinnedOrderMap.has(p)) {
          this.settings.pinnedItems.push(p);
        }
      }
    }
    this.rebuildPinnedIndex();
    await this.saveSettings();
    return !allPinned;
  }

  async reorderPinnedItem(srcPath: string, targetPath: string, position: "before" | "after"): Promise<boolean> {
    const src = srcPath.replace(/^\/+|\/+$/g, "");
    const target = targetPath.replace(/^\/+|\/+$/g, "");
    if (!src || !target || src === target) return false;
    if (!this.pinnedOrderMap.has(src) || !this.pinnedOrderMap.has(target)) return false;

    const prev = [...this.settings.pinnedItems];
    const withoutSrc = prev.filter((p) => p !== src);
    const targetIdx = withoutSrc.indexOf(target);
    if (targetIdx < 0) return false;

    const insertIdx = position === "before" ? targetIdx : targetIdx + 1;
    withoutSrc.splice(insertIdx, 0, src);

    const same = withoutSrc.length === prev.length && withoutSrc.every((v, i) => v === prev[i]);
    if (same) return false;

    this.settings.pinnedItems = withoutSrc;
    this.rebuildPinnedIndex();
    await this.saveSettings();
    return true;
  }

  async restorePinnedItems(prev: string[]): Promise<void> {
    const seen = new Set<string>();
    const next: string[] = [];
    for (const raw of prev) {
      const clean = raw.replace(/^\/+|\/+$/g, "");
      if (clean && !seen.has(clean)) {
        seen.add(clean);
        next.push(clean);
      }
    }
    this.settings.pinnedItems = next;
    this.rebuildPinnedIndex();
    await this.saveSettings();
  }

  isFolderExpanded(path: string): boolean {
    return this.expandedSet.has(path);
  }

  async toggleFolderExpanded(path: string): Promise<boolean> {
    const next = !this.expandedSet.has(path);
    if (next) this.expandedSet.add(path);
    else this.expandedSet.delete(path);
    await this.saveSettings();
    return next;
  }

  async setFolderExpanded(path: string, expanded: boolean): Promise<void> {
    if (expanded) this.expandedSet.add(path);
    else this.expandedSet.delete(path);
    await this.saveSettings();
  }

  async setFoldersExpandedBatch(paths: string[], expanded: boolean): Promise<void> {
    for (const p of paths) {
      if (expanded) this.expandedSet.add(p);
      else this.expandedSet.delete(p);
    }
    await this.saveSettings();
  }

  // [ID 6.6.7] 여러줄 모드(flow) 폴더 섹션 접힘/펼침 영속 관리
  isFlowSectionCollapsed(path: string): boolean {
    return this.collapsedFlowSet.has(path);
  }

  async toggleFlowSectionCollapsed(path: string): Promise<boolean> {
    const next = !this.collapsedFlowSet.has(path);
    if (next) this.collapsedFlowSet.add(path);
    else this.collapsedFlowSet.delete(path);
    await this.saveSettings();
    return next;
  }

  async setFlowSectionsCollapsedBatch(paths: string[], collapsed: boolean): Promise<void> {
    for (const p of paths) {
      if (collapsed) this.collapsedFlowSet.add(p);
      else this.collapsedFlowSet.delete(p);
    }
    await this.saveSettings();
  }

  // [ID 6.6.8 / 6.6.29] Flow 모드 폴더별 상대 높이(1/3·1/2·1열·∞·수동 colRatio) 및 높이 강제 고정(locked) 영속 관리
  getFlowWindowSizeSpec(key: string): FlowWindowSizeSpec {
    return this.settings.flowWindowSizes[key] ?? "md";
  }

  getFlowWindowConfig(key: string): FlowWindowSizeConfig {
    return normalizeFlowWindowSizeSpec(this.settings.flowWindowSizes[key]);
  }

  private packFlowWindowConfig(cfg: FlowWindowSizeConfig): FlowWindowSizeSpec | undefined {
    const norm = normalizeFlowWindowSizeSpec(cfg);
    if (norm.preset === "md" && !norm.locked) return undefined;
    if (!norm.locked && (norm.preset === "sm" || norm.preset === "lg" || norm.preset === "inf")) {
      return norm.preset;
    }
    return {
      preset: norm.preset,
      ...(norm.colRatio !== undefined ? { colRatio: norm.colRatio } : {}),
      ...(norm.rows !== undefined ? { rows: norm.rows } : {}),
      ...(norm.locked ? { locked: true } : {})
    };
  }

  async setFlowWindowConfig(key: string, cfg: FlowWindowSizeConfig): Promise<void> {
    const packed = this.packFlowWindowConfig(cfg);
    if (packed === undefined) {
      delete this.settings.flowWindowSizes[key];
    } else {
      this.settings.flowWindowSizes[key] = packed;
    }
    await this.saveSettings();
  }

  async setFlowWindowSizeSpec(key: string, spec: FlowWindowSizeSpec): Promise<void> {
    await this.setFlowWindowConfig(key, normalizeFlowWindowSizeSpec(spec));
  }

  // [ID 6.6.22 / 6.6.29] Flow 카드 크기 일괄 변경 및 Cmd+Z 원복용 배치 저장 (객체 스펙·잠금 포함 단일 saveSettings 호출)
  async setFlowWindowSizeSpecsBatch(
    entries: Array<{ key: string; spec: FlowWindowSizeSpec | undefined }>
  ): Promise<void> {
    let changed = false;
    for (const { key, spec } of entries) {
      const prevNorm = normalizeFlowWindowSizeSpec(this.settings.flowWindowSizes[key]);
      const nextNorm = normalizeFlowWindowSizeSpec(spec);
      const packed = spec === undefined ? undefined : this.packFlowWindowConfig(nextNorm);
      if (packed === undefined) {
        if (key in this.settings.flowWindowSizes) {
          delete this.settings.flowWindowSizes[key];
          changed = true;
        }
      } else if (!areFlowWindowSizeConfigsEqual(prevNorm, nextNorm) || !(key in this.settings.flowWindowSizes)) {
        this.settings.flowWindowSizes[key] = packed;
        changed = true;
      }
    }
    if (changed) {
      await this.saveSettings();
    }
  }

  // [ID 6.6.29] 1/3·1/2·1열·수동 colRatio 모두 창 높이에 비례하므로 Flow 모드에서 창 높이 변화 시 항상 재계산 대상
  hasAnyDynamicFlowWindow(): boolean {
    return true;
  }

  // [ID 6.6.30] 폴더별 개별 파일 정렬 오버라이드(최신순↔이름순) 영속 관리
  getFolderSortMode(key: string): SortMode | null {
    const v = this.settings.folderSortModes[key];
    return v === "name" || v === "mtime" ? v : null;
  }

  resolveFolderSortMode(key: string): SortMode {
    return this.getFolderSortMode(key) ?? this.settings.sortBy;
  }

  async setFolderSortMode(key: string, mode: SortMode | null): Promise<void> {
    if (mode === null) {
      if (!(key in this.settings.folderSortModes)) return;
      delete this.settings.folderSortModes[key];
    } else {
      if (this.settings.folderSortModes[key] === mode) return;
      this.settings.folderSortModes[key] = mode;
    }
    await this.saveSettings();
  }

  // [ID 6.6.10] Vertical/Horizontal 모드별 독립 12분할 카드 높이(3=1/4 .. 12=전체) 영속 관리
  getCardRowUnits(mode: "vertical" | "horizontal", key: string): number | null {
    const v = this.settings.cardRowUnitsByMode[mode]?.[key];
    return typeof v === "number" && Number.isFinite(v) ? v : null;
  }

  async setCardRowUnits(mode: "vertical" | "horizontal", key: string, units: number | null): Promise<void> {
    const bucket = this.settings.cardRowUnitsByMode[mode];
    if (units === null) {
      delete bucket[key];
    } else {
      bucket[key] = units;
    }
    await this.saveSettings();
  }

  // [ID 6.6.23] Vertical/Horizontal 카드 높이 일괄 변경 및 Cmd+Z 원복용 배치 저장
  async setCardRowUnitsBatch(
    mode: "vertical" | "horizontal",
    entries: Array<{ key: string; units: number | null }>
  ): Promise<void> {
    const bucket = this.settings.cardRowUnitsByMode[mode];
    let changed = false;
    for (const { key, units } of entries) {
      if (units === null) {
        if (key in bucket) {
          delete bucket[key];
          changed = true;
        }
      } else if (bucket[key] !== units) {
        bucket[key] = units;
        changed = true;
      }
    }
    if (changed) {
      await this.saveSettings();
    }
  }

  async resetAllExpandedStates(): Promise<void> {
    this.expandedSet.clear();
    this.collapsedFlowSet.clear();
    this.settings.cardRowUnitsByMode = { vertical: {}, horizontal: {} };
    this.settings.flowWindowSizes = {};
    this.settings.folderSortModes = {};
    await this.saveSettings();
  }

  async resetAllFolderOrders(): Promise<void> {
    this.settings.folderOrderByMode = { flow: {}, vertical: {}, horizontal: {} };
    await this.saveSettings();
  }

  getFolderOrder(mode: LayoutColumns, parentPath: string): string[] {
    return this.settings.folderOrderByMode[mode]?.[parentPath] || [];
  }

  async setFolderOrder(mode: LayoutColumns, parentPath: string, orderedPaths: string[]): Promise<void> {
    this.settings.folderOrderByMode[mode][parentPath] = orderedPaths;
    await this.saveSettings();
  }

  async clearFolderOrder(mode: LayoutColumns, parentPath: string): Promise<void> {
    delete this.settings.folderOrderByMode[mode][parentPath];
    await this.saveSettings();
  }
}
