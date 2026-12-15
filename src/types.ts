// [ID 6.1] Folder Board 플러그인 공용 타입 및 기본 설정
// -> Flow(연속 다단) · Vertical(세로 스크롤) · Horizontal(가로 스크롤) 3대 모드와 드래그 분할 설정을 정의함.

export type SortMode = "name" | "mtime";
export type OpenBehavior = "same-tab" | "new-tab";
export type LayoutColumns = "flow" | "vertical" | "horizontal";
export type VerticalEdgeBehavior = "adaptive" | "loop";
export type LanguageMode = "auto" | "en" | "ko";
export type FlowCardPreset = "sm" | "md" | "lg" | "inf" | "custom";
// [ID 6.1.19] Flow 카드 상대 비율(1/3·1/2·1열·∞·수동 colRatio) 및 높이 강제 고정(locked) 설정 객체
// -> 기존 문자열("sm"|"md"|"lg"|"inf")·숫자(행 수) 저장 포맷과 100% 하위 호환되도록 유니온 타입을 유지함.
export interface FlowWindowSizeConfig {
  preset: FlowCardPreset;
  colRatio?: number;
  rows?: number;
  locked?: boolean;
}
export type FlowWindowSizeSpec = "sm" | "md" | "lg" | "inf" | number | FlowWindowSizeConfig;

export function normalizeFlowWindowSizeSpec(raw: FlowWindowSizeSpec | undefined): FlowWindowSizeConfig {
  if (raw === undefined || raw === null) {
    return { preset: "md", locked: false };
  }
  if (raw === "sm" || raw === "md" || raw === "lg" || raw === "inf") {
    return { preset: raw, locked: false };
  }
  if (typeof raw === "number" && Number.isFinite(raw)) {
    return { preset: "custom", rows: Math.max(2, Math.min(200, Math.round(raw))), locked: false };
  }
  if (typeof raw === "object") {
    const preset: FlowCardPreset =
      raw.preset === "sm" ||
      raw.preset === "md" ||
      raw.preset === "lg" ||
      raw.preset === "inf" ||
      raw.preset === "custom"
        ? raw.preset
        : "md";
    const locked = preset === "inf" ? false : Boolean(raw.locked);
    const colRatio =
      typeof raw.colRatio === "number" && Number.isFinite(raw.colRatio) && raw.colRatio > 0
        ? Math.max(0.15, Math.min(8.0, Math.round(raw.colRatio * 1000) / 1000))
        : undefined;
    const rows =
      typeof raw.rows === "number" && Number.isFinite(raw.rows)
        ? Math.max(2, Math.min(200, Math.round(raw.rows)))
        : undefined;
    return {
      preset,
      ...(colRatio !== undefined ? { colRatio } : {}),
      ...(rows !== undefined ? { rows } : {}),
      locked
    };
  }
  return { preset: "md", locked: false };
}

export function areFlowWindowSizeConfigsEqual(a: FlowWindowSizeConfig, b: FlowWindowSizeConfig): boolean {
  return (
    a.preset === b.preset &&
    Boolean(a.locked) === Boolean(b.locked) &&
    (a.colRatio ?? undefined) === (b.colRatio ?? undefined) &&
    (a.rows ?? undefined) === (b.rows ?? undefined)
  );
}
export type StartupPageMode = "none" | "folder-board" | "note" | "command";
// [ID 6.1.16] 가상 카드(직속 파일·최근 수정 파일) 정렬·크기·접힘 공용 키 -> 고아 경로 정리(GC) 대상에서 항상 보호함.
export const ROOT_CARD_ORDER_KEY = "__root__";
export const RECENT_CARD_ORDER_KEY = "__recent__";
export type HighlightColor = "gray" | "yellow" | "green" | "blue" | "purple" | "pink" | "orange";
export const HIGHLIGHT_COLORS: readonly HighlightColor[] = [
  "gray",
  "yellow",
  "green",
  "blue",
  "purple",
  "pink",
  "orange"
] as const;

