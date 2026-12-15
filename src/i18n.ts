// [ID 6.9] 다국어(i18n) 지원 모듈 — 옵시디언 언어 자동 감지(한국어 → ko, 그 외 모든 언어 → en) 및 수동 선택
// -> 사용자가 설정에서 언어를 바꾸면 플러그인 재시작 없이 설정 탭·툴바·메뉴·모달·단축키 안내가 즉시 반영됨.
import { Platform, getLanguage, moment } from "obsidian";
import type { HighlightColor, LanguageMode } from "./types";

export type ResolvedLocale = "ko" | "en";

let currentLanguageMode: LanguageMode = "auto";

export function detectObsidianLocale(): ResolvedLocale {
  let raw = "";
  try {
    raw = typeof getLanguage === "function" ? getLanguage() || "" : "";
  } catch {
    raw = "";
  }
  if (!raw && typeof moment?.locale === "function") {
    raw = moment.locale() || "";
  }
  if (!raw && typeof document !== "undefined") {
    raw = document.documentElement?.lang || "";
  }
  return raw.toLowerCase().startsWith("ko") ? "ko" : "en";
}

export function setLanguageMode(mode: LanguageMode): void {
  currentLanguageMode = mode;
}

export function getResolvedLocale(mode: LanguageMode = currentLanguageMode): ResolvedLocale {
  if (mode === "ko" || mode === "en") return mode;
  return detectObsidianLocale();
}

export function isKoreanLocale(): boolean {
  return getResolvedLocale() === "ko";
}

export function tr(ko: string, en: string): string {
  return isKoreanLocale() ? ko : en;
}

