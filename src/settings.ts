// [ID 6.4] Folder Board 플러그인 설정 탭 (한/영 i18n 즉시 전환 지원)
// -> 언어, 커맨드 별칭, 레이아웃(Flow/Vertical/Horizontal), 정렬, 열기 방식, 탭 고정, 좌측 패널 자동 접기, 단축키 안내를 관리함.
import { App, Command, FuzzySuggestModal, PluginSettingTab, Setting, TFile } from "obsidian";
import { i18n } from "./i18n";
import type FolderBoardPlugin from "./main";
import { renderShortcutsGrid } from "./shortcuts";
import type {
  LanguageMode,
  LayoutColumns,
  OpenBehavior,
  SortMode,
  StartupPageMode,
  VerticalEdgeBehavior
} from "./types";

interface ObsidianCommandsInternal {
  commands?: Record<string, Command>;
  listCommands?: () => Command[];
}

// [ID 6.4.7] 시작 페이지용 볼트 노트 퍼지 검색 모달
// -> 경로를 직접 타이핑하지 않고 한글·영문 검색으로 원하는 노트/캔버스를 즉시 지정함.
export class StartupNoteSuggestModal extends FuzzySuggestModal<TFile> {
  private onSelect: (file: TFile) => void;

  constructor(app: App, onSelect: (file: TFile) => void) {
    super(app);
    this.onSelect = onSelect;
    this.setPlaceholder(i18n.startupNoteModalPlaceholder());
  }

  getItems(): TFile[] {
    return this.app.vault.getFiles().sort((a, b) => {
      const aMd = a.extension === "md" ? 0 : 1;
      const bMd = b.extension === "md" ? 0 : 1;
      if (aMd !== bMd) return aMd - bMd;
      return a.path.localeCompare(b.path, undefined, { numeric: true });
    });
  }

  getItemText(file: TFile): string {
    return file.path;
  }

  onChooseItem(file: TFile): void {
    this.onSelect(file);
  }
}

// [ID 6.4.8] 시작 페이지용 설치된 전체 커맨드 퍼지 검색 모달 (캘린더 메모 등 타 플러그인 명령어 지원)
export class StartupCommandSuggestModal extends FuzzySuggestModal<Command> {
  private onSelect: (cmd: Command) => void;

  constructor(app: App, onSelect: (cmd: Command) => void) {
    super(app);
    this.onSelect = onSelect;
    this.setPlaceholder(i18n.startupCmdModalPlaceholder());
  }

  getItems(): Command[] {
    const cmds = (this.app as unknown as { commands?: ObsidianCommandsInternal }).commands;
    const list = cmds?.listCommands ? cmds.listCommands() : Object.values(cmds?.commands ?? {});
    return list
      .filter((c) => Boolean(c?.id && c?.name))
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
  }

  getItemText(cmd: Command): string {
    return cmd.name;
  }

  onChooseItem(cmd: Command): void {
    this.onSelect(cmd);
  }
}

export class FolderBoardSettingTab extends PluginSettingTab {
  private plugin: FolderBoardPlugin;

