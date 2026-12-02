// [ID 6.8] 플러그인 무관(ViewRegistry 기반) 안전 파일 열기 판별 + 경량 텍스트 편집 뷰 + 미지원 파일 안내 뷰
// -> 옵시디언/타 플러그인이 등록한 뷰를 최우선 존중하고, 미등록 텍스트 파일은 내부 편집창에서 열며,
// -> 미지원 바이너리(.ppt/.docx 등)는 외부 OS 앱 자동 실행을 원천 차단함.

import { App, ItemView, TextFileView, TFile, WorkspaceLeaf, setIcon } from "obsidian";
import { i18n } from "./i18n";

export const VIEW_TYPE_PLAIN_TEXT = "folder-board-text-view";
export const VIEW_TYPE_UNSUPPORTED_PREVIEW = "folder-board-unsupported-preview";

const PLAIN_TEXT_MAX_EDIT_CHARS = 1_000_000;

const CORE_FALLBACK_EXTENSIONS = new Set<string>([
  "md",
  "canvas",
  "base",
  "pdf",
  "png",
  "jpg",
  "jpeg",
  "gif",
  "bmp",
  "svg",
  "webp",
  "avif",
  "mp3",
  "wav",
  "m4a",
  "ogg",
  "3gp",
  "flac",
  "mp4",
  "webm",
  "ogv",
  "mov",
  "mkv"
]);

const PLAIN_TEXT_EXTENSIONS = new Set<string>([
  "txt",
  "json",
  "jsonc",
  "jsonl",
  "yaml",
  "yml",
  "toml",
  "xml",
  "csv",
  "tsv",
  "log",
  "ini",
  "cfg",
  "conf",
  "env",
  "properties",
  "css",
  "scss",
  "sass",
  "less",
  "js",
  "mjs",
  "cjs",
  "jsx",
  "ts",
  "mts",
  "cts",
  "tsx",
  "html",
  "htm",
  "py",
  "sh",
  "bash",
  "zsh",
  "fish",
  "sql",
  "java",
  "kt",
  "kts",
  "swift",
  "c",
  "h",
  "cpp",
  "cc",
  "hpp",
  "cs",
  "go",
  "rs",
  "rb",
  "php",
  "lua",
  "r",
  "tex",
  "bib",
  "rst",
  "adoc",
  "org",
  "diff",
  "patch",
  "gitignore",
  "dockerignore",
  "editorconfig",
  "npmrc",
  "prettierrc",
  "eslintrc"
]);

interface ViewRegistryLike {
  getTypeByExtension?: (ext: string) => string | null | undefined;
  typeByExtension?: Record<string, string>;
}

interface AppWithInternals {
  viewRegistry?: ViewRegistryLike;
  openWithDefaultApp?: (path: string) => void;
}

export type FileOpenStrategy = "native" | "plain-text" | "unsupported";

// [ID 6.8.1] 옵시디언 코어 및 설치된 모든 커뮤니티 플러그인의 viewRegistry를 동적 조회
// -> 특정 플러그인 이름을 하드코딩하지 않고, 어떤 문서/코드 뷰어 플러그인이든 등록돼 있으면 즉시 native로 위임함.
export function hasRegisteredObsidianView(app: App, extension: string): boolean {
  const ext = (extension || "").trim().toLowerCase();
  if (!ext) return false;

  const vr = (app as unknown as AppWithInternals).viewRegistry;
  if (vr) {
    if (typeof vr.getTypeByExtension === "function") {
      const registered = vr.getTypeByExtension(ext);
      return typeof registered === "string" && registered.length > 0;
    }
    if (vr.typeByExtension && typeof vr.typeByExtension === "object") {
      const registered = vr.typeByExtension[ext];
      return typeof registered === "string" && registered.length > 0;
    }
  }
  return CORE_FALLBACK_EXTENSIONS.has(ext);
}