export interface FolderBoardSettings {
  languageMode: LanguageMode;
  gridCols: LayoutColumns;
  sortBy: SortMode;
  openBehavior: OpenBehavior;
  verticalEdgeBehavior: VerticalEdgeBehavior;
  // [ID 6.1.1] 영속적 하위 폴더 펼침 상태
  expandedFolders: string[];
  // [ID 6.1.3] 레이아웃 모드별(flow/vertical/horizontal) 독립 폴더 순서 영속화
  // -> 한 모드에서 배치한 카드 순서가 다른 모드 레이아웃을 건드리지 않도록 완전 분리함.
  folderOrderByMode: Record<LayoutColumns, Record<string, string[]>>;
  folderOrder?: Record<string, string[]>;
  // [ID 6.1.4] Flow 모드에서 접어둔 폴더 섹션 경로 목록
  collapsedFlowSections: string[];
  // [ID 6.1.5] Flow 모드 폴더별 상대 높이(1/3·1/2·1열·∞·수동 비율+잠금) · 다단 폭 · 우측 분할 편집창 비율 영속화
  flowWindowSizes: Record<string, FlowWindowSizeSpec>;
  // [ID 6.1.20] 폴더별 개별 파일 정렬 오버라이드 (미지정 시 전역 sortBy 따름)
  folderSortModes: Record<string, SortMode>;
  expandedFlowWindows?: string[];
  flowColumnWidth: number;
  // [ID 6.1.18] Flow 열 분할 스냅 모드 토글(기본 켜짐) 및 희망 분할 수(기본 4분할 · 초광폭 6분할 초과 허용)
  flowSplitMode: boolean;
  flowCols: number;
  quickLookSplitRatio: number;
  // [ID 6.1.6] 커맨드 팔레트(Cmd+P) 사용자 지정 검색 별칭 · 탭 자동 고정 · 좌측 패널 자동 접힘
  openCommandAlias: string;
  // [ID 6.1.7] Vertical/Horizontal 모드별 드래그 열 분할 수(1~6) 및 독립 12분할 카드 높이(3=1/4 .. 12=전체) 영속화
  verticalCols: number;
  horizontalCols: number;
  cardRowUnitsByMode: Record<"vertical" | "horizontal", Record<string, number>>;
  cardRowUnits?: Record<string, number>;
  tallGridCards?: string[];
  autoPinTab: boolean;
  autoCollapseLeftSidebar: boolean;
  showReturnButtonInNoteHeader: boolean;
  // [ID 6.1.10] 탭 상단 헤더 오른쪽(⋮ 왼쪽) 볼트 전환·북마크·설정 일괄 표시 여부
  showHeaderUtilityButtons: boolean;
  // [ID 6.1.8] 옵시디언 시작 시 자동으로 열 화면 설정 (기존 탭 유지)
  startupPageMode: StartupPageMode;
  startupNotePath: string;
  startupCommandId: string;
  // [ID 6.1.9] 루트 보드 최근 수정 파일 가상 카드 표시 여부 및 개수(5/10/15/20)
  showRecentFilesCard: boolean;
  recentFilesCount: number;
  // [ID 6.1.11] 파일·폴더 이름 텍스트 형광펜 색상 · 굵게(Bold) 강조 및 최근 사용 형광펜 색상
  itemHighlights: Record<string, HighlightColor>;
  boldItems: string[];
  lastHighlightColor: HighlightColor;
  // [ID 6.1.14] 폴더 내 상단 고정(Pin) 항목 경로 배열 (배열 순서 = 사용자 고정·드래그 순서)
  pinnedItems: string[];
  // [ID 6.1.15] Flow 모드 하위 폴더 세로 가이드선 호버·선택 시 표시 여부 (기본 꺼짐)
  showFlowSubfolderGuides: boolean;
  // [ID 6.1.17] Flow 모드 카드 상시 테두리·배경 표시 토글 (실험 비교용 · 기본 켜짐)
  showFlowCardBorders: boolean;
  // [ID 6.1.16] 오프라인 삭제·이동 고아 경로 14일 유예 GC(Mark-and-Sweep) 추적 맵 (비어 있으면 저장 생략)
  // -> 동기화 지연·Git 브랜치 전환 중 오삭제를 막기 위해 최초 부재 감지 시각(ms)만 기록하고, 14일 연속 부재 시 영구 정리함.
  missingPaths?: Record<string, number>;
}

export const DEFAULT_SETTINGS: FolderBoardSettings = {
  languageMode: "auto",
  gridCols: "flow",
  // [ID 6.1.13] 신규 설치 첫인상 최적화 -> 최근 수정순 · 탭 자동 고정 · 좌측 패널 자동 접기를 기본 활성화함
  sortBy: "mtime",
  openBehavior: "same-tab",
  verticalEdgeBehavior: "adaptive",
  expandedFolders: [],
  folderOrderByMode: { flow: {}, vertical: {}, horizontal: {} },
  collapsedFlowSections: [],
  flowWindowSizes: {},
  folderSortModes: {},
  flowColumnWidth: 270,
  flowSplitMode: true,
  flowCols: 4,
  quickLookSplitRatio: 0.4,
  openCommandAlias: "",
  verticalCols: 3,
  horizontalCols: 3,
  cardRowUnitsByMode: { vertical: {}, horizontal: {} },
  autoPinTab: true,
  autoCollapseLeftSidebar: true,
  showReturnButtonInNoteHeader: true,
  showHeaderUtilityButtons: true,
  startupPageMode: "none",
  startupNotePath: "",
  startupCommandId: "",
  showRecentFilesCard: false,
  recentFilesCount: 15,
  itemHighlights: {},
  boldItems: [],
  lastHighlightColor: "gray",
  pinnedItems: [],
  showFlowSubfolderGuides: false,
  showFlowCardBorders: true
};

export interface CardTreeItem {
  type: "folder" | "file";
  key: string;
  path: string;
  name: string;
  depth: number;
  expanded?: boolean;
  childCount?: number;
  mtime?: number;
}

export interface BoardCardModel {
  isRootCard: boolean;
  isRecentCard?: boolean;
  folderPath: string;
  title: string;
  totalCount: number;
  items: CardTreeItem[];
  isCollapsedSection?: boolean;
}

export interface MoveUndoEntry {
  kind: "move";
  moves: Array<{
    fromPath: string;
    toPath: string;
  }>;
}

export interface StyleUndoEntry {
  kind: "style";
  items: Array<{
    path: string;
    prevHighlight: HighlightColor | null;
    prevBold: boolean;
  }>;
}

// [ID 6.1.12] 카드 크기 일괄 적용 실행 취소(Cmd+Z) 스냅샷 타입 (Flow / Vertical·Horizontal 공용)
export interface FlowSizeUndoEntry {
  kind: "flow-size";
  entries: Array<{
    key: string;
    prevSpec: FlowWindowSizeSpec | undefined;
  }>;
}

export interface GridSizeUndoEntry {
  kind: "grid-size";
  mode: "vertical" | "horizontal";
  entries: Array<{
    key: string;
    prevUnits: number | null;
  }>;
}

export interface PinUndoEntry {
  kind: "pin";
  prevPinnedItems: string[];
}

export type BoardUndoEntry = MoveUndoEntry | StyleUndoEntry | FlowSizeUndoEntry | GridSizeUndoEntry | PinUndoEntry;