  constructor(app: App, plugin: FolderBoardPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    // [ID 6.4.5] 언어 선택 (자동 = 옵시디언 한국어 시 한국어, 그 외 영어 / 수동 강제 선택 가능)
    new Setting(containerEl)
      .setName(i18n.settingLanguageName())
      .setDesc(i18n.settingLanguageDesc())
      .addDropdown((dd) =>
        dd
          .addOption("auto", i18n.settingLanguageAuto())
          .addOption("en", i18n.settingLanguageEn())
          .addOption("ko", i18n.settingLanguageKo())
          .setValue(this.plugin.settings.languageMode)
          .onChange(async (value) => {
            await this.plugin.setLanguageModeSetting(value as LanguageMode);
            this.display();
          })
      );

    // [ID 6.4.2] 커맨드 팔레트(Cmd+P) 사용자 지정 검색 별칭 (한영 전환 없이 즉시 호출)
    new Setting(containerEl)
      .setName(i18n.settingCmdAliasName())
      .setDesc(i18n.settingCmdAliasDesc())
      .addText((text) =>
        text
          .setPlaceholder(i18n.settingCmdAliasPlaceholder())
          .setValue(this.plugin.settings.openCommandAlias)
          .onChange(async (value) => {
            this.plugin.settings.openCommandAlias = value;
            this.plugin.syncCommandNames();
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName(i18n.settingLayoutName())
      .setDesc(i18n.settingLayoutDesc())
      .addDropdown((dd) =>
        dd
          .addOption("flow", i18n.settingLayoutFlow())
          .addOption("horizontal", i18n.settingLayoutHorizontal())
          .addOption("vertical", i18n.settingLayoutVertical())
          .setValue(this.plugin.settings.gridCols)
          .onChange(async (value) => {
            this.plugin.settings.gridCols = value as LayoutColumns;
            await this.plugin.saveSettings();
            this.plugin.refreshOpenViews();
          })
      );

    new Setting(containerEl)
      .setName(i18n.settingSortName())
      .addDropdown((dd) =>
        dd
          .addOption("name", i18n.settingSortOptName())
          .addOption("mtime", i18n.settingSortOptMtime())
          .setValue(this.plugin.settings.sortBy)
          .onChange(async (value) => {
            this.plugin.settings.sortBy = value as SortMode;
            await this.plugin.saveSettings();
            this.plugin.refreshOpenViews();
          })
      );

    new Setting(containerEl)
      .setName(i18n.settingOpenBehaviorName())
      .addDropdown((dd) =>
        dd
          .addOption("same-tab", i18n.settingOpenSameTab())
          .addOption("new-tab", i18n.settingOpenNewTab())
          .setValue(this.plugin.settings.openBehavior)
          .onChange(async (value) => {
            this.plugin.settings.openBehavior = value as OpenBehavior;
            await this.plugin.saveSettings();
          })
      );

    // [ID 6.4.3] 폴더 보드 탭 자동 고정(Pin) 토글 -> 보드 상단 핀 버튼과 양방향 동기화
    new Setting(containerEl)
      .setName(i18n.settingAutoPinName())
      .setDesc(i18n.settingAutoPinDesc())
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.autoPinTab).onChange(async (value) => {
          this.plugin.settings.autoPinTab = value;
          await this.plugin.saveSettings();
          this.plugin.syncOpenBoardPinState(value);
        })
      );

    // [ID 6.4.4] Folder Board 활성 시 좌측 패널(기본 탐색기) 스마트 자동 접힘·복원 토글
    new Setting(containerEl)
      .setName(i18n.settingAutoCollapseName())
      .setDesc(i18n.settingAutoCollapseDesc())
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.autoCollapseLeftSidebar).onChange(async (value) => {
          await this.plugin.setAutoCollapseLeftSidebar(value);
        })
      );