export function isPlainTextExtension(extension: string): boolean {
  const ext = (extension || "").trim().toLowerCase();
  return ext.length > 0 && PLAIN_TEXT_EXTENSIONS.has(ext);
}

export function resolveFileOpenStrategy(app: App, file: TFile): FileOpenStrategy {
  if (hasRegisteredObsidianView(app, file.extension)) return "native";
  if (isPlainTextExtension(file.extension)) return "plain-text";
  return "unsupported";
}

// [ID 6.8.2] 미등록 텍스트/코드 파일(.json, .txt, .yaml 등) 경량 내장 편집기 (TextFileView)
// -> registerExtensions를 등록하지 않아 타 JSON/코드 플러그인과 절대 충돌하지 않으며,
// -> Folder Board에서 열 때만 IDE 실행 대신 옵시디언 탭/빠른 편집창 안에서 안전하게 읽기·편집·자동 저장함.
export class PlainTextFileView extends TextFileView {
  private bannerEl: HTMLElement | null = null;
  private textareaEl: HTMLTextAreaElement | null = null;
  private isReadOnlyLarge = false;

  constructor(leaf: WorkspaceLeaf) {
    super(leaf);
  }

  getViewType(): string {
    return VIEW_TYPE_PLAIN_TEXT;
  }

  getDisplayText(): string {
    return this.file?.name ?? i18n.plainTextViewTitle();
  }

  getIcon(): string {
    return "file-code";
  }

  canAcceptExtension(extension: string): boolean {
    return isPlainTextExtension(extension);
  }

  async onOpen(): Promise<void> {
    this.contentEl.empty();
    this.contentEl.addClass("fb-plain-text-view");

    this.bannerEl = this.contentEl.createDiv({ cls: "fb-plain-text-banner is-hidden" });
    this.textareaEl = this.contentEl.createEl("textarea", {
      cls: "fb-plain-text-editor",
      attr: {
        spellcheck: "false",
        "aria-label": i18n.plainTextViewTitle()
      }
    });

    this.textareaEl.addEventListener("input", () => {
      if (!this.textareaEl || this.isReadOnlyLarge) return;
      this.data = this.textareaEl.value;
      this.requestSave();
    });

    this.textareaEl.addEventListener("keydown", (e: KeyboardEvent) => {
      if (e.key === "Tab" && !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey && !this.isReadOnlyLarge) {
        if (!this.textareaEl) return;
        e.preventDefault();
        const start = this.textareaEl.selectionStart;
        const end = this.textareaEl.selectionEnd;
        const val = this.textareaEl.value;
        this.textareaEl.value = `${val.slice(0, start)}  ${val.slice(end)}`;
        this.textareaEl.selectionStart = start + 2;
        this.textareaEl.selectionEnd = start + 2;
        this.data = this.textareaEl.value;
        this.requestSave();
      }
    });
  }

  async onClose(): Promise<void> {
    this.bannerEl = null;
    this.textareaEl = null;
    this.contentEl.empty();
  }

  getViewData(): string {
    return this.textareaEl && !this.isReadOnlyLarge ? this.textareaEl.value : this.data;
  }

  setViewData(data: string, clear: boolean): void {
    this.data = data;
    if (!this.textareaEl) return;

    this.isReadOnlyLarge = data.length > PLAIN_TEXT_MAX_EDIT_CHARS;
    this.textareaEl.readOnly = this.isReadOnlyLarge;

    if (this.bannerEl) {
      if (this.isReadOnlyLarge) {
        this.bannerEl.setText(i18n.plainTextLargeFileNotice());
        this.bannerEl.removeClass("is-hidden");
      } else {
        this.bannerEl.empty();
        this.bannerEl.addClass("is-hidden");
      }
    }

    if (this.textareaEl.value !== data) {
      this.textareaEl.value = data;
    }
    if (clear) {
      this.textareaEl.scrollTop = 0;
      this.textareaEl.scrollLeft = 0;
    }
  }