export const i18n = {
  // Common
  cancel: () => tr("취소", "Cancel"),
  create: () => tr("생성", "Create"),
  rename: () => tr("이름 바꾸기", "Rename"),
  renameConfirm: () => tr("변경", "Rename"),
  delete: () => tr("삭제", "Delete"),
  deleteCount: (n: number) => tr(`삭제 (${n}개)`, `Delete (${n} items)`),
  reset: () => tr("초기화", "Reset"),
  newNote: () => tr("새 노트", "New note"),
  newFolder: () => tr("새 폴더", "New folder"),
  openInNewTab: () => tr("새 탭에서 열기", "Open in new tab"),
  emptyCard: () => tr("비어 있음", "Empty"),
  noMatches: () => tr("일치하는 항목이 없습니다", "No matching items"),
  directPill: () => tr("직속", "Direct"),

  // Explorer launch & Command Palette
  explorerLaunchAria: () =>
    tr("Folder Board 열기 (⌘/Ctrl+클릭: 현재 폴더)", "Open Folder Board (⌘/Ctrl+click: current folder)"),
  noteHeaderReturnAria: () => {
    const mod = Platform.isMacOS ? "⌘" : "Ctrl";
    const alt = Platform.isMacOS ? "Option" : "Alt";
    return tr(
      `현재 탭 닫고 Folder Board로 돌아가기 (${alt}+클릭: 탭 유지 · ${mod}+클릭: 이 노트의 폴더)`,
      `Close tab & return to Folder Board (${alt}+click: keep tab · ${mod}+click: this note's folder)`
    );
  },
  defaultCommandAlias: () => tr("폴더 보드 열기", ""),
  closeAndReturnCommandLabel: () =>
    tr(
      "Close current tab & return to Folder Board · 현재 탭 닫고 폴더 보드로 돌아가기",
      "Close current tab & return to Folder Board"
    ),
  currentFolderSuffix: () => tr("현재 폴더", "current folder"),

  // Toolbar & Buttons
  parentFolderAria: () => tr("상위 폴더 (Backspace)", "Parent folder (Backspace)"),
  searchPlaceholder: () => tr("검색...", "Search..."),
  clearSearchAria: () => tr("검색 지우기", "Clear search"),
  layoutFlowAria: () => tr("Flow 모드 — 연속 다단 트리 (기본)", "Flow mode — Continuous multi-column tree (default)"),
  layoutVerticalAria: () =>
    tr("Vertical 모드 — 세로 스크롤 카드 (경계 드래그 분할)", "Vertical mode — Vertical scroll cards (drag borders to split)"),
  layoutHorizontalAria: () =>
    tr("Horizontal 모드 — 가로 스크롤 카드 (경계 드래그 분할)", "Horizontal mode — Horizontal scroll cards (drag borders to split)"),
  fileSortNameAria: () => tr("파일 정렬: 이름순", "File sort: Name"),
  fileSortMtimeAria: () => tr("파일 정렬: 최근 수정순", "File sort: Modified time"),
  folderSortAria: () =>
    tr("폴더 순서 정렬 (현재 모드 1회 정렬 · 이후 자유 드래그)", "Sort folders (one-shot for current mode · drag freely after)"),
  batchCardSizeAria: () =>
    tr("현재 화면 카드 크기 일괄 적용", "Batch resize cards in current view"),
  flowSubfolderGuidesOnAria: () =>
    tr(
      "하위 폴더 세로선 표시 켜짐 — 호버·선택 시 표시 (클릭해 끄기)",
      "Subfolder guide lines ON — shown on hover/focus (click to disable)"
    ),
  flowSubfolderGuidesOffAria: () =>
    tr(
      "하위 폴더 세로선 표시 끄기 상태 — 클릭해 호버·선택 시 표시 켜기",
      "Subfolder guide lines OFF — click to show on hover/focus"
    ),
  flowCardBordersOnAria: () =>
    tr(
      "Flow 카드 상시 테두리·배경 켜짐 — 클릭해 선택 시에만 표시",
      "Flow card borders & tint ON — click to show on focus only"
    ),
  flowCardBordersOffAria: () =>
    tr(
      "Flow 카드 상시 테두리·배경 꺼짐 — 클릭해 기본 표시 켜기",
      "Flow card borders & tint OFF — click to show by default"
    ),
  flowSplitModeOnAria: (cols: number) =>
    tr(
      `Flow 열 분할 모드 켜짐 (${cols}분할 · 경계 드래그로 분할 수 조절) — 클릭해 자유 너비 모드로 전환`,
      `Flow split-column mode ON (${cols} cols · drag border to adjust) — click for free-width mode`
    ),
  flowSplitModeOffAria: () =>
    tr(
      "Flow 자유 너비 모드 (경계 드래그로 픽셀 조절) — 클릭해 열 분할 스냅 모드로 전환",
      "Flow free-width mode (drag border by pixel) — click for split-column snap mode"
    ),
  batchFlowSizeInf: () => tr("∞ (전체 자동 확장)", "∞ (auto-grow all)"),
  batchGridSizeAuto: () => tr("자동 기본 높이로 초기화", "Reset to auto default height"),
  batchGridSizeAutoShort: () => tr("자동 기본 높이", "Auto default height"),
  batchCardSizeApplied: (label: string, n: number) => {
    const mod = Platform.isMacOS ? "⌘Z" : "Ctrl+Z";
    return tr(
      `현재 화면 ${n}개 카드에 '${label}' 크기를 적용했습니다. (${mod} 실행 취소)`,
      `Applied '${label}' size to ${n} ${n === 1 ? "card" : "cards"} in this view. (${mod} to undo)`
    );
  },
  newNoteAria: (target: string) => tr(`새 노트 → ${target} (N)`, `New note → ${target} (N)`),
  newFolderAria: (target: string) => tr(`새 폴더 → ${target} (Shift+N)`, `New folder → ${target} (Shift+N)`),
  autoCollapseSidebarAria: () =>
    tr("폴더 보드에서 좌측 패널 자동 접기", "Auto-collapse left sidebar in Folder Board"),
  autoCollapseSidebarOnAria: () =>
    tr(
      "좌측 패널 자동 접기 켜짐 — 보드에서만 접고 나가면 복원 (클릭해 끄기)",
      "Auto-collapse left sidebar ON — collapses on board, restores on leave (click to disable)"
    ),
  autoCollapseSidebarOffAria: () =>
    tr("폴더 보드에서 좌측 패널 자동 접기 켜기", "Enable auto-collapse left sidebar in Folder Board"),
  pinTabAria: () => tr("탭 고정 (Pin)", "Pin tab"),
  pinTabOnAria: () =>
    tr(
      "탭 고정됨 — 노트 열 때 옆 탭에서 열림 (클릭해 해제)",
      "Tab pinned — notes open in another tab (click to unpin)"
    ),
  pinTabOffAria: () =>
    tr(
      "탭 고정 (Pin) — 보드를 유지한 채 옆 탭에서 노트 열기",
      "Pin tab — keep Folder Board open and open notes beside it"
    ),
  quickEditAria: () => tr("빠른 편집 (Space)", "Quick Edit (Space)"),
  quickEditExpandAria: () => tr("전체 화면으로 열기", "Open in full view"),
  vaultSwitcherAria: () => tr("볼트 전환 (다른 볼트 열기)", "Switch vault"),
  bookmarksAria: () => tr("북마크 (B)", "Bookmarks (B)"),
  headerBookmarksAria: () => tr("북마크", "Bookmarks"),
  bookmarksEmpty: () => tr("저장된 북마크가 없습니다", "No bookmarks yet"),
  bookmarksDisabled: () => tr("북마크 코어 플러그인이 꺼져 있습니다", "Bookmarks core plugin is disabled"),
  openBookmarksPane: () => tr("북마크 패널 열기", "Open Bookmarks pane"),
  settingsAria: () =>
    tr("옵시디언 설정 (⌘/Ctrl+클릭: Folder Board 설정)", "Obsidian Settings (⌘/Ctrl+click: Folder Board settings)"),
  clearSelectionAria: () => tr("선택 해제", "Clear selection"),

  // Folder sort menu
  sortFolderNameAsc: () => tr("폴더 이름순 (A → Z)", "Folder name (A → Z)"),
  sortFolderNameDesc: () => tr("폴더 이름 역순 (Z → A)", "Folder name (Z → A)"),
  sortFolderCountDesc: () => tr("항목 많은 순", "Most items first"),
  sortFolderMtimeDesc: () => tr("최근 수정 순", "Recently modified first"),

  // Card controls & resize badges
  openItemAria: (name: string) => tr(`${name} 열기`, `Open ${name}`),
  colResizeAria: () => tr("가로 분할 수 조절 (좌우 드래그)", "Adjust column split (drag left/right)"),
  flowColResizeAria: () => tr("다단 너비 조절 (드래그)", "Adjust column width (drag)"),
  colSplitBadge: (cols: number) => tr(`${cols}열 분할`, `${cols} ${cols === 1 ? "column" : "columns"}`),
  cardRowUnitsLabel: (units: number) => {
    switch (units) {
      case 3:
        return tr("1/4 높이", "1/4 height");
      case 4:
        return tr("1/3 높이", "1/3 height");
      case 6:
        return tr("1/2 높이", "1/2 height");
      case 8:
        return tr("2/3 높이", "2/3 height");
      case 9:
        return tr("3/4 높이", "3/4 height");
      case 12:
      default:
        return tr("전체 높이", "Full height");
    }
  },
  cardRowUnitsMinBadge: (units: number) =>
    tr(`${i18n.cardRowUnitsLabel(units)} (최소)`, `${i18n.cardRowUnitsLabel(units)} (min)`),
  cardHeightResizeAria: () =>
    tr("카드 높이 조절 (상하 드래그 · 더블클릭 전체/기본)", "Resize card height (drag up/down · double-click toggle full)"),
  rootMoveGripAria: () =>
    tr("드래그하거나 Shift+←/→로 직속 카드 위치 이동", "Drag or press Shift+←/→ to reorder Direct card"),
  flowFooterAria: () =>
    tr("1/3 · 1/2 · 1열 · ∞ 선택 · 높이 고정 · 개별 정렬 · 드래그 조절", "Pick 1/3 · 1/2 · 1 col · ∞ · lock · sort · drag resize"),
  flowFooterPresetOnlyAria: () =>
    tr("1/3 · 1/2 · 1열 · ∞ 선택 · 높이 고정 · 개별 정렬 · 드래그 조절", "Pick 1/3 · 1/2 · 1 col · ∞ · lock · sort · drag resize"),
  flowDragHandleAria: () =>
    tr("상하·우측 드래그로 카드 상대 높이(열 비율) 조절 (자동 잠금)", "Drag up/down or right to resize relative height (auto-locks)"),
  flowDragHandleRatioAria: (ratioLabel: string, rows: number) =>
    tr(
      `수동 상대 높이: ${ratioLabel} (현재 ${rows}줄) · 상하·우측 드래그로 조절`,
      `Custom height: ${ratioLabel} (${rows} rows) · drag to resize`
    ),
  flowDragHandleRowsAria: (rows: number) =>
    tr(`수동 높이: ${rows}줄 · 상하·우측 드래그로 상대 비율 조절`, `Custom height: ${rows} rows · drag to resize`),
  flowPresetSm: () => "1/3",
  flowPresetMd: () => "1/2",
  flowPresetLg: () => tr("1열", "1c"),
  flowPresetInf: () => "∞",
  flowPresetSmAria: (_n?: number) => tr("1/3열 (1열에 카드 3개 맞춤)", "1/3 col (fit 3 cards per column)"),
  flowPresetMdAria: (_n?: number) => tr("1/2열 (기본 · 1열에 카드 2개 맞춤)", "1/2 col (default · fit 2 cards per column)"),
  flowPresetLgAria: () => tr("1열 꽉참 (창 높이에 자동 맞춤)", "1 full column (auto-fit viewport height)"),
  flowPresetInfAria: (_max?: number) => tr("∞ (전체 자동 확장)", "∞ (auto-grow all)"),
  flowColRatioUnit: (val: string) => tr(`${val}열`, `${val}c`),
  flowLockAriaOn: () =>
    tr("카드 높이 고정 켜짐 (L 키 토글 · 파일이 적어도 지정 높이 유지)", "Height lock ON (L to toggle · keeps height even with fewer items)"),
  flowLockAriaOff: () =>
    tr("카드 높이 고정 꺼짐 (L 키 토글 · 클릭해 지정 높이로 고정)", "Height lock OFF (L to toggle · click to lock card height)"),
  flowLockBadgeAria: () => tr("높이 강제 고정 활성 (L 키로 토글)", "Height lock active (press L to toggle)"),
  flowCardSortOverrideAria: (sortLabel: string) =>
    tr(
      `이 폴더 개별 정렬: ${sortLabel} (클릭 전환 · 우클릭/Shift+클릭 기본값 복귀)`,
      `Folder sort override: ${sortLabel} (click to switch · right-click/Shift+click to reset)`
    ),
  flowCardSortDefaultAria: (sortLabel: string) =>
    tr(
      `정렬: ${sortLabel} (전역 기본값 · 클릭해 이 폴더만 개별 지정)`,
      `Sort: ${sortLabel} (global default · click to override for this folder)`
    ),
  sortLabelName: () => tr("이름순", "Name"),
  sortLabelMtime: () => tr("최근 수정순", "Modified time"),
  flowDragRowsMaxLimit: (rows: number) => tr(`${rows}줄 · 최대`, `${rows} rows · max`),
  flowDragRowsCols: (rows: number, cols: number) =>
    tr(`${rows}줄 (${cols}열)`, `${rows} rows (${cols} cols)`),
  flowDragRows: (rows: number) => tr(`${rows}줄`, `${rows} rows`),

  // Selection, Carry, Clipboard, Drag ghost
  selectedCount: (n: number) => tr(`${n}개 선택됨`, `${n} selected`),

  // Highlight & Bold
  highlightAction: () => tr("형광펜 (=)", "Highlight (=)"),
  highlightClear: () => tr("형광펜 지우기", "Clear highlight"),
  highlightColorName: (color: HighlightColor) => {
    switch (color) {
      case "gray":
        return tr("회색", "Gray");
      case "yellow":
        return tr("노랑", "Yellow");
      case "green":
        return tr("초록", "Green");
      case "blue":
        return tr("파랑", "Blue");
      case "purple":
        return tr("보라", "Purple");
      case "pink":
        return tr("분홍", "Pink");
      case "orange":
        return tr("주황", "Orange");
    }
  },
  highlightPaletteHint: () => tr("1~7 색 선택 · = 최근 색 · 0 지우기", "1–7 pick · = last color · 0 clear"),
  boldAction: () => {
    const mod = Platform.isMacOS ? "⌘B" : "Ctrl+B";
    return tr(`굵게 (${mod})`, `Bold (${mod})`);
  },
  boldRemove: () => {
    const mod = Platform.isMacOS ? "⌘B" : "Ctrl+B";
    return tr(`굵게 해제 (${mod})`, `Remove bold (${mod})`);
  },
  pinAddMenu: () => tr("상단 고정 (P)", "Pin to top (P)"),
  pinRemoveMenu: () => tr("상단 고정 해제 (P)", "Unpin (P)"),
  unpinClickAria: () => tr("상단 고정됨 (클릭 또는 P로 해제)", "Pinned to top (click or press P to unpin)"),
  carryPill: (n: number, target: string) => tr(`${n}개 → ${target}`, `${n} ${n === 1 ? "item" : "items"} → ${target}`),
  clipboardCopied: (n: number) => tr(`${n}개 복사됨 · ⌘V 붙여넣기`, `${n} copied · ⌘V to paste`),
  clipboardCut: (n: number) => tr(`${n}개 잘라냄 · ⌘V 이동`, `${n} cut · ⌘V to move`),
  dragGhostMulti: (label: string, extra: number) => tr(`${label} 외 ${extra}개`, `${label} +${extra} more`),

  // Modals & Notices
  noteTitlePlaceholder: () => tr("노트 제목", "Note title"),
  folderNamePlaceholder: () => tr("폴더 이름", "Folder name"),
  newNamePlaceholder: () => tr("새 이름", "New name"),
  fileAlreadyExists: () => tr("같은 이름의 파일이 이미 존재합니다.", "A file with that name already exists."),
  folderAlreadyExists: () => tr("같은 이름의 폴더가 이미 존재합니다.", "A folder with that name already exists."),
  sameNameExists: () => tr("같은 이름이 이미 존재합니다.", "An item with that name already exists."),
  invalidNameChars: () =>
    tr("파일/폴더 이름에 사용할 수 없는 문자가 포함되어 있습니다.", "Name contains invalid characters."),
  createNoteFailed: (msg: string) => tr(`노트 생성 실패: ${msg}`, `Failed to create note: ${msg}`),
  createFolderFailed: (msg: string) => tr(`폴더 생성 실패: ${msg}`, `Failed to create folder: ${msg}`),
  renameFailed: (msg: string) => tr(`이름 변경 실패: ${msg}`, `Failed to rename: ${msg}`),
  deleteFailed: (msg: string) => tr(`삭제 실패: ${msg}`, `Failed to delete: ${msg}`),
  trashedItems: (n: number) =>
    tr(`${n}개 항목을 휴지통으로 이동했습니다.`, `Moved ${n} ${n === 1 ? "item" : "items"} to trash.`),
  copiedItems: (n: number, dest: string) =>
    tr(`${n}개 항목을 '${dest}'에 복사했습니다.`, `Copied ${n} ${n === 1 ? "item" : "items"} to '${dest}'.`),
  movedItems: (n: number, dest: string) =>
    tr(`${n}개 항목을 '${dest}'로 이동했습니다.`, `Moved ${n} ${n === 1 ? "item" : "items"} to '${dest}'.`),
  moveFailedConflict: () =>
    tr("대상 폴더에 같은 이름이 있거나 이동할 수 없는 경로입니다.", "Destination already has a same-named item or cannot be moved there."),
  undidMove: (n: number) =>
    tr(`${n}개 항목 이동을 되돌렸습니다.`, `Undid move for ${n} ${n === 1 ? "item" : "items"}.`),
  undidStyle: (n: number) =>
    tr(`${n}개 항목 스타일 변경을 되돌렸습니다.`, `Undid style change for ${n} ${n === 1 ? "item" : "items"}.`),
  undidCardSize: (n: number) =>
    tr(`${n}개 카드 크기 일괄 변경을 되돌렸습니다.`, `Undid batch resize for ${n} ${n === 1 ? "card" : "cards"}.`),
  undidPin: () => tr("상단 고정 변경을 되돌렸습니다.", "Undid pin change."),
  unsupportedFileNotice: (ext: string) => {
    const label = ext ? `.${ext.toLowerCase()}` : "";
    return tr(
      `옵시디언에서 지원하지 않는 파일입니다${label ? ` (${label})` : ""}. 우클릭 → 기본 앱으로 열기를 사용하세요.`,
      `This file type${label ? ` (${label})` : ""} is not supported in Obsidian. Right-click → Open in default app.`
    );
  },
  plainTextViewTitle: () => tr("텍스트 파일", "Text file"),
  plainTextLargeFileNotice: () =>
    tr("파일 크기가 커서 읽기 전용으로 표시합니다.", "File is large and opened in read-only mode."),
  unsupportedPreviewTitle: () => tr("미지원 파일", "Unsupported file"),
  unsupportedPreviewHeading: (ext: string) => {
    const label = ext ? `.${ext.toLowerCase()}` : "";
    return tr(
      `옵시디언에서 지원하지 않는 파일입니다${label ? ` (${label})` : ""}`,
      `Not supported in Obsidian${label ? ` (${label})` : ""}`
    );
  },
  unsupportedPreviewDesc: () =>
    tr(
      "실수로 외부 앱이 실행되지 않도록 차단했습니다. 필요할 때 아래 버튼이나 우클릭 메뉴로 열 수 있습니다.",
      "External app auto-launch is blocked. Use the button below or right-click menu when you want to open it."
    ),
  openInDefaultApp: () => tr("기본 앱으로 열기", "Open in default app"),

  // Settings tab
  settingLanguageName: () => tr("언어 (Language)", "Language"),
  settingLanguageDesc: () =>
    tr(
      "자동 선택 시 옵시디언이 한국어면 한국어, 그 외 모든 언어에서는 영어로 표시됩니다.",
      "Auto follows Obsidian's language (Korean for Korean Obsidian, English for all other languages)."
    ),
  settingLanguageAuto: () => tr("자동 (옵시디언 언어 따름)", "Auto (follow Obsidian)"),
  settingLanguageEn: () => "English",
  settingLanguageKo: () => "한국어",

  settingCmdAliasName: () => tr("커맨드 팔레트(⌘P) 열기 별칭", "Command Palette (⌘P) search alias"),
  settingCmdAliasDesc: () =>
    tr(
      "⌘P에서 한영 전환 없이 바로 찾을 문구를 입력하세요 (예: 폴더 보드 열기, 보드). 변경 즉시 반영됩니다.",
      "Optional extra keyword appended to the Command Palette command for quick lookup. Updates immediately."
    ),
  settingCmdAliasPlaceholder: () => tr("폴더 보드 열기", "e.g. fb, board"),

  settingLayoutName: () => tr("기본 레이아웃", "Default layout"),
  settingLayoutDesc: () =>
    tr(
      "Flow(연속 다단), Vertical(세로 스크롤), Horizontal(가로 스크롤). Vertical·Horizontal은 카드 경계 드래그로 가로·세로 분할을 자유 조절합니다.",
      "Flow (continuous columns), Vertical (vertical scroll), Horizontal (horizontal scroll). Drag card borders to split columns and heights."
    ),
  settingLayoutFlow: () => tr("Flow 모드 (연속 다단 · 기본)", "Flow (continuous columns · default)"),
  settingLayoutVertical: () => tr("Vertical 모드 (세로 스크롤)", "Vertical (vertical scroll)"),
  settingLayoutHorizontal: () => tr("Horizontal 모드 (가로 스크롤)", "Horizontal (horizontal scroll)"),

  settingSortName: () => tr("기본 정렬", "Default file sort"),
  settingSortOptName: () => tr("이름순", "Name"),
  settingSortOptMtime: () => tr("최근 수정순", "Modified time"),

  settingOpenBehaviorName: () => tr("노트 열기 방식", "Open note behavior"),
  settingOpenSameTab: () => tr("현재 탭에서 열기", "Open in current tab"),
  settingOpenNewTab: () => tr("새 탭에서 열기", "Open in new tab"),

  settingAutoPinName: () => tr("폴더 보드 탭 자동 고정 (Pin)", "Auto-pin Folder Board tab"),
  settingAutoPinDesc: () =>
    tr(
      "폴더 보드 탭을 고정해 두어 탐색기나 보드에서 노트를 열어도 보드가 사라지지 않고 옆 탭에서 열리게 합니다. (보드 상단 핀 버튼으로도 즉시 토글 가능)",
      "Pins the Folder Board tab so opening notes from the board or File Explorer opens them in an adjacent tab instead of replacing the board. (Also toggleable in the board toolbar.)"
    ),

  settingAutoCollapseName: () => tr("폴더 보드에서 좌측 패널 자동 접기", "Auto-collapse left sidebar in Folder Board"),
  settingAutoCollapseDesc: () =>
    tr(
      "폴더 보드를 볼 때 좌측 탐색기 패널을 자동으로 접어 화면을 넓히고, 다른 노트로 이동하면 다시 펼칩니다. (수동으로 접어둔 상태 및 Space 분할 편집 중에는 유지)",
      "Automatically collapses the left sidebar while viewing Folder Board and restores it when leaving. (Respects manually collapsed sidebars and stays collapsed during Space Quick Edit.)"
    ),

  settingNoteHeaderReturnName: () =>
    tr("노트 상단 헤더에 보드 복귀 버튼 표시", "Show return-to-board button in note header"),
  settingNoteHeaderReturnDesc: () =>
    tr(
      "글쓰기 화면 좌측 상단(← → 옆)에 현재 비고정 탭을 닫고 Folder Board로 돌아가는 버튼을 표시합니다. (Option/Alt+클릭: 탭 유지 · ⌘/Ctrl+클릭: 해당 노트의 폴더 · 핀 고정 탭은 닫히지 않음). 옵시디언 설정 → 단축키에서 '현재 탭 닫고 폴더 보드로 돌아가기' 명령에 원하는 키(추천: Ctrl+Shift+Enter)를 지정할 수 있습니다.",
      "Shows a 1-click button next to ← → in note headers that closes the current unpinned tab and returns to Folder Board (Alt/Option+click keeps tab, ⌘/Ctrl+click opens its folder, pinned tabs stay open). Tip: bind a hotkey (e.g. Ctrl+Shift+Enter) to 'Close current tab & return to Folder Board' in Obsidian Settings → Hotkeys."
    ),

  settingHeaderUtilityName: () =>
    tr("상단 헤더에 볼트·북마크·설정 버튼 표시", "Show vault, bookmarks & settings buttons in header"),
  settingHeaderUtilityDesc: () =>
    tr(
      "모든 탭 상단 헤더 오른쪽(⋮ 왼쪽)에 볼트 전환·북마크·설정 버튼을 표시합니다. 보드 밖 노트에서도 좌측 패널 없이 바로 접근할 수 있습니다.",
      "Shows Vault switcher, Bookmarks, and Settings buttons on the right side of tab headers (left of ⋮) for instant access even outside Folder Board."
    ),

  settingStartupPageName: () => tr("옵시디언 시작 시 자동으로 열 화면", "Startup page on launch"),
  settingStartupPageDesc: () =>
    tr(
      "옵시디언을 켤 때 기존에 열어둔 탭을 유지한 채 지정한 화면을 자동으로 띄웁니다.",
      "Automatically opens or focuses the chosen page when Obsidian launches, keeping existing tabs intact."
    ),
  settingStartupOptNone: () => tr("사용 안 함", "Off"),
  settingStartupOptBoard: () => tr("폴더 보드 (Folder Board)", "Folder Board"),
  settingStartupOptNote: () => tr("지정한 노트", "Specific note"),
  settingStartupOptCommand: () => tr("명령어 실행 (캘린더 메모 등)", "Run command (e.g. Calendar Memo)"),
  settingStartupNoteName: () => tr("시작 노트 선택", "Startup note"),
  settingStartupNoteDesc: (path: string) =>
    path
      ? tr(`현재 지정: ${path}`, `Selected: ${path}`)
      : tr("선택된 노트가 없습니다. 오른쪽 버튼으로 볼트 내 노트를 선택하세요.", "No note selected. Click Choose to pick a file."),
  settingStartupNoteChoose: () => tr("노트 선택", "Choose"),
  settingStartupNoteClear: () => tr("지우기", "Clear"),
  startupNoteModalPlaceholder: () => tr("시작 페이지로 열 노트를 검색하세요...", "Search for a note to open on startup..."),
  settingStartupCmdName: () => tr("시작 명령어 선택", "Startup command"),
  settingStartupCmdDesc: (label: string, unavailable: boolean) =>
    label
      ? unavailable
        ? tr(`현재 지정: ${label} (플러그인이 꺼져 있거나 찾을 수 없음)`, `Selected: ${label} (plugin disabled or unavailable)`)
        : tr(`현재 지정: ${label}`, `Selected: ${label}`)
      : tr("선택된 명령어가 없습니다. 캘린더 메모 등 원하는 플러그인 명령어를 선택하세요.", "No command selected. Pick any command (e.g. Calendar Memo)."),
  settingStartupCmdChoose: () => tr("명령어 선택", "Choose"),
  settingStartupCmdClear: () => tr("지우기", "Clear"),
  startupCmdModalPlaceholder: () => tr("시작 시 실행할 명령어를 검색하세요 (예: 캘린더)...", "Search for a command to run on startup..."),

  startupBtnAriaOff: () => tr("시작 페이지: 사용 안 함 (클릭하여 지정)", "Startup page: Off (click to configure)"),
  startupBtnAriaBoard: () => tr("시작 페이지: 폴더 보드 (클릭하여 변경)", "Startup page: Folder Board (click to change)"),
  startupBtnAriaNote: (path: string) =>
    path
      ? tr(`시작 페이지: ${path} (클릭하여 변경)`, `Startup page: ${path} (click to change)`)
      : tr("시작 페이지: 지정한 노트 미선택 (클릭하여 선택)", "Startup page: No note selected (click to pick)"),
  startupBtnAriaCommand: (label: string) =>
    label
      ? tr(`시작 페이지: ${label} (클릭하여 변경)`, `Startup page: ${label} (click to change)`)
      : tr("시작 페이지: 명령어 미선택 (클릭하여 선택)", "Startup page: No command selected (click to pick)"),
  startupMenuChooseNote: (path: string) =>
    path ? tr(`지정한 노트 (${path})...`, `Specific note (${path})...`) : tr("지정한 노트 선택...", "Choose specific note..."),
  startupMenuChooseCmd: (label: string) =>
    label
      ? tr(`명령어 실행 (${label})...`, `Run command (${label})...`)
      : tr("명령어 선택 (캘린더 메모 등)...", "Choose command (e.g. Calendar Memo)..."),

  recentFilesCardTitle: () => tr("최근 파일", "Recent files"),
  settingRecentCardName: () => tr("최근 파일 카드 표시", "Show Recent files card"),
  settingRecentCardDesc: () =>
    tr(
      "볼트 최상위 화면에서 최근 수정한 파일들을 모아 보여주는 카드를 표시합니다. (Flow · Vertical · Horizontal 모두 지원)",
      "Shows a virtual card of recently modified files at vault root across Flow, Vertical, and Horizontal modes."
    ),
  settingRecentCountName: () => tr("최근 파일 표시 개수", "Recent files count"),
  settingRecentCountDesc: () =>
    tr("최근 파일 카드에 표시할 최대 파일 개수입니다.", "Maximum number of recently modified files shown in the card."),
  recentCountOption: (n: number) => tr(`${n}개`, `${n} files`),

  settingEdgeBehaviorName: () => tr("카드 상하 끝에서 ↑/↓ 동작", "↑/↓ behavior at card top/bottom edge"),
  settingEdgeBehaviorDesc: () =>
    tr(
      "적응형: 같은 열의 위/아래 카드·섹션으로 자연스럽게 연결 / 순환: 항상 현재 카드 내부 순환",
      "Adaptive: seamlessly moves to the card/section above or below in the same column / Loop: wraps inside the current card."
    ),
  settingEdgeAdaptive: () => tr("모드 적응형 (추천)", "Adaptive (recommended)"),
  settingEdgeLoop: () => tr("항상 카드 내부 순환", "Always loop within card"),
  settingFlowSubfolderGuidesName: () =>
    tr("하위 폴더 세로선 표시 (호버·선택 시)", "Show subfolder guide lines (on hover/focus)"),
  settingFlowSubfolderGuidesDesc: () =>
    tr(
      "Flow · Horizontal · Vertical 모든 모드에서 카드에 마우스를 올리거나 선택했을 때 2단계 이상 하위 폴더의 수직 계층선을 부드럽게 표시합니다. (보드 상단 툴바 버튼으로도 일괄 토글 가능)",
      "Gently reveals vertical indentation guide lines for nested subfolders when hovering or focusing a card across Flow, Horizontal, and Vertical modes. (Also toggleable from the board toolbar.)"
    ),

  settingResetOrderName: () => tr("사용자 지정 폴더 순서 초기화", "Reset custom folder order"),
  settingResetOrderDesc: () =>
    tr(
      "Flow · Vertical · Horizontal 모든 모드에 저장된 카드 순서를 기본 이름순으로 되돌립니다.",
      "Resets saved card orders across Flow, Vertical, and Horizontal modes back to default alphabetical order."
    ),

  settingResetExpandedName: () => tr("기억된 폴더 펼침 상태 초기화", "Reset saved expand & card size states"),
  settingShortcutsHeading: () => tr("단축키 안내", "Keyboard shortcuts"),

  // Shortcut help modal
  shortcutModalTitle: () => tr("Folder Board 단축키", "Folder Board Shortcuts"),
  shortcutModalHint: () => tr("? 또는 Esc로 닫기", "Press ? or Esc to close")
};