    // [ID 6.4.6] 노트 상단 좌측(← → 옆) Folder Board 복귀 버튼 표시 토글
    new Setting(containerEl)
      .setName(i18n.settingNoteHeaderReturnName())
      .setDesc(i18n.settingNoteHeaderReturnDesc())
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.showReturnButtonInNoteHeader).onChange(async (value) => {
          this.plugin.settings.showReturnButtonInNoteHeader = value;
          await this.plugin.saveSettings();
          this.plugin.syncLeafReturnButtons();
        })
      );

    // [ID 6.4.10] 탭 상단 헤더 우측(⋮ 왼쪽) 볼트 전환·북마크·설정 버튼 일괄 표시 토글
    new Setting(containerEl)
      .setName(i18n.settingHeaderUtilityName())
      .setDesc(i18n.settingHeaderUtilityDesc())
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.showHeaderUtilityButtons).onChange(async (value) => {
          this.plugin.settings.showHeaderUtilityButtons = value;
          await this.plugin.saveSettings();
          this.plugin.syncLeafReturnButtons();
        })
      );

    // [ID 6.4.9] 옵시디언 시작 시 자동으로 열 화면 설정 (기존 탭 유지, 폴더 보드·노트·타 플러그인 명령어 선택)
    new Setting(containerEl)
      .setName(i18n.settingStartupPageName())
      .setDesc(i18n.settingStartupPageDesc())
      .addDropdown((dd) =>
        dd
          .addOption("none", i18n.settingStartupOptNone())
          .addOption("folder-board", i18n.settingStartupOptBoard())
          .addOption("note", i18n.settingStartupOptNote())
          .addOption("command", i18n.settingStartupOptCommand())
          .setValue(this.plugin.settings.startupPageMode)
          .onChange(async (value) => {
            this.plugin.settings.startupPageMode = value as StartupPageMode;
            await this.plugin.saveSettings();
            this.plugin.syncOpenBoardStartupState();
            this.display();
          })
      );

    if (this.plugin.settings.startupPageMode === "note") {
      const curNote = this.plugin.settings.startupNotePath;
      const noteSetting = new Setting(containerEl)
        .setName(i18n.settingStartupNoteName())
        .setDesc(i18n.settingStartupNoteDesc(curNote))
        .addButton((btn) =>
          btn.setButtonText(i18n.settingStartupNoteChoose()).onClick(() => {
            new StartupNoteSuggestModal(this.app, (file) => {
              this.plugin.settings.startupNotePath = file.path;
              void this.plugin.saveSettings().then(() => {
                this.plugin.syncOpenBoardStartupState();
                this.display();
              });
            }).open();
          })
        );
      if (curNote) {
        noteSetting.addButton((btn) =>
          btn.setButtonText(i18n.settingStartupNoteClear()).onClick(async () => {
            this.plugin.settings.startupNotePath = "";
            await this.plugin.saveSettings();
            this.plugin.syncOpenBoardStartupState();
            this.display();
          })
        );
      }
    } else if (this.plugin.settings.startupPageMode === "command") {
      const cmdId = this.plugin.settings.startupCommandId;
      const cmds = (this.app as unknown as { commands?: ObsidianCommandsInternal }).commands;
      const resolvedCmd = cmdId ? cmds?.commands?.[cmdId] : undefined;
      const displayLabel = resolvedCmd?.name || cmdId;
      const unavailable = Boolean(cmdId && !resolvedCmd);
      const cmdSetting = new Setting(containerEl)
        .setName(i18n.settingStartupCmdName())
        .setDesc(i18n.settingStartupCmdDesc(displayLabel, unavailable))
        .addButton((btn) =>
          btn.setButtonText(i18n.settingStartupCmdChoose()).onClick(() => {
            new StartupCommandSuggestModal(this.app, (cmd) => {
              this.plugin.settings.startupCommandId = cmd.id;
              void this.plugin.saveSettings().then(() => {
                this.plugin.syncOpenBoardStartupState();
                this.display();
              });
            }).open();
          })
        );
      if (cmdId) {
        cmdSetting.addButton((btn) =>
          btn.setButtonText(i18n.settingStartupCmdClear()).onClick(async () => {
            this.plugin.settings.startupCommandId = "";
            await this.plugin.saveSettings();
            this.plugin.syncOpenBoardStartupState();
            this.display();
          })
        );
      }
    }

    // [ID 6.4.10] 루트 보드 최근 수정 파일 카드 표시 토글 및 개수 선택 (5/10/15/20)
    new Setting(containerEl)
      .setName(i18n.settingRecentCardName())
      .setDesc(i18n.settingRecentCardDesc())
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.showRecentFilesCard).onChange(async (value) => {
          this.plugin.settings.showRecentFilesCard = value;
          await this.plugin.saveSettings();
          this.plugin.refreshOpenViews();
          this.display();
        })
      );

    if (this.plugin.settings.showRecentFilesCard) {
      new Setting(containerEl)
        .setName(i18n.settingRecentCountName())
        .setDesc(i18n.settingRecentCountDesc())
        .addDropdown((dd) =>
          dd
            .addOption("5", i18n.recentCountOption(5))
            .addOption("10", i18n.recentCountOption(10))
            .addOption("15", i18n.recentCountOption(15))
            .addOption("20", i18n.recentCountOption(20))
            .setValue(String(this.plugin.settings.recentFilesCount))
            .onChange(async (value) => {
              const parsed = Number(value);
              this.plugin.settings.recentFilesCount = Number.isFinite(parsed) ? parsed : 15;
              await this.plugin.saveSettings();
              this.plugin.refreshOpenViews();
            })
        );
    }

    new Setting(containerEl)
      .setName(i18n.settingFlowSubfolderGuidesName())
      .setDesc(i18n.settingFlowSubfolderGuidesDesc())
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.showFlowSubfolderGuides).onChange(async (value) => {
          await this.plugin.setShowFlowSubfolderGuides(value);
        })
      );

    new Setting(containerEl)
      .setName(i18n.settingEdgeBehaviorName())
      .setDesc(i18n.settingEdgeBehaviorDesc())
      .addDropdown((dd) =>
        dd
          .addOption("adaptive", i18n.settingEdgeAdaptive())
          .addOption("loop", i18n.settingEdgeLoop())
          .setValue(this.plugin.settings.verticalEdgeBehavior)
          .onChange(async (value) => {
            this.plugin.settings.verticalEdgeBehavior = value as VerticalEdgeBehavior;
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName(i18n.settingResetOrderName())
      .setDesc(i18n.settingResetOrderDesc())
      .addButton((btn) =>
        btn.setButtonText(i18n.reset()).onClick(async () => {
          await this.plugin.resetAllFolderOrders();
          this.plugin.refreshOpenViews();
        })
      );

    new Setting(containerEl)
      .setName(i18n.settingResetExpandedName())
      .addButton((btn) =>
        btn.setButtonText(i18n.reset()).onClick(async () => {
          await this.plugin.resetAllExpandedStates();
          this.plugin.refreshOpenViews();
        })
      );

    // [ID 6.4.1] 설정 탭 하단 단축키 치트시트
    new Setting(containerEl).setName(i18n.settingShortcutsHeading()).setHeading();
    const shortcutWrap = containerEl.createDiv({ cls: "fb-settings-shortcuts" });
    renderShortcutsGrid(shortcutWrap);
  }
}