  clear(): void {
    this.data = "";
    this.isReadOnlyLarge = false;
    if (this.textareaEl) {
      this.textareaEl.value = "";
      this.textareaEl.readOnly = false;
    }
    if (this.bannerEl) {
      this.bannerEl.empty();
      this.bannerEl.addClass("is-hidden");
    }
  }

  focusEditor(): void {
    this.textareaEl?.focus();
  }

  getEditorSnapshot(): { selectionStart: number; selectionEnd: number; scrollTop: number } | null {
    if (!this.textareaEl) return null;
    return {
      selectionStart: this.textareaEl.selectionStart,
      selectionEnd: this.textareaEl.selectionEnd,
      scrollTop: this.textareaEl.scrollTop
    };
  }

  restoreEditorSnapshot(snap: { selectionStart: number; selectionEnd: number; scrollTop: number }): void {
    if (!this.textareaEl) return;
    this.textareaEl.selectionStart = snap.selectionStart;
    this.textareaEl.selectionEnd = snap.selectionEnd;
    this.textareaEl.scrollTop = snap.scrollTop;
    this.textareaEl.focus();
  }

  hasTextSelection(): boolean {
    if (!this.textareaEl) return false;
    return this.textareaEl.selectionStart !== this.textareaEl.selectionEnd;
  }
}

// [ID 6.8.3] 빠른 편집(Space) 중 미지원 바이너리 파일(.ppt/.docx 등) 포커스 시 외부 앱 대신 표시하는 안전 안내 뷰
// -> 방향키/클릭으로 지나칠 때 파워포인트 등이 갑자기 실행되지 않고, 필요할 때만 명시적 버튼으로 기본 앱을 열게 함.
export class UnsupportedPreviewView extends ItemView {
  private filePath = "";

  constructor(leaf: WorkspaceLeaf) {
    super(leaf);
  }

  getViewType(): string {
    return VIEW_TYPE_UNSUPPORTED_PREVIEW;
  }

  getDisplayText(): string {
    if (!this.filePath) return i18n.unsupportedPreviewTitle();
    const parts = this.filePath.split("/");
    return parts[parts.length - 1] || this.filePath;
  }

  getIcon(): string {
    return "file-warning";
  }

  getState(): Record<string, unknown> {
    return { filePath: this.filePath };
  }

  async setState(state: unknown, result: { history: boolean }): Promise<void> {
    const nextPath =
      state && typeof state === "object" && "filePath" in state && typeof (state as { filePath?: unknown }).filePath === "string"
        ? (state as { filePath: string }).filePath
        : "";
    this.filePath = nextPath;
    this.render();
    await super.setState(state, result);
  }

  async onOpen(): Promise<void> {
    this.render();
  }

  async onClose(): Promise<void> {
    this.contentEl.empty();
  }

  private render(): void {
    this.contentEl.empty();
    this.contentEl.addClass("fb-unsupported-view");

    const card = this.contentEl.createDiv({ cls: "fb-unsupported-card" });
    const iconEl = card.createDiv({ cls: "fb-unsupported-icon" });
    setIcon(iconEl, "file-warning");

    const file = this.filePath ? this.app.vault.getAbstractFileByPath(this.filePath) : null;
    const ext = file instanceof TFile ? file.extension : "";

    card.createDiv({ cls: "fb-unsupported-filename", text: this.getDisplayText() });
    card.createDiv({ cls: "fb-unsupported-title", text: i18n.unsupportedPreviewHeading(ext) });
    card.createDiv({ cls: "fb-unsupported-desc", text: i18n.unsupportedPreviewDesc() });

    if (file instanceof TFile) {
      const openBtn = card.createEl("button", {
        cls: "mod-cta fb-unsupported-open-btn",
        text: i18n.openInDefaultApp()
      });
      openBtn.addEventListener("click", () => {
        (this.app as unknown as AppWithInternals).openWithDefaultApp?.(file.path);
      });
    }
  }
}
