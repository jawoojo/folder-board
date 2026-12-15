var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => FolderBoardPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian8 = require("obsidian");

// src/board-view.ts
var import_obsidian7 = require("obsidian");

// src/i18n.ts
var import_obsidian = require("obsidian");
var currentLanguageMode = "auto";
function detectObsidianLocale() {
  let raw = "";
  try {
    raw = typeof import_obsidian.getLanguage === "function" ? (0, import_obsidian.getLanguage)() || "" : "";
  } catch {
    raw = "";
  }
  if (!raw && typeof import_obsidian.moment?.locale === "function") {
    raw = import_obsidian.moment.locale() || "";
  }
  if (!raw && typeof document !== "undefined") {
    raw = document.documentElement?.lang || "";
  }
  return raw.toLowerCase().startsWith("ko") ? "ko" : "en";
}
function setLanguageMode(mode) {
  currentLanguageMode = mode;
}
function getResolvedLocale(mode = currentLanguageMode) {
  if (mode === "ko" || mode === "en") return mode;
  return detectObsidianLocale();
}
function isKoreanLocale() {
  return getResolvedLocale() === "ko";
}
function tr(ko, en) {
  return isKoreanLocale() ? ko : en;
}
var i18n = {
  // Common
  cancel: () => tr("\uCDE8\uC18C", "Cancel"),
  create: () => tr("\uC0DD\uC131", "Create"),
  rename: () => tr("\uC774\uB984 \uBC14\uAFB8\uAE30", "Rename"),
  renameConfirm: () => tr("\uBCC0\uACBD", "Rename"),
  delete: () => tr("\uC0AD\uC81C", "Delete"),
  deleteCount: (n) => tr(`\uC0AD\uC81C (${n}\uAC1C)`, `Delete (${n} items)`),
  reset: () => tr("\uCD08\uAE30\uD654", "Reset"),
  newNote: () => tr("\uC0C8 \uB178\uD2B8", "New note"),
  newFolder: () => tr("\uC0C8 \uD3F4\uB354", "New folder"),
  openInNewTab: () => tr("\uC0C8 \uD0ED\uC5D0\uC11C \uC5F4\uAE30", "Open in new tab"),
  emptyCard: () => tr("\uBE44\uC5B4 \uC788\uC74C", "Empty"),
  noMatches: () => tr("\uC77C\uCE58\uD558\uB294 \uD56D\uBAA9\uC774 \uC5C6\uC2B5\uB2C8\uB2E4", "No matching items"),
  directPill: () => tr("\uC9C1\uC18D", "Direct"),
  // Explorer launch & Command Palette
  explorerLaunchAria: () => tr("Folder Board \uC5F4\uAE30 (\u2318/Ctrl+\uD074\uB9AD: \uD604\uC7AC \uD3F4\uB354)", "Open Folder Board (\u2318/Ctrl+click: current folder)"),
  noteHeaderReturnAria: () => {
    const mod = import_obsidian.Platform.isMacOS ? "\u2318" : "Ctrl";
    const alt = import_obsidian.Platform.isMacOS ? "Option" : "Alt";
    return tr(
      `\uD604\uC7AC \uD0ED \uB2EB\uACE0 Folder Board\uB85C \uB3CC\uC544\uAC00\uAE30 (${alt}+\uD074\uB9AD: \uD0ED \uC720\uC9C0 \xB7 ${mod}+\uD074\uB9AD: \uC774 \uB178\uD2B8\uC758 \uD3F4\uB354)`,
      `Close tab & return to Folder Board (${alt}+click: keep tab \xB7 ${mod}+click: this note's folder)`
    );
  },
  defaultCommandAlias: () => tr("\uD3F4\uB354 \uBCF4\uB4DC \uC5F4\uAE30", ""),
  closeAndReturnCommandLabel: () => tr(
    "Close current tab & return to Folder Board \xB7 \uD604\uC7AC \uD0ED \uB2EB\uACE0 \uD3F4\uB354 \uBCF4\uB4DC\uB85C \uB3CC\uC544\uAC00\uAE30",
    "Close current tab & return to Folder Board"
  ),
  currentFolderSuffix: () => tr("\uD604\uC7AC \uD3F4\uB354", "current folder"),
  // Toolbar & Buttons
  parentFolderAria: () => tr("\uC0C1\uC704 \uD3F4\uB354 (Backspace)", "Parent folder (Backspace)"),
  searchPlaceholder: () => tr("\uAC80\uC0C9...", "Search..."),
  clearSearchAria: () => tr("\uAC80\uC0C9 \uC9C0\uC6B0\uAE30", "Clear search"),
  layoutFlowAria: () => tr("Flow \uBAA8\uB4DC \u2014 \uC5F0\uC18D \uB2E4\uB2E8 \uD2B8\uB9AC (\uAE30\uBCF8)", "Flow mode \u2014 Continuous multi-column tree (default)"),
  layoutVerticalAria: () => tr("Vertical \uBAA8\uB4DC \u2014 \uC138\uB85C \uC2A4\uD06C\uB864 \uCE74\uB4DC (\uACBD\uACC4 \uB4DC\uB798\uADF8 \uBD84\uD560)", "Vertical mode \u2014 Vertical scroll cards (drag borders to split)"),
  layoutHorizontalAria: () => tr("Horizontal \uBAA8\uB4DC \u2014 \uAC00\uB85C \uC2A4\uD06C\uB864 \uCE74\uB4DC (\uACBD\uACC4 \uB4DC\uB798\uADF8 \uBD84\uD560)", "Horizontal mode \u2014 Horizontal scroll cards (drag borders to split)"),
  fileSortNameAria: () => tr("\uD30C\uC77C \uC815\uB82C: \uC774\uB984\uC21C", "File sort: Name"),
  fileSortMtimeAria: () => tr("\uD30C\uC77C \uC815\uB82C: \uCD5C\uADFC \uC218\uC815\uC21C", "File sort: Modified time"),
  folderSortAria: () => tr("\uD3F4\uB354 \uC21C\uC11C \uC815\uB82C (\uD604\uC7AC \uBAA8\uB4DC 1\uD68C \uC815\uB82C \xB7 \uC774\uD6C4 \uC790\uC720 \uB4DC\uB798\uADF8)", "Sort folders (one-shot for current mode \xB7 drag freely after)"),
  batchCardSizeAria: () => tr("\uD604\uC7AC \uD654\uBA74 \uCE74\uB4DC \uD06C\uAE30 \uC77C\uAD04 \uC801\uC6A9", "Batch resize cards in current view"),
  flowSubfolderGuidesOnAria: () => tr(
    "\uD558\uC704 \uD3F4\uB354 \uC138\uB85C\uC120 \uD45C\uC2DC \uCF1C\uC9D0 \u2014 \uD638\uBC84\xB7\uC120\uD0DD \uC2DC \uD45C\uC2DC (\uD074\uB9AD\uD574 \uB044\uAE30)",
    "Subfolder guide lines ON \u2014 shown on hover/focus (click to disable)"
  ),
  flowSubfolderGuidesOffAria: () => tr(
    "\uD558\uC704 \uD3F4\uB354 \uC138\uB85C\uC120 \uD45C\uC2DC \uB044\uAE30 \uC0C1\uD0DC \u2014 \uD074\uB9AD\uD574 \uD638\uBC84\xB7\uC120\uD0DD \uC2DC \uD45C\uC2DC \uCF1C\uAE30",
    "Subfolder guide lines OFF \u2014 click to show on hover/focus"
  ),
  flowCardBordersOnAria: () => tr(
    "Flow \uCE74\uB4DC \uC0C1\uC2DC \uD14C\uB450\uB9AC\xB7\uBC30\uACBD \uCF1C\uC9D0 \u2014 \uD074\uB9AD\uD574 \uC120\uD0DD \uC2DC\uC5D0\uB9CC \uD45C\uC2DC",
    "Flow card borders & tint ON \u2014 click to show on focus only"
  ),
  flowCardBordersOffAria: () => tr(
    "Flow \uCE74\uB4DC \uC0C1\uC2DC \uD14C\uB450\uB9AC\xB7\uBC30\uACBD \uAEBC\uC9D0 \u2014 \uD074\uB9AD\uD574 \uAE30\uBCF8 \uD45C\uC2DC \uCF1C\uAE30",
    "Flow card borders & tint OFF \u2014 click to show by default"
  ),
  flowSplitModeOnAria: (cols) => tr(
    `Flow \uC5F4 \uBD84\uD560 \uBAA8\uB4DC \uCF1C\uC9D0 (${cols}\uBD84\uD560 \xB7 \uACBD\uACC4 \uB4DC\uB798\uADF8\uB85C \uBD84\uD560 \uC218 \uC870\uC808) \u2014 \uD074\uB9AD\uD574 \uC790\uC720 \uB108\uBE44 \uBAA8\uB4DC\uB85C \uC804\uD658`,
    `Flow split-column mode ON (${cols} cols \xB7 drag border to adjust) \u2014 click for free-width mode`
  ),
  flowSplitModeOffAria: () => tr(
    "Flow \uC790\uC720 \uB108\uBE44 \uBAA8\uB4DC (\uACBD\uACC4 \uB4DC\uB798\uADF8\uB85C \uD53D\uC140 \uC870\uC808) \u2014 \uD074\uB9AD\uD574 \uC5F4 \uBD84\uD560 \uC2A4\uB0C5 \uBAA8\uB4DC\uB85C \uC804\uD658",
    "Flow free-width mode (drag border by pixel) \u2014 click for split-column snap mode"
  ),
  batchFlowSizeInf: () => tr("\u221E (\uC804\uCCB4 \uC790\uB3D9 \uD655\uC7A5)", "\u221E (auto-grow all)"),
  batchGridSizeAuto: () => tr("\uC790\uB3D9 \uAE30\uBCF8 \uB192\uC774\uB85C \uCD08\uAE30\uD654", "Reset to auto default height"),
  batchGridSizeAutoShort: () => tr("\uC790\uB3D9 \uAE30\uBCF8 \uB192\uC774", "Auto default height"),
  batchCardSizeApplied: (label, n) => {
    const mod = import_obsidian.Platform.isMacOS ? "\u2318Z" : "Ctrl+Z";
    return tr(
      `\uD604\uC7AC \uD654\uBA74 ${n}\uAC1C \uCE74\uB4DC\uC5D0 '${label}' \uD06C\uAE30\uB97C \uC801\uC6A9\uD588\uC2B5\uB2C8\uB2E4. (${mod} \uC2E4\uD589 \uCDE8\uC18C)`,
      `Applied '${label}' size to ${n} ${n === 1 ? "card" : "cards"} in this view. (${mod} to undo)`
    );
  },
  newNoteAria: (target) => tr(`\uC0C8 \uB178\uD2B8 \u2192 ${target} (N)`, `New note \u2192 ${target} (N)`),
  newFolderAria: (target) => tr(`\uC0C8 \uD3F4\uB354 \u2192 ${target} (Shift+N)`, `New folder \u2192 ${target} (Shift+N)`),
  autoCollapseSidebarAria: () => tr("\uD3F4\uB354 \uBCF4\uB4DC\uC5D0\uC11C \uC88C\uCE21 \uD328\uB110 \uC790\uB3D9 \uC811\uAE30", "Auto-collapse left sidebar in Folder Board"),
  autoCollapseSidebarOnAria: () => tr(
    "\uC88C\uCE21 \uD328\uB110 \uC790\uB3D9 \uC811\uAE30 \uCF1C\uC9D0 \u2014 \uBCF4\uB4DC\uC5D0\uC11C\uB9CC \uC811\uACE0 \uB098\uAC00\uBA74 \uBCF5\uC6D0 (\uD074\uB9AD\uD574 \uB044\uAE30)",
    "Auto-collapse left sidebar ON \u2014 collapses on board, restores on leave (click to disable)"
  ),
  autoCollapseSidebarOffAria: () => tr("\uD3F4\uB354 \uBCF4\uB4DC\uC5D0\uC11C \uC88C\uCE21 \uD328\uB110 \uC790\uB3D9 \uC811\uAE30 \uCF1C\uAE30", "Enable auto-collapse left sidebar in Folder Board"),
  pinTabAria: () => tr("\uD0ED \uACE0\uC815 (Pin)", "Pin tab"),
  pinTabOnAria: () => tr(
    "\uD0ED \uACE0\uC815\uB428 \u2014 \uB178\uD2B8 \uC5F4 \uB54C \uC606 \uD0ED\uC5D0\uC11C \uC5F4\uB9BC (\uD074\uB9AD\uD574 \uD574\uC81C)",
    "Tab pinned \u2014 notes open in another tab (click to unpin)"
  ),
  pinTabOffAria: () => tr(
    "\uD0ED \uACE0\uC815 (Pin) \u2014 \uBCF4\uB4DC\uB97C \uC720\uC9C0\uD55C \uCC44 \uC606 \uD0ED\uC5D0\uC11C \uB178\uD2B8 \uC5F4\uAE30",
    "Pin tab \u2014 keep Folder Board open and open notes beside it"
  ),
  quickEditAria: () => tr("\uBE60\uB978 \uD3B8\uC9D1 (Space)", "Quick Edit (Space)"),
  quickEditExpandAria: () => tr("\uC804\uCCB4 \uD654\uBA74\uC73C\uB85C \uC5F4\uAE30", "Open in full view"),
  vaultSwitcherAria: () => tr("\uBCFC\uD2B8 \uC804\uD658 (\uB2E4\uB978 \uBCFC\uD2B8 \uC5F4\uAE30)", "Switch vault"),
  bookmarksAria: () => tr("\uBD81\uB9C8\uD06C (B)", "Bookmarks (B)"),
  headerBookmarksAria: () => tr("\uBD81\uB9C8\uD06C", "Bookmarks"),
  bookmarksEmpty: () => tr("\uC800\uC7A5\uB41C \uBD81\uB9C8\uD06C\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4", "No bookmarks yet"),
  bookmarksDisabled: () => tr("\uBD81\uB9C8\uD06C \uCF54\uC5B4 \uD50C\uB7EC\uADF8\uC778\uC774 \uAEBC\uC838 \uC788\uC2B5\uB2C8\uB2E4", "Bookmarks core plugin is disabled"),
  openBookmarksPane: () => tr("\uBD81\uB9C8\uD06C \uD328\uB110 \uC5F4\uAE30", "Open Bookmarks pane"),
  settingsAria: () => tr("\uC635\uC2DC\uB514\uC5B8 \uC124\uC815 (\u2318/Ctrl+\uD074\uB9AD: Folder Board \uC124\uC815)", "Obsidian Settings (\u2318/Ctrl+click: Folder Board settings)"),
  clearSelectionAria: () => tr("\uC120\uD0DD \uD574\uC81C", "Clear selection"),
  // Folder sort menu
  sortFolderNameAsc: () => tr("\uD3F4\uB354 \uC774\uB984\uC21C (A \u2192 Z)", "Folder name (A \u2192 Z)"),
  sortFolderNameDesc: () => tr("\uD3F4\uB354 \uC774\uB984 \uC5ED\uC21C (Z \u2192 A)", "Folder name (Z \u2192 A)"),
  sortFolderCountDesc: () => tr("\uD56D\uBAA9 \uB9CE\uC740 \uC21C", "Most items first"),
  sortFolderMtimeDesc: () => tr("\uCD5C\uADFC \uC218\uC815 \uC21C", "Recently modified first"),
  // Card controls & resize badges
  openItemAria: (name) => tr(`${name} \uC5F4\uAE30`, `Open ${name}`),
  colResizeAria: () => tr("\uAC00\uB85C \uBD84\uD560 \uC218 \uC870\uC808 (\uC88C\uC6B0 \uB4DC\uB798\uADF8)", "Adjust column split (drag left/right)"),
  flowColResizeAria: () => tr("\uB2E4\uB2E8 \uB108\uBE44 \uC870\uC808 (\uB4DC\uB798\uADF8)", "Adjust column width (drag)"),
  colSplitBadge: (cols) => tr(`${cols}\uC5F4 \uBD84\uD560`, `${cols} ${cols === 1 ? "column" : "columns"}`),
  cardRowUnitsLabel: (units) => {
    switch (units) {
      case 3:
        return tr("1/4 \uB192\uC774", "1/4 height");
      case 4:
        return tr("1/3 \uB192\uC774", "1/3 height");
      case 6:
        return tr("1/2 \uB192\uC774", "1/2 height");
      case 8:
        return tr("2/3 \uB192\uC774", "2/3 height");
      case 9:
        return tr("3/4 \uB192\uC774", "3/4 height");
      case 12:
      default:
        return tr("\uC804\uCCB4 \uB192\uC774", "Full height");
    }
  },
  cardRowUnitsMinBadge: (units) => tr(`${i18n.cardRowUnitsLabel(units)} (\uCD5C\uC18C)`, `${i18n.cardRowUnitsLabel(units)} (min)`),
  cardHeightResizeAria: () => tr("\uCE74\uB4DC \uB192\uC774 \uC870\uC808 (\uC0C1\uD558 \uB4DC\uB798\uADF8 \xB7 \uB354\uBE14\uD074\uB9AD \uC804\uCCB4/\uAE30\uBCF8)", "Resize card height (drag up/down \xB7 double-click toggle full)"),
  rootMoveGripAria: () => tr("\uB4DC\uB798\uADF8\uD558\uAC70\uB098 Shift+\u2190/\u2192\uB85C \uC9C1\uC18D \uCE74\uB4DC \uC704\uCE58 \uC774\uB3D9", "Drag or press Shift+\u2190/\u2192 to reorder Direct card"),
  flowFooterAria: () => tr("1/3 \xB7 1/2 \xB7 1\uC5F4 \xB7 \u221E \uC120\uD0DD \xB7 \uB192\uC774 \uACE0\uC815 \xB7 \uAC1C\uBCC4 \uC815\uB82C \xB7 \uB4DC\uB798\uADF8 \uC870\uC808", "Pick 1/3 \xB7 1/2 \xB7 1 col \xB7 \u221E \xB7 lock \xB7 sort \xB7 drag resize"),
  flowFooterPresetOnlyAria: () => tr("1/3 \xB7 1/2 \xB7 1\uC5F4 \xB7 \u221E \uC120\uD0DD \xB7 \uB192\uC774 \uACE0\uC815 \xB7 \uAC1C\uBCC4 \uC815\uB82C \xB7 \uB4DC\uB798\uADF8 \uC870\uC808", "Pick 1/3 \xB7 1/2 \xB7 1 col \xB7 \u221E \xB7 lock \xB7 sort \xB7 drag resize"),
  flowDragHandleAria: () => tr("\uC0C1\uD558\xB7\uC6B0\uCE21 \uB4DC\uB798\uADF8\uB85C \uCE74\uB4DC \uC0C1\uB300 \uB192\uC774(\uC5F4 \uBE44\uC728) \uC870\uC808 (\uC790\uB3D9 \uC7A0\uAE08)", "Drag up/down or right to resize relative height (auto-locks)"),
  flowDragHandleRatioAria: (ratioLabel, rows) => tr(
    `\uC218\uB3D9 \uC0C1\uB300 \uB192\uC774: ${ratioLabel} (\uD604\uC7AC ${rows}\uC904) \xB7 \uC0C1\uD558\xB7\uC6B0\uCE21 \uB4DC\uB798\uADF8\uB85C \uC870\uC808`,
    `Custom height: ${ratioLabel} (${rows} rows) \xB7 drag to resize`
  ),
  flowDragHandleRowsAria: (rows) => tr(`\uC218\uB3D9 \uB192\uC774: ${rows}\uC904 \xB7 \uC0C1\uD558\xB7\uC6B0\uCE21 \uB4DC\uB798\uADF8\uB85C \uC0C1\uB300 \uBE44\uC728 \uC870\uC808`, `Custom height: ${rows} rows \xB7 drag to resize`),
  flowPresetSm: () => "1/3",
  flowPresetMd: () => "1/2",
  flowPresetLg: () => tr("1\uC5F4", "1c"),
  flowPresetInf: () => "\u221E",
  flowPresetSmAria: (_n) => tr("1/3\uC5F4 (1\uC5F4\uC5D0 \uCE74\uB4DC 3\uAC1C \uB9DE\uCDA4)", "1/3 col (fit 3 cards per column)"),
  flowPresetMdAria: (_n) => tr("1/2\uC5F4 (\uAE30\uBCF8 \xB7 1\uC5F4\uC5D0 \uCE74\uB4DC 2\uAC1C \uB9DE\uCDA4)", "1/2 col (default \xB7 fit 2 cards per column)"),
  flowPresetLgAria: () => tr("1\uC5F4 \uAF49\uCC38 (\uCC3D \uB192\uC774\uC5D0 \uC790\uB3D9 \uB9DE\uCDA4)", "1 full column (auto-fit viewport height)"),
  flowPresetInfAria: (_max) => tr("\u221E (\uC804\uCCB4 \uC790\uB3D9 \uD655\uC7A5)", "\u221E (auto-grow all)"),
  flowColRatioUnit: (val) => tr(`${val}\uC5F4`, `${val}c`),
  flowLockAriaOn: () => tr("\uCE74\uB4DC \uB192\uC774 \uACE0\uC815 \uCF1C\uC9D0 (L \uD0A4 \uD1A0\uAE00 \xB7 \uD30C\uC77C\uC774 \uC801\uC5B4\uB3C4 \uC9C0\uC815 \uB192\uC774 \uC720\uC9C0)", "Height lock ON (L to toggle \xB7 keeps height even with fewer items)"),
  flowLockAriaOff: () => tr("\uCE74\uB4DC \uB192\uC774 \uACE0\uC815 \uAEBC\uC9D0 (L \uD0A4 \uD1A0\uAE00 \xB7 \uD074\uB9AD\uD574 \uC9C0\uC815 \uB192\uC774\uB85C \uACE0\uC815)", "Height lock OFF (L to toggle \xB7 click to lock card height)"),
  flowLockBadgeAria: () => tr("\uB192\uC774 \uAC15\uC81C \uACE0\uC815 \uD65C\uC131 (L \uD0A4\uB85C \uD1A0\uAE00)", "Height lock active (press L to toggle)"),
  flowCardSortOverrideAria: (sortLabel) => tr(
    `\uC774 \uD3F4\uB354 \uAC1C\uBCC4 \uC815\uB82C: ${sortLabel} (\uD074\uB9AD \uC804\uD658 \xB7 \uC6B0\uD074\uB9AD/Shift+\uD074\uB9AD \uAE30\uBCF8\uAC12 \uBCF5\uADC0)`,
    `Folder sort override: ${sortLabel} (click to switch \xB7 right-click/Shift+click to reset)`
  ),
  flowCardSortDefaultAria: (sortLabel) => tr(
    `\uC815\uB82C: ${sortLabel} (\uC804\uC5ED \uAE30\uBCF8\uAC12 \xB7 \uD074\uB9AD\uD574 \uC774 \uD3F4\uB354\uB9CC \uAC1C\uBCC4 \uC9C0\uC815)`,
    `Sort: ${sortLabel} (global default \xB7 click to override for this folder)`
  ),
  sortLabelName: () => tr("\uC774\uB984\uC21C", "Name"),
  sortLabelMtime: () => tr("\uCD5C\uADFC \uC218\uC815\uC21C", "Modified time"),
  flowDragRowsMaxLimit: (rows) => tr(`${rows}\uC904 \xB7 \uCD5C\uB300`, `${rows} rows \xB7 max`),
  flowDragRowsCols: (rows, cols) => tr(`${rows}\uC904 (${cols}\uC5F4)`, `${rows} rows (${cols} cols)`),
  flowDragRows: (rows) => tr(`${rows}\uC904`, `${rows} rows`),
  // Selection, Carry, Clipboard, Drag ghost
  selectedCount: (n) => tr(`${n}\uAC1C \uC120\uD0DD\uB428`, `${n} selected`),
  // Highlight & Bold
  highlightAction: () => tr("\uD615\uAD11\uD39C (=)", "Highlight (=)"),
  highlightClear: () => tr("\uD615\uAD11\uD39C \uC9C0\uC6B0\uAE30", "Clear highlight"),
  highlightColorName: (color) => {
    switch (color) {
      case "gray":
        return tr("\uD68C\uC0C9", "Gray");
      case "yellow":
        return tr("\uB178\uB791", "Yellow");
      case "green":
        return tr("\uCD08\uB85D", "Green");
      case "blue":
        return tr("\uD30C\uB791", "Blue");
      case "purple":
        return tr("\uBCF4\uB77C", "Purple");
      case "pink":
        return tr("\uBD84\uD64D", "Pink");
      case "orange":
        return tr("\uC8FC\uD669", "Orange");
    }
  },
  highlightPaletteHint: () => tr("1~7 \uC0C9 \uC120\uD0DD \xB7 = \uCD5C\uADFC \uC0C9 \xB7 0 \uC9C0\uC6B0\uAE30", "1\u20137 pick \xB7 = last color \xB7 0 clear"),
  boldAction: () => {
    const mod = import_obsidian.Platform.isMacOS ? "\u2318B" : "Ctrl+B";
    return tr(`\uAD75\uAC8C (${mod})`, `Bold (${mod})`);
  },
  boldRemove: () => {
    const mod = import_obsidian.Platform.isMacOS ? "\u2318B" : "Ctrl+B";
    return tr(`\uAD75\uAC8C \uD574\uC81C (${mod})`, `Remove bold (${mod})`);
  },
  pinAddMenu: () => tr("\uC0C1\uB2E8 \uACE0\uC815 (P)", "Pin to top (P)"),
  pinRemoveMenu: () => tr("\uC0C1\uB2E8 \uACE0\uC815 \uD574\uC81C (P)", "Unpin (P)"),
  unpinClickAria: () => tr("\uC0C1\uB2E8 \uACE0\uC815\uB428 (\uD074\uB9AD \uB610\uB294 P\uB85C \uD574\uC81C)", "Pinned to top (click or press P to unpin)"),
  carryPill: (n, target) => tr(`${n}\uAC1C \u2192 ${target}`, `${n} ${n === 1 ? "item" : "items"} \u2192 ${target}`),
  clipboardCopied: (n) => tr(`${n}\uAC1C \uBCF5\uC0AC\uB428 \xB7 \u2318V \uBD99\uC5EC\uB123\uAE30`, `${n} copied \xB7 \u2318V to paste`),
  clipboardCut: (n) => tr(`${n}\uAC1C \uC798\uB77C\uB0C4 \xB7 \u2318V \uC774\uB3D9`, `${n} cut \xB7 \u2318V to move`),
  dragGhostMulti: (label, extra) => tr(`${label} \uC678 ${extra}\uAC1C`, `${label} +${extra} more`),
  // Modals & Notices
  noteTitlePlaceholder: () => tr("\uB178\uD2B8 \uC81C\uBAA9", "Note title"),
  folderNamePlaceholder: () => tr("\uD3F4\uB354 \uC774\uB984", "Folder name"),
  newNamePlaceholder: () => tr("\uC0C8 \uC774\uB984", "New name"),
  fileAlreadyExists: () => tr("\uAC19\uC740 \uC774\uB984\uC758 \uD30C\uC77C\uC774 \uC774\uBBF8 \uC874\uC7AC\uD569\uB2C8\uB2E4.", "A file with that name already exists."),
  folderAlreadyExists: () => tr("\uAC19\uC740 \uC774\uB984\uC758 \uD3F4\uB354\uAC00 \uC774\uBBF8 \uC874\uC7AC\uD569\uB2C8\uB2E4.", "A folder with that name already exists."),
  sameNameExists: () => tr("\uAC19\uC740 \uC774\uB984\uC774 \uC774\uBBF8 \uC874\uC7AC\uD569\uB2C8\uB2E4.", "An item with that name already exists."),
  invalidNameChars: () => tr("\uD30C\uC77C/\uD3F4\uB354 \uC774\uB984\uC5D0 \uC0AC\uC6A9\uD560 \uC218 \uC5C6\uB294 \uBB38\uC790\uAC00 \uD3EC\uD568\uB418\uC5B4 \uC788\uC2B5\uB2C8\uB2E4.", "Name contains invalid characters."),
  createNoteFailed: (msg) => tr(`\uB178\uD2B8 \uC0DD\uC131 \uC2E4\uD328: ${msg}`, `Failed to create note: ${msg}`),
  createFolderFailed: (msg) => tr(`\uD3F4\uB354 \uC0DD\uC131 \uC2E4\uD328: ${msg}`, `Failed to create folder: ${msg}`),
  renameFailed: (msg) => tr(`\uC774\uB984 \uBCC0\uACBD \uC2E4\uD328: ${msg}`, `Failed to rename: ${msg}`),
  deleteFailed: (msg) => tr(`\uC0AD\uC81C \uC2E4\uD328: ${msg}`, `Failed to delete: ${msg}`),
  trashedItems: (n) => tr(`${n}\uAC1C \uD56D\uBAA9\uC744 \uD734\uC9C0\uD1B5\uC73C\uB85C \uC774\uB3D9\uD588\uC2B5\uB2C8\uB2E4.`, `Moved ${n} ${n === 1 ? "item" : "items"} to trash.`),
  copiedItems: (n, dest) => tr(`${n}\uAC1C \uD56D\uBAA9\uC744 '${dest}'\uC5D0 \uBCF5\uC0AC\uD588\uC2B5\uB2C8\uB2E4.`, `Copied ${n} ${n === 1 ? "item" : "items"} to '${dest}'.`),
  movedItems: (n, dest) => tr(`${n}\uAC1C \uD56D\uBAA9\uC744 '${dest}'\uB85C \uC774\uB3D9\uD588\uC2B5\uB2C8\uB2E4.`, `Moved ${n} ${n === 1 ? "item" : "items"} to '${dest}'.`),
  moveFailedConflict: () => tr("\uB300\uC0C1 \uD3F4\uB354\uC5D0 \uAC19\uC740 \uC774\uB984\uC774 \uC788\uAC70\uB098 \uC774\uB3D9\uD560 \uC218 \uC5C6\uB294 \uACBD\uB85C\uC785\uB2C8\uB2E4.", "Destination already has a same-named item or cannot be moved there."),
  undidMove: (n) => tr(`${n}\uAC1C \uD56D\uBAA9 \uC774\uB3D9\uC744 \uB418\uB3CC\uB838\uC2B5\uB2C8\uB2E4.`, `Undid move for ${n} ${n === 1 ? "item" : "items"}.`),
  undidStyle: (n) => tr(`${n}\uAC1C \uD56D\uBAA9 \uC2A4\uD0C0\uC77C \uBCC0\uACBD\uC744 \uB418\uB3CC\uB838\uC2B5\uB2C8\uB2E4.`, `Undid style change for ${n} ${n === 1 ? "item" : "items"}.`),
  undidCardSize: (n) => tr(`${n}\uAC1C \uCE74\uB4DC \uD06C\uAE30 \uC77C\uAD04 \uBCC0\uACBD\uC744 \uB418\uB3CC\uB838\uC2B5\uB2C8\uB2E4.`, `Undid batch resize for ${n} ${n === 1 ? "card" : "cards"}.`),
  undidPin: () => tr("\uC0C1\uB2E8 \uACE0\uC815 \uBCC0\uACBD\uC744 \uB418\uB3CC\uB838\uC2B5\uB2C8\uB2E4.", "Undid pin change."),
  unsupportedFileNotice: (ext) => {
    const label = ext ? `.${ext.toLowerCase()}` : "";
    return tr(
      `\uC635\uC2DC\uB514\uC5B8\uC5D0\uC11C \uC9C0\uC6D0\uD558\uC9C0 \uC54A\uB294 \uD30C\uC77C\uC785\uB2C8\uB2E4${label ? ` (${label})` : ""}. \uC6B0\uD074\uB9AD \u2192 \uAE30\uBCF8 \uC571\uC73C\uB85C \uC5F4\uAE30\uB97C \uC0AC\uC6A9\uD558\uC138\uC694.`,
      `This file type${label ? ` (${label})` : ""} is not supported in Obsidian. Right-click \u2192 Open in default app.`
    );
  },
  plainTextViewTitle: () => tr("\uD14D\uC2A4\uD2B8 \uD30C\uC77C", "Text file"),
  plainTextLargeFileNotice: () => tr("\uD30C\uC77C \uD06C\uAE30\uAC00 \uCEE4\uC11C \uC77D\uAE30 \uC804\uC6A9\uC73C\uB85C \uD45C\uC2DC\uD569\uB2C8\uB2E4.", "File is large and opened in read-only mode."),
  unsupportedPreviewTitle: () => tr("\uBBF8\uC9C0\uC6D0 \uD30C\uC77C", "Unsupported file"),
  unsupportedPreviewHeading: (ext) => {
    const label = ext ? `.${ext.toLowerCase()}` : "";
    return tr(
      `\uC635\uC2DC\uB514\uC5B8\uC5D0\uC11C \uC9C0\uC6D0\uD558\uC9C0 \uC54A\uB294 \uD30C\uC77C\uC785\uB2C8\uB2E4${label ? ` (${label})` : ""}`,
      `Not supported in Obsidian${label ? ` (${label})` : ""}`
    );
  },
  unsupportedPreviewDesc: () => tr(
    "\uC2E4\uC218\uB85C \uC678\uBD80 \uC571\uC774 \uC2E4\uD589\uB418\uC9C0 \uC54A\uB3C4\uB85D \uCC28\uB2E8\uD588\uC2B5\uB2C8\uB2E4. \uD544\uC694\uD560 \uB54C \uC544\uB798 \uBC84\uD2BC\uC774\uB098 \uC6B0\uD074\uB9AD \uBA54\uB274\uB85C \uC5F4 \uC218 \uC788\uC2B5\uB2C8\uB2E4.",
    "External app auto-launch is blocked. Use the button below or right-click menu when you want to open it."
  ),
  openInDefaultApp: () => tr("\uAE30\uBCF8 \uC571\uC73C\uB85C \uC5F4\uAE30", "Open in default app"),
  // Settings tab
  settingLanguageName: () => tr("\uC5B8\uC5B4 (Language)", "Language"),
  settingLanguageDesc: () => tr(
    "\uC790\uB3D9 \uC120\uD0DD \uC2DC \uC635\uC2DC\uB514\uC5B8\uC774 \uD55C\uAD6D\uC5B4\uBA74 \uD55C\uAD6D\uC5B4, \uADF8 \uC678 \uBAA8\uB4E0 \uC5B8\uC5B4\uC5D0\uC11C\uB294 \uC601\uC5B4\uB85C \uD45C\uC2DC\uB429\uB2C8\uB2E4.",
    "Auto follows Obsidian's language (Korean for Korean Obsidian, English for all other languages)."
  ),
  settingLanguageAuto: () => tr("\uC790\uB3D9 (\uC635\uC2DC\uB514\uC5B8 \uC5B8\uC5B4 \uB530\uB984)", "Auto (follow Obsidian)"),
  settingLanguageEn: () => "English",
  settingLanguageKo: () => "\uD55C\uAD6D\uC5B4",
  settingCmdAliasName: () => tr("\uCEE4\uB9E8\uB4DC \uD314\uB808\uD2B8(\u2318P) \uC5F4\uAE30 \uBCC4\uCE6D", "Command Palette (\u2318P) search alias"),
  settingCmdAliasDesc: () => tr(
    "\u2318P\uC5D0\uC11C \uD55C\uC601 \uC804\uD658 \uC5C6\uC774 \uBC14\uB85C \uCC3E\uC744 \uBB38\uAD6C\uB97C \uC785\uB825\uD558\uC138\uC694 (\uC608: \uD3F4\uB354 \uBCF4\uB4DC \uC5F4\uAE30, \uBCF4\uB4DC). \uBCC0\uACBD \uC989\uC2DC \uBC18\uC601\uB429\uB2C8\uB2E4.",
    "Optional extra keyword appended to the Command Palette command for quick lookup. Updates immediately."
  ),
  settingCmdAliasPlaceholder: () => tr("\uD3F4\uB354 \uBCF4\uB4DC \uC5F4\uAE30", "e.g. fb, board"),
  settingLayoutName: () => tr("\uAE30\uBCF8 \uB808\uC774\uC544\uC6C3", "Default layout"),
  settingLayoutDesc: () => tr(
    "Flow(\uC5F0\uC18D \uB2E4\uB2E8), Vertical(\uC138\uB85C \uC2A4\uD06C\uB864), Horizontal(\uAC00\uB85C \uC2A4\uD06C\uB864). Vertical\xB7Horizontal\uC740 \uCE74\uB4DC \uACBD\uACC4 \uB4DC\uB798\uADF8\uB85C \uAC00\uB85C\xB7\uC138\uB85C \uBD84\uD560\uC744 \uC790\uC720 \uC870\uC808\uD569\uB2C8\uB2E4.",
    "Flow (continuous columns), Vertical (vertical scroll), Horizontal (horizontal scroll). Drag card borders to split columns and heights."
  ),
  settingLayoutFlow: () => tr("Flow \uBAA8\uB4DC (\uC5F0\uC18D \uB2E4\uB2E8 \xB7 \uAE30\uBCF8)", "Flow (continuous columns \xB7 default)"),
  settingLayoutVertical: () => tr("Vertical \uBAA8\uB4DC (\uC138\uB85C \uC2A4\uD06C\uB864)", "Vertical (vertical scroll)"),
  settingLayoutHorizontal: () => tr("Horizontal \uBAA8\uB4DC (\uAC00\uB85C \uC2A4\uD06C\uB864)", "Horizontal (horizontal scroll)"),
  settingSortName: () => tr("\uAE30\uBCF8 \uC815\uB82C", "Default file sort"),
  settingSortOptName: () => tr("\uC774\uB984\uC21C", "Name"),
  settingSortOptMtime: () => tr("\uCD5C\uADFC \uC218\uC815\uC21C", "Modified time"),
  settingOpenBehaviorName: () => tr("\uB178\uD2B8 \uC5F4\uAE30 \uBC29\uC2DD", "Open note behavior"),
  settingOpenSameTab: () => tr("\uD604\uC7AC \uD0ED\uC5D0\uC11C \uC5F4\uAE30", "Open in current tab"),
  settingOpenNewTab: () => tr("\uC0C8 \uD0ED\uC5D0\uC11C \uC5F4\uAE30", "Open in new tab"),
  settingAutoPinName: () => tr("\uD3F4\uB354 \uBCF4\uB4DC \uD0ED \uC790\uB3D9 \uACE0\uC815 (Pin)", "Auto-pin Folder Board tab"),
  settingAutoPinDesc: () => tr(
    "\uD3F4\uB354 \uBCF4\uB4DC \uD0ED\uC744 \uACE0\uC815\uD574 \uB450\uC5B4 \uD0D0\uC0C9\uAE30\uB098 \uBCF4\uB4DC\uC5D0\uC11C \uB178\uD2B8\uB97C \uC5F4\uC5B4\uB3C4 \uBCF4\uB4DC\uAC00 \uC0AC\uB77C\uC9C0\uC9C0 \uC54A\uACE0 \uC606 \uD0ED\uC5D0\uC11C \uC5F4\uB9AC\uAC8C \uD569\uB2C8\uB2E4. (\uBCF4\uB4DC \uC0C1\uB2E8 \uD540 \uBC84\uD2BC\uC73C\uB85C\uB3C4 \uC989\uC2DC \uD1A0\uAE00 \uAC00\uB2A5)",
    "Pins the Folder Board tab so opening notes from the board or File Explorer opens them in an adjacent tab instead of replacing the board. (Also toggleable in the board toolbar.)"
  ),
  settingAutoCollapseName: () => tr("\uD3F4\uB354 \uBCF4\uB4DC\uC5D0\uC11C \uC88C\uCE21 \uD328\uB110 \uC790\uB3D9 \uC811\uAE30", "Auto-collapse left sidebar in Folder Board"),
  settingAutoCollapseDesc: () => tr(
    "\uD3F4\uB354 \uBCF4\uB4DC\uB97C \uBCFC \uB54C \uC88C\uCE21 \uD0D0\uC0C9\uAE30 \uD328\uB110\uC744 \uC790\uB3D9\uC73C\uB85C \uC811\uC5B4 \uD654\uBA74\uC744 \uB113\uD788\uACE0, \uB2E4\uB978 \uB178\uD2B8\uB85C \uC774\uB3D9\uD558\uBA74 \uB2E4\uC2DC \uD3BC\uCE69\uB2C8\uB2E4. (\uC218\uB3D9\uC73C\uB85C \uC811\uC5B4\uB454 \uC0C1\uD0DC \uBC0F Space \uBD84\uD560 \uD3B8\uC9D1 \uC911\uC5D0\uB294 \uC720\uC9C0)",
    "Automatically collapses the left sidebar while viewing Folder Board and restores it when leaving. (Respects manually collapsed sidebars and stays collapsed during Space Quick Edit.)"
  ),
  settingNoteHeaderReturnName: () => tr("\uB178\uD2B8 \uC0C1\uB2E8 \uD5E4\uB354\uC5D0 \uBCF4\uB4DC \uBCF5\uADC0 \uBC84\uD2BC \uD45C\uC2DC", "Show return-to-board button in note header"),
  settingNoteHeaderReturnDesc: () => tr(
    "\uAE00\uC4F0\uAE30 \uD654\uBA74 \uC88C\uCE21 \uC0C1\uB2E8(\u2190 \u2192 \uC606)\uC5D0 \uD604\uC7AC \uBE44\uACE0\uC815 \uD0ED\uC744 \uB2EB\uACE0 Folder Board\uB85C \uB3CC\uC544\uAC00\uB294 \uBC84\uD2BC\uC744 \uD45C\uC2DC\uD569\uB2C8\uB2E4. (Option/Alt+\uD074\uB9AD: \uD0ED \uC720\uC9C0 \xB7 \u2318/Ctrl+\uD074\uB9AD: \uD574\uB2F9 \uB178\uD2B8\uC758 \uD3F4\uB354 \xB7 \uD540 \uACE0\uC815 \uD0ED\uC740 \uB2EB\uD788\uC9C0 \uC54A\uC74C). \uC635\uC2DC\uB514\uC5B8 \uC124\uC815 \u2192 \uB2E8\uCD95\uD0A4\uC5D0\uC11C '\uD604\uC7AC \uD0ED \uB2EB\uACE0 \uD3F4\uB354 \uBCF4\uB4DC\uB85C \uB3CC\uC544\uAC00\uAE30' \uBA85\uB839\uC5D0 \uC6D0\uD558\uB294 \uD0A4(\uCD94\uCC9C: Ctrl+Shift+Enter)\uB97C \uC9C0\uC815\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4.",
    "Shows a 1-click button next to \u2190 \u2192 in note headers that closes the current unpinned tab and returns to Folder Board (Alt/Option+click keeps tab, \u2318/Ctrl+click opens its folder, pinned tabs stay open). Tip: bind a hotkey (e.g. Ctrl+Shift+Enter) to 'Close current tab & return to Folder Board' in Obsidian Settings \u2192 Hotkeys."
  ),
  settingHeaderUtilityName: () => tr("\uC0C1\uB2E8 \uD5E4\uB354\uC5D0 \uBCFC\uD2B8\xB7\uBD81\uB9C8\uD06C\xB7\uC124\uC815 \uBC84\uD2BC \uD45C\uC2DC", "Show vault, bookmarks & settings buttons in header"),
  settingHeaderUtilityDesc: () => tr(
    "\uBAA8\uB4E0 \uD0ED \uC0C1\uB2E8 \uD5E4\uB354 \uC624\uB978\uCABD(\u22EE \uC67C\uCABD)\uC5D0 \uBCFC\uD2B8 \uC804\uD658\xB7\uBD81\uB9C8\uD06C\xB7\uC124\uC815 \uBC84\uD2BC\uC744 \uD45C\uC2DC\uD569\uB2C8\uB2E4. \uBCF4\uB4DC \uBC16 \uB178\uD2B8\uC5D0\uC11C\uB3C4 \uC88C\uCE21 \uD328\uB110 \uC5C6\uC774 \uBC14\uB85C \uC811\uADFC\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4.",
    "Shows Vault switcher, Bookmarks, and Settings buttons on the right side of tab headers (left of \u22EE) for instant access even outside Folder Board."
  ),
  settingStartupPageName: () => tr("\uC635\uC2DC\uB514\uC5B8 \uC2DC\uC791 \uC2DC \uC790\uB3D9\uC73C\uB85C \uC5F4 \uD654\uBA74", "Startup page on launch"),
  settingStartupPageDesc: () => tr(
    "\uC635\uC2DC\uB514\uC5B8\uC744 \uCF24 \uB54C \uAE30\uC874\uC5D0 \uC5F4\uC5B4\uB454 \uD0ED\uC744 \uC720\uC9C0\uD55C \uCC44 \uC9C0\uC815\uD55C \uD654\uBA74\uC744 \uC790\uB3D9\uC73C\uB85C \uB744\uC6C1\uB2C8\uB2E4.",
    "Automatically opens or focuses the chosen page when Obsidian launches, keeping existing tabs intact."
  ),
  settingStartupOptNone: () => tr("\uC0AC\uC6A9 \uC548 \uD568", "Off"),
  settingStartupOptBoard: () => tr("\uD3F4\uB354 \uBCF4\uB4DC (Folder Board)", "Folder Board"),
  settingStartupOptNote: () => tr("\uC9C0\uC815\uD55C \uB178\uD2B8", "Specific note"),
  settingStartupOptCommand: () => tr("\uBA85\uB839\uC5B4 \uC2E4\uD589 (\uCE98\uB9B0\uB354 \uBA54\uBAA8 \uB4F1)", "Run command (e.g. Calendar Memo)"),
  settingStartupNoteName: () => tr("\uC2DC\uC791 \uB178\uD2B8 \uC120\uD0DD", "Startup note"),
  settingStartupNoteDesc: (path) => path ? tr(`\uD604\uC7AC \uC9C0\uC815: ${path}`, `Selected: ${path}`) : tr("\uC120\uD0DD\uB41C \uB178\uD2B8\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4. \uC624\uB978\uCABD \uBC84\uD2BC\uC73C\uB85C \uBCFC\uD2B8 \uB0B4 \uB178\uD2B8\uB97C \uC120\uD0DD\uD558\uC138\uC694.", "No note selected. Click Choose to pick a file."),
  settingStartupNoteChoose: () => tr("\uB178\uD2B8 \uC120\uD0DD", "Choose"),
  settingStartupNoteClear: () => tr("\uC9C0\uC6B0\uAE30", "Clear"),
  startupNoteModalPlaceholder: () => tr("\uC2DC\uC791 \uD398\uC774\uC9C0\uB85C \uC5F4 \uB178\uD2B8\uB97C \uAC80\uC0C9\uD558\uC138\uC694...", "Search for a note to open on startup..."),
  settingStartupCmdName: () => tr("\uC2DC\uC791 \uBA85\uB839\uC5B4 \uC120\uD0DD", "Startup command"),
  settingStartupCmdDesc: (label, unavailable) => label ? unavailable ? tr(`\uD604\uC7AC \uC9C0\uC815: ${label} (\uD50C\uB7EC\uADF8\uC778\uC774 \uAEBC\uC838 \uC788\uAC70\uB098 \uCC3E\uC744 \uC218 \uC5C6\uC74C)`, `Selected: ${label} (plugin disabled or unavailable)`) : tr(`\uD604\uC7AC \uC9C0\uC815: ${label}`, `Selected: ${label}`) : tr("\uC120\uD0DD\uB41C \uBA85\uB839\uC5B4\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4. \uCE98\uB9B0\uB354 \uBA54\uBAA8 \uB4F1 \uC6D0\uD558\uB294 \uD50C\uB7EC\uADF8\uC778 \uBA85\uB839\uC5B4\uB97C \uC120\uD0DD\uD558\uC138\uC694.", "No command selected. Pick any command (e.g. Calendar Memo)."),
  settingStartupCmdChoose: () => tr("\uBA85\uB839\uC5B4 \uC120\uD0DD", "Choose"),
  settingStartupCmdClear: () => tr("\uC9C0\uC6B0\uAE30", "Clear"),
  startupCmdModalPlaceholder: () => tr("\uC2DC\uC791 \uC2DC \uC2E4\uD589\uD560 \uBA85\uB839\uC5B4\uB97C \uAC80\uC0C9\uD558\uC138\uC694 (\uC608: \uCE98\uB9B0\uB354)...", "Search for a command to run on startup..."),
  startupBtnAriaOff: () => tr("\uC2DC\uC791 \uD398\uC774\uC9C0: \uC0AC\uC6A9 \uC548 \uD568 (\uD074\uB9AD\uD558\uC5EC \uC9C0\uC815)", "Startup page: Off (click to configure)"),
  startupBtnAriaBoard: () => tr("\uC2DC\uC791 \uD398\uC774\uC9C0: \uD3F4\uB354 \uBCF4\uB4DC (\uD074\uB9AD\uD558\uC5EC \uBCC0\uACBD)", "Startup page: Folder Board (click to change)"),
  startupBtnAriaNote: (path) => path ? tr(`\uC2DC\uC791 \uD398\uC774\uC9C0: ${path} (\uD074\uB9AD\uD558\uC5EC \uBCC0\uACBD)`, `Startup page: ${path} (click to change)`) : tr("\uC2DC\uC791 \uD398\uC774\uC9C0: \uC9C0\uC815\uD55C \uB178\uD2B8 \uBBF8\uC120\uD0DD (\uD074\uB9AD\uD558\uC5EC \uC120\uD0DD)", "Startup page: No note selected (click to pick)"),
  startupBtnAriaCommand: (label) => label ? tr(`\uC2DC\uC791 \uD398\uC774\uC9C0: ${label} (\uD074\uB9AD\uD558\uC5EC \uBCC0\uACBD)`, `Startup page: ${label} (click to change)`) : tr("\uC2DC\uC791 \uD398\uC774\uC9C0: \uBA85\uB839\uC5B4 \uBBF8\uC120\uD0DD (\uD074\uB9AD\uD558\uC5EC \uC120\uD0DD)", "Startup page: No command selected (click to pick)"),
  startupMenuChooseNote: (path) => path ? tr(`\uC9C0\uC815\uD55C \uB178\uD2B8 (${path})...`, `Specific note (${path})...`) : tr("\uC9C0\uC815\uD55C \uB178\uD2B8 \uC120\uD0DD...", "Choose specific note..."),
  startupMenuChooseCmd: (label) => label ? tr(`\uBA85\uB839\uC5B4 \uC2E4\uD589 (${label})...`, `Run command (${label})...`) : tr("\uBA85\uB839\uC5B4 \uC120\uD0DD (\uCE98\uB9B0\uB354 \uBA54\uBAA8 \uB4F1)...", "Choose command (e.g. Calendar Memo)..."),
  recentFilesCardTitle: () => tr("\uCD5C\uADFC \uD30C\uC77C", "Recent files"),
  settingRecentCardName: () => tr("\uCD5C\uADFC \uD30C\uC77C \uCE74\uB4DC \uD45C\uC2DC", "Show Recent files card"),
  settingRecentCardDesc: () => tr(
    "\uBCFC\uD2B8 \uCD5C\uC0C1\uC704 \uD654\uBA74\uC5D0\uC11C \uCD5C\uADFC \uC218\uC815\uD55C \uD30C\uC77C\uB4E4\uC744 \uBAA8\uC544 \uBCF4\uC5EC\uC8FC\uB294 \uCE74\uB4DC\uB97C \uD45C\uC2DC\uD569\uB2C8\uB2E4. (Flow \xB7 Vertical \xB7 Horizontal \uBAA8\uB450 \uC9C0\uC6D0)",
    "Shows a virtual card of recently modified files at vault root across Flow, Vertical, and Horizontal modes."
  ),
  settingRecentCountName: () => tr("\uCD5C\uADFC \uD30C\uC77C \uD45C\uC2DC \uAC1C\uC218", "Recent files count"),
  settingRecentCountDesc: () => tr("\uCD5C\uADFC \uD30C\uC77C \uCE74\uB4DC\uC5D0 \uD45C\uC2DC\uD560 \uCD5C\uB300 \uD30C\uC77C \uAC1C\uC218\uC785\uB2C8\uB2E4.", "Maximum number of recently modified files shown in the card."),
  recentCountOption: (n) => tr(`${n}\uAC1C`, `${n} files`),
  settingEdgeBehaviorName: () => tr("\uCE74\uB4DC \uC0C1\uD558 \uB05D\uC5D0\uC11C \u2191/\u2193 \uB3D9\uC791", "\u2191/\u2193 behavior at card top/bottom edge"),
  settingEdgeBehaviorDesc: () => tr(
    "\uC801\uC751\uD615: \uAC19\uC740 \uC5F4\uC758 \uC704/\uC544\uB798 \uCE74\uB4DC\xB7\uC139\uC158\uC73C\uB85C \uC790\uC5F0\uC2A4\uB7FD\uAC8C \uC5F0\uACB0 / \uC21C\uD658: \uD56D\uC0C1 \uD604\uC7AC \uCE74\uB4DC \uB0B4\uBD80 \uC21C\uD658",
    "Adaptive: seamlessly moves to the card/section above or below in the same column / Loop: wraps inside the current card."
  ),
  settingEdgeAdaptive: () => tr("\uBAA8\uB4DC \uC801\uC751\uD615 (\uCD94\uCC9C)", "Adaptive (recommended)"),
  settingEdgeLoop: () => tr("\uD56D\uC0C1 \uCE74\uB4DC \uB0B4\uBD80 \uC21C\uD658", "Always loop within card"),
  settingFlowSubfolderGuidesName: () => tr("\uD558\uC704 \uD3F4\uB354 \uC138\uB85C\uC120 \uD45C\uC2DC (\uD638\uBC84\xB7\uC120\uD0DD \uC2DC)", "Show subfolder guide lines (on hover/focus)"),
  settingFlowSubfolderGuidesDesc: () => tr(
    "Flow \xB7 Horizontal \xB7 Vertical \uBAA8\uB4E0 \uBAA8\uB4DC\uC5D0\uC11C \uCE74\uB4DC\uC5D0 \uB9C8\uC6B0\uC2A4\uB97C \uC62C\uB9AC\uAC70\uB098 \uC120\uD0DD\uD588\uC744 \uB54C 2\uB2E8\uACC4 \uC774\uC0C1 \uD558\uC704 \uD3F4\uB354\uC758 \uC218\uC9C1 \uACC4\uCE35\uC120\uC744 \uBD80\uB4DC\uB7FD\uAC8C \uD45C\uC2DC\uD569\uB2C8\uB2E4. (\uBCF4\uB4DC \uC0C1\uB2E8 \uD234\uBC14 \uBC84\uD2BC\uC73C\uB85C\uB3C4 \uC77C\uAD04 \uD1A0\uAE00 \uAC00\uB2A5)",
    "Gently reveals vertical indentation guide lines for nested subfolders when hovering or focusing a card across Flow, Horizontal, and Vertical modes. (Also toggleable from the board toolbar.)"
  ),
  settingResetOrderName: () => tr("\uC0AC\uC6A9\uC790 \uC9C0\uC815 \uD3F4\uB354 \uC21C\uC11C \uCD08\uAE30\uD654", "Reset custom folder order"),
  settingResetOrderDesc: () => tr(
    "Flow \xB7 Vertical \xB7 Horizontal \uBAA8\uB4E0 \uBAA8\uB4DC\uC5D0 \uC800\uC7A5\uB41C \uCE74\uB4DC \uC21C\uC11C\uB97C \uAE30\uBCF8 \uC774\uB984\uC21C\uC73C\uB85C \uB418\uB3CC\uB9BD\uB2C8\uB2E4.",
    "Resets saved card orders across Flow, Vertical, and Horizontal modes back to default alphabetical order."
  ),
  settingResetExpandedName: () => tr("\uAE30\uC5B5\uB41C \uD3F4\uB354 \uD3BC\uCE68 \uC0C1\uD0DC \uCD08\uAE30\uD654", "Reset saved expand & card size states"),
  settingShortcutsHeading: () => tr("\uB2E8\uCD95\uD0A4 \uC548\uB0B4", "Keyboard shortcuts"),
  // Shortcut help modal
  shortcutModalTitle: () => tr("Folder Board \uB2E8\uCD95\uD0A4", "Folder Board Shortcuts"),
  shortcutModalHint: () => tr("? \uB610\uB294 Esc\uB85C \uB2EB\uAE30", "Press ? or Esc to close")
};

// src/file-preview-views.ts
var import_obsidian2 = require("obsidian");
var VIEW_TYPE_PLAIN_TEXT = "folder-board-text-view";
var VIEW_TYPE_UNSUPPORTED_PREVIEW = "folder-board-unsupported-preview";
var PLAIN_TEXT_MAX_EDIT_CHARS = 1e6;
var CORE_FALLBACK_EXTENSIONS = /* @__PURE__ */ new Set([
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
var PLAIN_TEXT_EXTENSIONS = /* @__PURE__ */ new Set([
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
function hasRegisteredObsidianView(app, extension) {
  const ext = (extension || "").trim().toLowerCase();
  if (!ext) return false;
  const vr = app.viewRegistry;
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
function isPlainTextExtension(extension) {
  const ext = (extension || "").trim().toLowerCase();
  return ext.length > 0 && PLAIN_TEXT_EXTENSIONS.has(ext);
}
function resolveFileOpenStrategy(app, file) {
  if (hasRegisteredObsidianView(app, file.extension)) return "native";
  if (isPlainTextExtension(file.extension)) return "plain-text";
  return "unsupported";
}
var PlainTextFileView = class extends import_obsidian2.TextFileView {
  constructor(leaf) {
    super(leaf);
    this.bannerEl = null;
    this.textareaEl = null;
    this.isReadOnlyLarge = false;
  }
  getViewType() {
    return VIEW_TYPE_PLAIN_TEXT;
  }
  getDisplayText() {
    return this.file?.name ?? i18n.plainTextViewTitle();
  }
  getIcon() {
    return "file-code";
  }
  canAcceptExtension(extension) {
    return isPlainTextExtension(extension);
  }
  async onOpen() {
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
    this.textareaEl.addEventListener("keydown", (e) => {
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
  async onClose() {
    this.bannerEl = null;
    this.textareaEl = null;
    this.contentEl.empty();
  }
  getViewData() {
    return this.textareaEl && !this.isReadOnlyLarge ? this.textareaEl.value : this.data;
  }
  setViewData(data, clear) {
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
  clear() {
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
  focusEditor() {
    this.textareaEl?.focus();
  }
  getEditorSnapshot() {
    if (!this.textareaEl) return null;
    return {
      selectionStart: this.textareaEl.selectionStart,
      selectionEnd: this.textareaEl.selectionEnd,
      scrollTop: this.textareaEl.scrollTop
    };
  }
  restoreEditorSnapshot(snap) {
    if (!this.textareaEl) return;
    this.textareaEl.selectionStart = snap.selectionStart;
    this.textareaEl.selectionEnd = snap.selectionEnd;
    this.textareaEl.scrollTop = snap.scrollTop;
    this.textareaEl.focus();
  }
  hasTextSelection() {
    if (!this.textareaEl) return false;
    return this.textareaEl.selectionStart !== this.textareaEl.selectionEnd;
  }
};
var UnsupportedPreviewView = class extends import_obsidian2.ItemView {
  constructor(leaf) {
    super(leaf);
    this.filePath = "";
  }
  getViewType() {
    return VIEW_TYPE_UNSUPPORTED_PREVIEW;
  }
  getDisplayText() {
    if (!this.filePath) return i18n.unsupportedPreviewTitle();
    const parts = this.filePath.split("/");
    return parts[parts.length - 1] || this.filePath;
  }
  getIcon() {
    return "file-warning";
  }
  getState() {
    return { filePath: this.filePath };
  }
  async setState(state, result) {
    const nextPath = state && typeof state === "object" && "filePath" in state && typeof state.filePath === "string" ? state.filePath : "";
    this.filePath = nextPath;
    this.render();
    await super.setState(state, result);
  }
  async onOpen() {
    this.render();
  }
  async onClose() {
    this.contentEl.empty();
  }
  render() {
    this.contentEl.empty();
    this.contentEl.addClass("fb-unsupported-view");
    const card = this.contentEl.createDiv({ cls: "fb-unsupported-card" });
    const iconEl = card.createDiv({ cls: "fb-unsupported-icon" });
    (0, import_obsidian2.setIcon)(iconEl, "file-warning");
    const file = this.filePath ? this.app.vault.getAbstractFileByPath(this.filePath) : null;
    const ext = file instanceof import_obsidian2.TFile ? file.extension : "";
    card.createDiv({ cls: "fb-unsupported-filename", text: this.getDisplayText() });
    card.createDiv({ cls: "fb-unsupported-title", text: i18n.unsupportedPreviewHeading(ext) });
    card.createDiv({ cls: "fb-unsupported-desc", text: i18n.unsupportedPreviewDesc() });
    if (file instanceof import_obsidian2.TFile) {
      const openBtn = card.createEl("button", {
        cls: "mod-cta fb-unsupported-open-btn",
        text: i18n.openInDefaultApp()
      });
      openBtn.addEventListener("click", () => {
        this.app.openWithDefaultApp?.(file.path);
      });
    }
  }
};

// src/name-modal.ts
var import_obsidian3 = require("obsidian");
var NamePromptModal = class extends import_obsidian3.Modal {
  constructor(app, opts) {
    super(app);
    this.opts = opts;
  }
  onOpen() {
    const { contentEl, modalEl } = this;
    modalEl.addClass("fb-prompt-modal");
    contentEl.empty();
    const header = contentEl.createDiv({ cls: "fb-prompt-header" });
    header.createDiv({ cls: "fb-prompt-title", text: this.opts.title });
    if (this.opts.destinationLabel) {
      header.createSpan({
        cls: "fb-prompt-dest",
        text: this.opts.destinationLabel
      });
    }
    const input = contentEl.createEl("input", {
      type: "text",
      cls: "fb-prompt-input",
      placeholder: this.opts.placeholder,
      value: this.opts.initialValue || ""
    });
    const footer = contentEl.createDiv({ cls: "fb-prompt-footer" });
    const cancelBtn = footer.createEl("button", { text: i18n.cancel() });
    const submitBtn = footer.createEl("button", {
      cls: "mod-cta",
      text: this.opts.confirmLabel || i18n.create()
    });
    const commit = async () => {
      const value = input.value.trim();
      if (!value) return;
      this.close();
      await this.opts.onSubmit(value);
    };
    cancelBtn.addEventListener("click", () => this.close());
    submitBtn.addEventListener("click", () => void commit());
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.isComposing) {
        e.preventDefault();
        void commit();
      } else if (e.key === "Escape") {
        e.preventDefault();
        this.close();
      }
    });
    window.requestAnimationFrame(() => {
      input.focus();
      input.select();
    });
  }
  onClose() {
    this.contentEl.empty();
  }
};

// src/settings.ts
var import_obsidian5 = require("obsidian");

// src/shortcuts.ts
var import_obsidian4 = require("obsidian");
function getShortcutGroups() {
  return [
    {
      title: tr("\uD0D0\uC0C9 & \uC5F4\uAE30", "Navigate & Open"),
      items: [
        { keys: ["\u2191", "\u2193", "\u2190", "\u2192"], desc: tr("\uD56D\uBAA9 \xB7 \uCE74\uB4DC \xB7 \uC778\uC811 \uC5F4 \uC774\uB3D9", "Move across items, cards, and columns") },
        { keys: ["Tab / Shift+Tab"], desc: tr("\uB2E4\uC74C \xB7 \uC774\uC804 \uCE74\uB4DC\uB85C \uC21C\uCC28 \uC774\uB3D9", "Move to next / previous card") },
        { keys: ["\u2318/Ctrl", "\u2190/\u2192"], desc: tr("\uCCAB \uBC88\uC9F8 \xB7 \uB9C8\uC9C0\uB9C9 \uCE74\uB4DC\uB85C \uC810\uD504", "Jump to first / last card") },
        { keys: ["\u2318/Ctrl", "\u2191/\u2193"], desc: tr("\uD604\uC7AC \uCE74\uB4DC \uB9E8 \uC704 \xB7 \uB9E8 \uC544\uB798\uB85C \uC810\uD504", "Jump to top / bottom of current card") },
        {
          keys: ["PgUp / PgDn \xB7 U / D"],
          desc: tr("\uD604\uC7AC \uCE74\uB4DC \uB0B4 15\uAC1C\uC529 \uBE60\uB978 \uC774\uB3D9 (Mac: Fn+\u2191/\u2193)", "Jump 15 items up/down in current card (Mac: Fn+\u2191/\u2193)")
        },
        { keys: ["1 ~ 9"], desc: tr("N\uBC88\uC9F8 \uCE74\uB4DC\uB85C \uC989\uC2DC \uC810\uD504", "Jump to Nth card") },
        {
          keys: ["Enter"],
          desc: tr("\uB178\uD2B8 \uC5F4\uAE30 (\uBE60\uB978 \uD3B8\uC9D1 \uC5F4\uB9BC \uC2DC \uD3B8\uC9D1 \uC9C4\uC785) / \uD3F4\uB354 \uC548\uC73C\uB85C \uC9C4\uC785", "Open note (or focus Quick Edit when open) / enter folder")
        },
        { keys: ["\u2318/Ctrl", "Enter"], desc: tr("\uC0C8 \uD0ED\uC5D0\uC11C \uB178\uD2B8 \uC5F4\uAE30", "Open note in new tab") },
        { keys: ["Backspace"], desc: tr("\uC0C1\uC704 \uD3F4\uB354\uB85C \uC774\uB3D9", "Go to parent folder") },
        { keys: ["\u2318/Ctrl", "F"], desc: tr("\uBCF4\uB4DC \uB0B4 \uAC80\uC0C9 (\uB610\uB294 /)", "Search in board (or /)") },
        { keys: ["B"], desc: tr("\uBD81\uB9C8\uD06C \uBA54\uB274 \uC5F4\uAE30", "Open bookmarks menu") },
        {
          keys: [tr("\uB2E8\uCD95\uD0A4 \uC124\uC815", "Hotkeys")],
          desc: tr(
            "\uD604\uC7AC \uD0ED(\uB610\uB294 \uBE60\uB978 \uD3B8\uC9D1) \uB2EB\uACE0 \uBCF4\uB4DC \uBCF5\uADC0 \u2014 \uC635\uC2DC\uB514\uC5B8 \uB2E8\uCD95\uD0A4\uC5D0\uC11C \uC790\uC720 \uC9C0\uC815 (\uCD94\uCC9C: Ctrl+Shift+Enter)",
            "Close current tab / Quick Edit & return to board \u2014 bind in Hotkeys (suggested: Ctrl+Shift+Enter)"
          )
        },
        { keys: ["?"], desc: tr("\uB2E8\uCD95\uD0A4 \uB3C4\uC6C0\uB9D0 \uC5F4\uAE30 \xB7 \uB2EB\uAE30", "Toggle keyboard shortcuts") }
      ]
    },
    {
      title: tr("\uBE60\uB978 \uD3B8\uC9D1 & \uC811\uAE30/\uD3BC\uCE58\uAE30", "Quick Edit & Fold"),
      items: [
        {
          keys: ["Space"],
          desc: tr("\uD30C\uC77C: \uBE60\uB978 \uD3B8\uC9D1 \uC5F4\uAE30\xB7\uB2EB\uAE30 \uD1A0\uAE00 / \uD3F4\uB354: \uC811\uAE30\xB7\uD3BC\uCE58\uAE30", "File: toggle Quick Edit preview / Folder: fold toggle")
        },
        { keys: ["["], desc: tr("\uD3EC\uCEE4\uC2A4 \uD3F4\uB354 \uD558\uC704 \uC811\uAE30 (\uC9C1\uC18D\uC5D0\uC11C\uB294 \uC804\uCCB4 \uC811\uAE30)", "Collapse subfolders (or collapse all from Direct)") },
        { keys: ["]"], desc: tr("\uD3EC\uCEE4\uC2A4 \uD3F4\uB354 \uD558\uC704 \uD3BC\uCE58\uAE30 (\uC9C1\uC18D\uC5D0\uC11C\uB294 \uC804\uCCB4 \uD3BC\uCE58\uAE30)", "Expand subfolders (or expand all from Direct)") },
        {
          keys: ["Esc"],
          desc: tr("\uD3B8\uC9D1\uAE30 \u2192 \uBCF4\uB4DC \uBCF5\uADC0 (2\uD68C \uB2EB\uAE30) / \uC120\uD0DD\xB7\uD074\uB9BD\uBCF4\uB4DC\xB7\uC774\uB3D9 \uCDE8\uC18C", "Quick Edit \u2192 board (2nd closes) / clear selection, clipboard, carry")
        }
      ]
    },
    {
      title: tr("\uD30C\uC77C \xB7 \uD3F4\uB354 \uC815\uB9AC & \uD3B8\uC9D1", "Organize & Edit"),
      items: [
        { keys: ["Option/Alt", tr("\uBC29\uD5A5\uD0A4", "Arrows")], desc: tr("\uD56D\uBAA9 \uB4E4\uACE0 \uC774\uB3D9 (\uD0A4 \uB5BC\uBA74 \uB4DC\uB86D)", "Carry & move items (release key to drop)") },
        { keys: ["Option/Alt", "1 ~ 9"], desc: tr("N\uBC88\uC9F8 \uCE74\uB4DC\uB85C \uC6D0\uD0A4 \uC774\uB3D9", "Move directly to Nth card") },
        { keys: ["Shift", "\u2191/\u2193"], desc: tr("\uBC94\uC704 \uB2E4\uC911 \uC120\uD0DD", "Range multi-select") },
        { keys: ["\u2318/Ctrl", "A"], desc: tr("\uD604\uC7AC \uCE74\uB4DC \uC804\uCCB4 \uC120\uD0DD", "Select all in current card") },
        { keys: ["\u2318/Ctrl", "C / X / V"], desc: tr("\uD30C\uC77C \xB7 \uD3F4\uB354 \uBCF5\uC0AC \xB7 \uC798\uB77C\uB0B4\uAE30 \xB7 \uBD99\uC5EC\uB123\uAE30", "Copy / cut / paste files & folders") },
        { keys: ["\u2318/Ctrl", "Z"], desc: tr("\uB9C8\uC9C0\uB9C9 \uC774\uB3D9 \xB7 \uC2A4\uD0C0\uC77C \xB7 \uACE0\uC815 \xB7 \uC77C\uAD04 \uD06C\uAE30 \uB418\uB3CC\uB9AC\uAE30", "Undo last move / style / pin / batch resize") },
        { keys: ["N / Shift+N"], desc: tr("\uD3EC\uCEE4\uC2A4 \uD3F4\uB354\uC5D0 \uC0C8 \uB178\uD2B8 / \uC0C8 \uD3F4\uB354 \uC0DD\uC131", "New note / new folder in focused folder") },
        { keys: ["F2 / R"], desc: tr("\uC81C\uC790\uB9AC \uC774\uB984 \uBC14\uAFB8\uAE30", "Inline rename") },
        {
          keys: ["P"],
          desc: tr("\uD3F4\uB354 \uB0B4 \uD30C\uC77C\xB7\uD558\uC704\uD3F4\uB354 \uC0C1\uB2E8 \uACE0\uC815 \uD1A0\uAE00 (\uACE0\uC815 \uD56D\uBAA9\uB07C\uB9AC \uB4DC\uB798\uADF8 \uC21C\uC11C \uBCC0\uACBD)", "Pin / unpin file or subfolder to top (drag pinned items to reorder)")
        },
        {
          keys: ["= \xB7 \u2318/Ctrl+Shift+H"],
          desc: tr("\uD30C\uC77C\xB7\uD3F4\uB354 \uD615\uAD11\uD39C \uD314\uB808\uD2B8 (= \uC5F0\uD0C0: \uCD5C\uADFC \uC0C9 \uC989\uC2DC \uC801\uC6A9/\uD574\uC81C)", "Highlight palette (double-tap = : toggle last color)")
        },
        {
          keys: ["\u2318/Ctrl+B \xB7 *"],
          desc: tr("\uD30C\uC77C\xB7\uD3F4\uB354 \uC774\uB984 \uAD75\uAC8C(Bold) \uD1A0\uAE00", "Toggle bold on file / folder name")
        },
        { keys: ["\u2318/Ctrl", "\u232B"], desc: tr("\uC120\uD0DD \uD56D\uBAA9 \uD734\uC9C0\uD1B5\uC73C\uB85C \uC0AD\uC81C (\uB610\uB294 Delete)", "Move selected items to trash (or Delete)") }
      ]
    },
    {
      title: tr("\uCE74\uB4DC \uC21C\uC11C & \uB808\uC774\uC544\uC6C3 \uB4DC\uB798\uADF8 \uBD84\uD560", "Card Order & Drag Layout"),
      items: [
        { keys: ["Shift", "\u2190/\u2192"], desc: tr("\uCE74\uB4DC \uC21C\uC11C \uC774\uB3D9 (\uD3F4\uB354 \uD5E4\uB354 \xB7 \uC9C1\uC18D \uCE74\uB4DC)", "Reorder card (folder header / Direct card)") },
        { keys: [tr("\uD5E4\uB354 \uB4DC\uB798\uADF8", "Drag Header")], desc: tr("\uCE74\uB4DC \uC21C\uC11C \uB9C8\uC6B0\uC2A4 \uB4DC\uB798\uADF8 \uBCC0\uACBD", "Drag header to reorder cards") },
        {
          keys: [tr("\uC5F4 \uC0AC\uC774 \uB4DC\uB798\uADF8", "Drag Col Gap")],
          desc: tr("Flow: \uB2E4\uB2E8 \uB108\uBE44 \uC870\uC808 \xB7 Vertical/Horizontal: 1~6\uC5F4 \uBD84\uD560", "Flow: column width \xB7 Vertical/Horizontal: 1\u20136 cols")
        },
        {
          keys: [tr("\uCE74\uB4DC \uD558\uB2E8 \uB4DC\uB798\uADF8", "Drag Card Bottom")],
          desc: tr("Vertical/Horizontal: \uCE74\uB4DC \uB192\uC774 \uBD84\uD560(\uB354\uBE14\uD074\uB9AD 1/2\u2194\uC804\uCCB4)", "Vertical/Horizontal: card height (dbl-click full/half)")
        },
        {
          keys: ["L"],
          desc: tr("Flow \uCE74\uB4DC \uB192\uC774 \uAC15\uC81C \uACE0\uC815(\uC790\uBB3C\uC1E0) \uD1A0\uAE00", "Toggle Flow card height lock")
        },
        {
          keys: [tr("Flow \uD558\uB2E8 \uD638\uBC84", "Hover Flow Bottom")],
          desc: tr("1/3 \xB7 1/2 \xB7 1\uC5F4 \xB7 \u221E \xB7 \uB192\uC774 \uACE0\uC815 \xB7 \uD3F4\uB354\uBCC4 \uC815\uB82C \xB7 \uC0C1\uB300 \uBE44\uC728 \uB4DC\uB798\uADF8", "1/3 \xB7 1/2 \xB7 1c \xB7 \u221E \xB7 height lock \xB7 folder sort \xB7 ratio drag")
        }
      ]
    }
  ];
}
function renderShortcutsGrid(containerEl) {
  const grid = containerEl.createDiv({ cls: "fb-shortcuts-grid" });
  for (const group of getShortcutGroups()) {
    const section = grid.createDiv({ cls: "fb-shortcut-group" });
    section.createDiv({ cls: "fb-shortcut-group-title", text: group.title });
    const list = section.createDiv({ cls: "fb-shortcut-list" });
    for (const item of group.items) {
      const row = list.createDiv({ cls: "fb-shortcut-row" });
      const keysWrap = row.createDiv({ cls: "fb-shortcut-keys" });
      item.keys.forEach((keyLabel, idx) => {
        if (idx > 0) {
          keysWrap.createSpan({ cls: "fb-kbd-plus", text: "+" });
        }
        keysWrap.createEl("kbd", { cls: "fb-kbd", text: keyLabel });
      });
      row.createSpan({ cls: "fb-shortcut-desc", text: item.desc });
    }
  }
}
var ShortcutHelpModal = class extends import_obsidian4.Modal {
  constructor(app) {
    super(app);
    this.boundKeydown = (e) => {
      if (!e.metaKey && !e.ctrlKey && !e.altKey && (e.key === "?" || e.shiftKey && e.code === "Slash")) {
        e.preventDefault();
        e.stopPropagation();
        this.close();
      }
    };
  }
  onOpen() {
    const { contentEl, modalEl } = this;
    modalEl.addClass("fb-shortcut-modal");
    contentEl.empty();
    const header = contentEl.createDiv({ cls: "fb-shortcut-modal-header" });
    header.createSpan({ cls: "fb-shortcut-modal-title", text: i18n.shortcutModalTitle() });
    header.createSpan({ cls: "fb-shortcut-modal-hint", text: i18n.shortcutModalHint() });
    renderShortcutsGrid(contentEl);
    window.addEventListener("keydown", this.boundKeydown, true);
  }
  onClose() {
    window.removeEventListener("keydown", this.boundKeydown, true);
    this.contentEl.empty();
  }
};

// src/settings.ts
var StartupNoteSuggestModal = class extends import_obsidian5.FuzzySuggestModal {
  constructor(app, onSelect) {
    super(app);
    this.onSelect = onSelect;
    this.setPlaceholder(i18n.startupNoteModalPlaceholder());
  }
  getItems() {
    return this.app.vault.getFiles().sort((a, b) => {
      const aMd = a.extension === "md" ? 0 : 1;
      const bMd = b.extension === "md" ? 0 : 1;
      if (aMd !== bMd) return aMd - bMd;
      return a.path.localeCompare(b.path, void 0, { numeric: true });
    });
  }
  getItemText(file) {
    return file.path;
  }
  onChooseItem(file) {
    this.onSelect(file);
  }
};
var StartupCommandSuggestModal = class extends import_obsidian5.FuzzySuggestModal {
  constructor(app, onSelect) {
    super(app);
    this.onSelect = onSelect;
    this.setPlaceholder(i18n.startupCmdModalPlaceholder());
  }
  getItems() {
    const cmds = this.app.commands;
    const list = cmds?.listCommands ? cmds.listCommands() : Object.values(cmds?.commands ?? {});
    return list.filter((c) => Boolean(c?.id && c?.name)).sort((a, b) => a.name.localeCompare(b.name, void 0, { numeric: true }));
  }
  getItemText(cmd) {
    return cmd.name;
  }
  onChooseItem(cmd) {
    this.onSelect(cmd);
  }
};
var FolderBoardSettingTab = class extends import_obsidian5.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    new import_obsidian5.Setting(containerEl).setName(i18n.settingLanguageName()).setDesc(i18n.settingLanguageDesc()).addDropdown(
      (dd) => dd.addOption("auto", i18n.settingLanguageAuto()).addOption("en", i18n.settingLanguageEn()).addOption("ko", i18n.settingLanguageKo()).setValue(this.plugin.settings.languageMode).onChange(async (value) => {
        await this.plugin.setLanguageModeSetting(value);
        this.display();
      })
    );
    new import_obsidian5.Setting(containerEl).setName(i18n.settingCmdAliasName()).setDesc(i18n.settingCmdAliasDesc()).addText(
      (text) => text.setPlaceholder(i18n.settingCmdAliasPlaceholder()).setValue(this.plugin.settings.openCommandAlias).onChange(async (value) => {
        this.plugin.settings.openCommandAlias = value;
        this.plugin.syncCommandNames();
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian5.Setting(containerEl).setName(i18n.settingLayoutName()).setDesc(i18n.settingLayoutDesc()).addDropdown(
      (dd) => dd.addOption("flow", i18n.settingLayoutFlow()).addOption("horizontal", i18n.settingLayoutHorizontal()).addOption("vertical", i18n.settingLayoutVertical()).setValue(this.plugin.settings.gridCols).onChange(async (value) => {
        this.plugin.settings.gridCols = value;
        await this.plugin.saveSettings();
        this.plugin.refreshOpenViews();
      })
    );
    new import_obsidian5.Setting(containerEl).setName(i18n.settingSortName()).addDropdown(
      (dd) => dd.addOption("name", i18n.settingSortOptName()).addOption("mtime", i18n.settingSortOptMtime()).setValue(this.plugin.settings.sortBy).onChange(async (value) => {
        this.plugin.settings.sortBy = value;
        await this.plugin.saveSettings();
        this.plugin.refreshOpenViews();
      })
    );
    new import_obsidian5.Setting(containerEl).setName(i18n.settingOpenBehaviorName()).addDropdown(
      (dd) => dd.addOption("same-tab", i18n.settingOpenSameTab()).addOption("new-tab", i18n.settingOpenNewTab()).setValue(this.plugin.settings.openBehavior).onChange(async (value) => {
        this.plugin.settings.openBehavior = value;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian5.Setting(containerEl).setName(i18n.settingAutoPinName()).setDesc(i18n.settingAutoPinDesc()).addToggle(
      (toggle) => toggle.setValue(this.plugin.settings.autoPinTab).onChange(async (value) => {
        this.plugin.settings.autoPinTab = value;
        await this.plugin.saveSettings();
        this.plugin.syncOpenBoardPinState(value);
      })
    );
    new import_obsidian5.Setting(containerEl).setName(i18n.settingAutoCollapseName()).setDesc(i18n.settingAutoCollapseDesc()).addToggle(
      (toggle) => toggle.setValue(this.plugin.settings.autoCollapseLeftSidebar).onChange(async (value) => {
        await this.plugin.setAutoCollapseLeftSidebar(value);
      })
    );
    new import_obsidian5.Setting(containerEl).setName(i18n.settingNoteHeaderReturnName()).setDesc(i18n.settingNoteHeaderReturnDesc()).addToggle(
      (toggle) => toggle.setValue(this.plugin.settings.showReturnButtonInNoteHeader).onChange(async (value) => {
        this.plugin.settings.showReturnButtonInNoteHeader = value;
        await this.plugin.saveSettings();
        this.plugin.syncLeafReturnButtons();
      })
    );
    new import_obsidian5.Setting(containerEl).setName(i18n.settingHeaderUtilityName()).setDesc(i18n.settingHeaderUtilityDesc()).addToggle(
      (toggle) => toggle.setValue(this.plugin.settings.showHeaderUtilityButtons).onChange(async (value) => {
        this.plugin.settings.showHeaderUtilityButtons = value;
        await this.plugin.saveSettings();
        this.plugin.syncLeafReturnButtons();
      })
    );
    new import_obsidian5.Setting(containerEl).setName(i18n.settingStartupPageName()).setDesc(i18n.settingStartupPageDesc()).addDropdown(
      (dd) => dd.addOption("none", i18n.settingStartupOptNone()).addOption("folder-board", i18n.settingStartupOptBoard()).addOption("note", i18n.settingStartupOptNote()).addOption("command", i18n.settingStartupOptCommand()).setValue(this.plugin.settings.startupPageMode).onChange(async (value) => {
        this.plugin.settings.startupPageMode = value;
        await this.plugin.saveSettings();
        this.plugin.syncOpenBoardStartupState();
        this.display();
      })
    );
    if (this.plugin.settings.startupPageMode === "note") {
      const curNote = this.plugin.settings.startupNotePath;
      const noteSetting = new import_obsidian5.Setting(containerEl).setName(i18n.settingStartupNoteName()).setDesc(i18n.settingStartupNoteDesc(curNote)).addButton(
        (btn) => btn.setButtonText(i18n.settingStartupNoteChoose()).onClick(() => {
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
        noteSetting.addButton(
          (btn) => btn.setButtonText(i18n.settingStartupNoteClear()).onClick(async () => {
            this.plugin.settings.startupNotePath = "";
            await this.plugin.saveSettings();
            this.plugin.syncOpenBoardStartupState();
            this.display();
          })
        );
      }
    } else if (this.plugin.settings.startupPageMode === "command") {
      const cmdId = this.plugin.settings.startupCommandId;
      const cmds = this.app.commands;
      const resolvedCmd = cmdId ? cmds?.commands?.[cmdId] : void 0;
      const displayLabel = resolvedCmd?.name || cmdId;
      const unavailable = Boolean(cmdId && !resolvedCmd);
      const cmdSetting = new import_obsidian5.Setting(containerEl).setName(i18n.settingStartupCmdName()).setDesc(i18n.settingStartupCmdDesc(displayLabel, unavailable)).addButton(
        (btn) => btn.setButtonText(i18n.settingStartupCmdChoose()).onClick(() => {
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
        cmdSetting.addButton(
          (btn) => btn.setButtonText(i18n.settingStartupCmdClear()).onClick(async () => {
            this.plugin.settings.startupCommandId = "";
            await this.plugin.saveSettings();
            this.plugin.syncOpenBoardStartupState();
            this.display();
          })
        );
      }
    }
    new import_obsidian5.Setting(containerEl).setName(i18n.settingRecentCardName()).setDesc(i18n.settingRecentCardDesc()).addToggle(
      (toggle) => toggle.setValue(this.plugin.settings.showRecentFilesCard).onChange(async (value) => {
        this.plugin.settings.showRecentFilesCard = value;
        await this.plugin.saveSettings();
        this.plugin.refreshOpenViews();
        this.display();
      })
    );
    if (this.plugin.settings.showRecentFilesCard) {
      new import_obsidian5.Setting(containerEl).setName(i18n.settingRecentCountName()).setDesc(i18n.settingRecentCountDesc()).addDropdown(
        (dd) => dd.addOption("5", i18n.recentCountOption(5)).addOption("10", i18n.recentCountOption(10)).addOption("15", i18n.recentCountOption(15)).addOption("20", i18n.recentCountOption(20)).setValue(String(this.plugin.settings.recentFilesCount)).onChange(async (value) => {
          const parsed = Number(value);
          this.plugin.settings.recentFilesCount = Number.isFinite(parsed) ? parsed : 15;
          await this.plugin.saveSettings();
          this.plugin.refreshOpenViews();
        })
      );
    }
    new import_obsidian5.Setting(containerEl).setName(i18n.settingFlowSubfolderGuidesName()).setDesc(i18n.settingFlowSubfolderGuidesDesc()).addToggle(
      (toggle) => toggle.setValue(this.plugin.settings.showFlowSubfolderGuides).onChange(async (value) => {
        await this.plugin.setShowFlowSubfolderGuides(value);
      })
    );
    new import_obsidian5.Setting(containerEl).setName(i18n.settingEdgeBehaviorName()).setDesc(i18n.settingEdgeBehaviorDesc()).addDropdown(
      (dd) => dd.addOption("adaptive", i18n.settingEdgeAdaptive()).addOption("loop", i18n.settingEdgeLoop()).setValue(this.plugin.settings.verticalEdgeBehavior).onChange(async (value) => {
        this.plugin.settings.verticalEdgeBehavior = value;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian5.Setting(containerEl).setName(i18n.settingResetOrderName()).setDesc(i18n.settingResetOrderDesc()).addButton(
      (btn) => btn.setButtonText(i18n.reset()).onClick(async () => {
        await this.plugin.resetAllFolderOrders();
        this.plugin.refreshOpenViews();
      })
    );
    new import_obsidian5.Setting(containerEl).setName(i18n.settingResetExpandedName()).addButton(
      (btn) => btn.setButtonText(i18n.reset()).onClick(async () => {
        await this.plugin.resetAllExpandedStates();
        this.plugin.refreshOpenViews();
      })
    );
    new import_obsidian5.Setting(containerEl).setName(i18n.settingShortcutsHeading()).setHeading();
    const shortcutWrap = containerEl.createDiv({ cls: "fb-settings-shortcuts" });
    renderShortcutsGrid(shortcutWrap);
  }
};

// src/native-sync.ts
var import_obsidian6 = require("obsidian");
var fallbackCache = null;
var stickyFolderClosed = null;
var stickyFolderOpen = null;
var mfiSvgIdCounter = 0;
var CACHE_TTL_MS = 2e3;
var MATERIAL_SVG_CACHE_MAX = 320;
var materialSvgCache = /* @__PURE__ */ new Map();
function remapSvgIdsInPlace(svgEl) {
  const idNodes = Array.from(svgEl.querySelectorAll("[id]"));
  if (svgEl.hasAttribute("id")) idNodes.unshift(svgEl);
  if (idNodes.length === 0) return;
  const prefix = `fb-mfi-${++mfiSvgIdCounter}-`;
  const idMap = /* @__PURE__ */ new Map();
  for (const node of idNodes) {
    const oldId = node.getAttribute("id");
    if (!oldId) continue;
    const nextId = `${prefix}${oldId}`;
    idMap.set(oldId, nextId);
    node.setAttribute("id", nextId);
  }
  for (const node of [svgEl, ...Array.from(svgEl.querySelectorAll("*"))]) {
    for (const attr of Array.from(node.attributes)) {
      let val = attr.value;
      if (attr.localName === "href" && val.startsWith("#")) {
        const mapped = idMap.get(val.slice(1));
        if (mapped) val = `#${mapped}`;
      }
      val = val.replace(/url\(\s*(['"]?)#([^'")\s]+)\1\s*\)/g, (m, _q, ref) => {
        const mapped = idMap.get(ref);
        return mapped ? `url(#${mapped})` : m;
      });
      if (val !== attr.value) {
        node.setAttributeNS(attr.namespaceURI, attr.name, val);
      }
    }
  }
}
function tryExtractMaterialIcon(app, path, fallbackIcon, isExpandedFolder) {
  try {
    const plugins = app.plugins;
    if (plugins?.enabledPlugins && !plugins.enabledPlugins.has("material-icon-theme")) return null;
    const mfi = plugins?.plugins?.["material-icon-theme"];
    if (!mfi) return null;
    let svgMarkup = "";
    if (fallbackIcon === "folder") {
      if (mfi.settings?.applyToFolders === false) return null;
      if (typeof mfi.getFolderIconKey !== "function" || typeof mfi.getIconSet !== "function" || typeof mfi.getSvg !== "function") {
        return null;
      }
      const isCollapsed = isExpandedFolder === void 0 ? true : !isExpandedFolder;
      const key = mfi.getFolderIconKey(path, isCollapsed);
      const set = mfi.getIconSet(key);
      if (!set) return null;
      svgMarkup = mfi.getSvg(set);
    } else if (fallbackIcon === "file-text") {
      if (mfi.settings?.applyToFiles === false) return null;
      if (typeof mfi.getFileIconSvg !== "function") return null;
      svgMarkup = mfi.getFileIconSvg(path);
    } else {
      return null;
    }
    if (!svgMarkup) return null;
    let cached = materialSvgCache.get(svgMarkup);
    if (!cached) {
      const parsed = new DOMParser().parseFromString(svgMarkup, "image/svg+xml");
      if (parsed.querySelector("parsererror")) return null;
      const svgRoot = parsed.documentElement;
      if (!svgRoot || svgRoot.nodeName.toLowerCase() !== "svg") return null;
      const svgTemplate = document.importNode(svgRoot, true);
      svgTemplate.setAttribute("width", "15");
      svgTemplate.setAttribute("height", "15");
      const hasIds = svgTemplate.hasAttribute("id") || Boolean(svgTemplate.querySelector("[id]"));
      const wrapperTemplate = createSpan({ cls: "mfi-icon fb-cloned-native-icon" });
      wrapperTemplate.appendChild(svgTemplate.cloneNode(true));
      if (materialSvgCache.size >= MATERIAL_SVG_CACHE_MAX) {
        materialSvgCache.clear();
      }
      cached = { svgTemplate, wrapperTemplate, hasIds };
      materialSvgCache.set(svgMarkup, cached);
    }
    if (!cached.hasIds) {
      return { kind: "node", template: cached.wrapperTemplate };
    }
    const svgEl = cached.svgTemplate.cloneNode(true);
    remapSvgIdsInPlace(svgEl);
    const wrapper = createSpan({ cls: "mfi-icon fb-cloned-native-icon" });
    wrapper.appendChild(svgEl);
    return { kind: "node", template: wrapper };
  } catch {
    return null;
  }
}
function invalidateNativeIconCache() {
  fallbackCache = null;
  materialSvgCache.clear();
}
function getNativeFileExplorerItems(app) {
  try {
    const leaves = app.workspace.getLeavesOfType("file-explorer");
    if (!leaves || leaves.length === 0) return null;
    const view = leaves[0].view;
    return view?.fileItems || null;
  } catch {
    return null;
  }
}
function stripCssQuotes(raw) {
  const trimmed = raw.trim();
  if (trimmed === "none" || trimmed === "normal" || trimmed === "" || trimmed === '""' || trimmed === "''") {
    return "";
  }
  let inner = trimmed;
  if (inner.startsWith('"') && inner.endsWith('"') || inner.startsWith("'") && inner.endsWith("'")) {
    inner = inner.slice(1, -1);
  }
  return inner.replace(/[\s\u200B-\u200F\u202A-\u202E\u2060\uFEFF\u00A0]+/g, "");
}
function extractPseudoIcon(el) {
  if (!el || !el.isConnected) return null;
  const cs = window.getComputedStyle(el, "::before");
  if (!cs || cs.display === "none" || cs.visibility === "hidden" || cs.opacity === "0") return null;
  const bgImage = cs.backgroundImage && cs.backgroundImage !== "none" ? cs.backgroundImage : "";
  const rawMask = cs.maskImage && cs.maskImage !== "none" ? cs.maskImage : cs.getPropertyValue("-webkit-mask-image");
  const maskImage = rawMask && rawMask !== "none" ? rawMask : "";
  const text = stripCssQuotes(cs.content || "");
  if (!bgImage && !maskImage && !text) return null;
  if (!text) {
    const w = parseFloat(cs.width) || 0;
    const h = parseFloat(cs.height) || 0;
    if (w > 0 && w < 8 && h > 0 && h < 8) return null;
  }
  return {
    backgroundImage: bgImage,
    backgroundSize: cs.backgroundSize || "contain",
    backgroundRepeat: cs.backgroundRepeat || "no-repeat",
    backgroundPosition: cs.backgroundPosition || "center",
    maskImage,
    maskSize: cs.maskSize || cs.getPropertyValue("-webkit-mask-size") || "contain",
    maskRepeat: cs.maskRepeat || cs.getPropertyValue("-webkit-mask-repeat") || "no-repeat",
    maskPosition: cs.maskPosition || cs.getPropertyValue("-webkit-mask-position") || "center",
    backgroundColor: cs.backgroundColor || "",
    color: cs.color || "",
    text,
    fontFamily: cs.fontFamily || "",
    fontSize: cs.fontSize || ""
  };
}
function isBuiltinExplorerElement(el) {
  return el.classList.contains("collapse-icon") || el.classList.contains("nav-folder-collapse-indicator") || el.classList.contains("nav-file-tag") || el.classList.contains("tree-item-flair-outer") || el.classList.contains("tree-item-flair");
}
function cloneAndPreserveVisuals(source, parentEl) {
  const clone = source.cloneNode(true);
  clone.classList.add("fb-cloned-native-icon");
  if (source.isConnected) {
    const cs = window.getComputedStyle(source);
    const parentColor = parentEl.isConnected ? window.getComputedStyle(parentEl).color : "";
    const tag = clone.tagName.toLowerCase();
    const isGraphicSelf = tag === "svg" || tag === "img";
    const hasGraphicChild = isGraphicSelf || Boolean(clone.querySelector("svg, img"));
    if (!hasGraphicChild && clone.instanceOf(HTMLElement)) {
      if (cs.backgroundImage && cs.backgroundImage !== "none") {
        clone.addClass("fb-cloned-native-bg-icon");
        const bgProps = {
          "background-image": cs.backgroundImage
        };
        if (cs.backgroundSize) bgProps["background-size"] = cs.backgroundSize;
        if (cs.backgroundRepeat) bgProps["background-repeat"] = cs.backgroundRepeat;
        if (cs.backgroundPosition) bgProps["background-position"] = cs.backgroundPosition;
        clone.setCssProps(bgProps);
      }
      const rawMask = cs.maskImage && cs.maskImage !== "none" ? cs.maskImage : cs.getPropertyValue("-webkit-mask-image");
      if (rawMask && rawMask !== "none") {
        clone.addClass("fb-cloned-native-mask-icon");
        const maskSize = cs.maskSize || "contain";
        const maskProps = {
          "mask-image": rawMask,
          "-webkit-mask-image": rawMask,
          "mask-size": maskSize,
          "-webkit-mask-size": maskSize
        };
        if (cs.backgroundColor && cs.backgroundColor !== "rgba(0, 0, 0, 0)") {
          maskProps["background-color"] = cs.backgroundColor;
        }
        clone.setCssProps(maskProps);
      }
    }
    if ((clone.instanceOf(HTMLElement) || clone.instanceOf(SVGElement)) && !clone.style.color && cs.color && cs.color !== parentColor) {
      clone.style.color = cs.color;
    }
    const srcSvg = tag === "svg" ? source : source.querySelector("svg");
    const dstSvg = tag === "svg" ? clone : clone.querySelector("svg");
    if (srcSvg instanceof SVGElement && dstSvg instanceof SVGElement) {
      const svgCs = window.getComputedStyle(srcSvg);
      if (!dstSvg.style.color && svgCs.color && svgCs.color !== parentColor) {
        dstSvg.style.color = svgCs.color;
      }
    }
  }
  return clone;
}
function isCandidateIconElement(el) {
  const tag = el.tagName.toLowerCase();
  if (tag === "svg" || tag === "img") return true;
  if (el.querySelector("svg, img")) return true;
  if (el.hasAttribute("data-icon")) return true;
  const cls = el.getAttribute("class") || "";
  if (/icon/i.test(cls)) return true;
  const text = (el.textContent || "").trim();
  if (text.length > 0 && [...text].length <= 3) return true;
  if (el.isConnected) {
    const cs = window.getComputedStyle(el);
    const hasBg = Boolean(cs.backgroundImage && cs.backgroundImage !== "none");
    const rawMask = cs.maskImage && cs.maskImage !== "none" ? cs.maskImage : cs.getPropertyValue("-webkit-mask-image");
    if (hasBg || rawMask && rawMask !== "none") return true;
  }
  return false;
}
function extractIconFromNativeSelf(nativeSelf) {
  const titleContent = nativeSelf.querySelector(".tree-item-inner");
  for (const child of Array.from(nativeSelf.children)) {
    if (child === titleContent || isBuiltinExplorerElement(child)) continue;
    if (isCandidateIconElement(child)) {
      return { kind: "node", template: cloneAndPreserveVisuals(child, nativeSelf) };
    }
  }
  if (titleContent) {
    for (const child of Array.from(titleContent.children)) {
      if (isBuiltinExplorerElement(child)) continue;
      if (isCandidateIconElement(child)) {
        return { kind: "node", template: cloneAndPreserveVisuals(child, titleContent) };
      }
    }
  }
  const pseudo = extractPseudoIcon(titleContent) || extractPseudoIcon(nativeSelf);
  if (pseudo) {
    return { kind: "pseudo", styles: pseudo };
  }
  return null;
}
function renderExtractedIcon(container, icon) {
  if (icon.kind === "node") {
    container.appendChild(icon.template.cloneNode(true));
    return;
  }
  const span = container.createSpan({ cls: "fb-mirrored-pseudo-icon" });
  const s = icon.styles;
  if (s.backgroundImage) {
    span.style.backgroundImage = s.backgroundImage;
    span.style.backgroundSize = s.backgroundSize;
    span.style.backgroundRepeat = s.backgroundRepeat;
    span.style.backgroundPosition = s.backgroundPosition;
  } else if (s.maskImage) {
    span.style.maskImage = s.maskImage;
    span.style.setProperty("-webkit-mask-image", s.maskImage);
    span.style.maskSize = s.maskSize;
    span.style.setProperty("-webkit-mask-size", s.maskSize);
    span.style.maskRepeat = s.maskRepeat;
    span.style.setProperty("-webkit-mask-repeat", s.maskRepeat);
    span.style.maskPosition = s.maskPosition;
    span.style.setProperty("-webkit-mask-position", s.maskPosition);
    span.style.backgroundColor = s.backgroundColor && s.backgroundColor !== "rgba(0, 0, 0, 0)" ? s.backgroundColor : s.color || "currentColor";
  } else if (s.text) {
    span.setText(s.text);
    if (s.color) span.style.color = s.color;
    if (s.fontFamily) span.style.fontFamily = s.fontFamily;
    if (s.fontSize) span.style.fontSize = s.fontSize;
  }
}
function getExtensionFromPath(path) {
  const fileName = path.split("/").pop() || "";
  const dotIdx = fileName.lastIndexOf(".");
  if (dotIdx <= 0 || dotIdx === fileName.length - 1) return "";
  return fileName.slice(dotIdx + 1).toLowerCase();
}
function getIconSignature(icon) {
  if (!icon) return "";
  if (icon.kind === "node") {
    const key = icon.template.getAttribute("data-mfi-icon-key");
    if (key) return `mfi:${key}`;
    const parts = [icon.template.tagName, icon.template.className?.toString() || ""];
    const svg = icon.template.tagName.toLowerCase() === "svg" ? icon.template : icon.template.querySelector("svg");
    if (svg) {
      const shapes = svg.querySelectorAll("path, circle, rect, polygon, line");
      for (const s of Array.from(shapes).slice(0, 4)) {
        parts.push(s.getAttribute("d") || s.getAttribute("points") || s.getAttribute("fill") || s.tagName);
      }
    } else {
      const img = icon.template.tagName.toLowerCase() === "img" ? icon.template : icon.template.querySelector("img");
      if (img) parts.push(img.getAttribute("src") || "");
      else parts.push((icon.template.textContent || "").trim());
    }
    return parts.join("|").slice(0, 160);
  }
  return icon.styles.backgroundImage || icon.styles.maskImage || icon.styles.text;
}
function isNativeFolderCollapsed(nativeSelf) {
  const folderItem = nativeSelf.closest(".nav-folder");
  if (folderItem) return folderItem.classList.contains("is-collapsed");
  const caret = nativeSelf.querySelector(".collapse-icon");
  return caret ? caret.classList.contains("is-collapsed") : true;
}
function getFallbackIconCache(fileItems) {
  const now = Date.now();
  if (fallbackCache && now - fallbackCache.builtAt < CACHE_TTL_MS) {
    return fallbackCache;
  }
  const byExt = /* @__PURE__ */ new Map();
  let defaultFolderClosed = null;
  let defaultFolderOpen = null;
  let defaultFolderClosedHtml = "";
  let defaultFolderOpenHtml = "";
  for (const [itemPath, entry] of Object.entries(fileItems)) {
    const selfEl = entry?.selfEl;
    if (!selfEl || !selfEl.isConnected) continue;
    const isFolder = selfEl.classList.contains("nav-folder-title");
    if (isFolder) {
      const collapsed = isNativeFolderCollapsed(selfEl);
      if (collapsed && !defaultFolderClosed) {
        const extracted2 = extractIconFromNativeSelf(selfEl);
        if (extracted2) {
          const mfiKey = extracted2.kind === "node" ? extracted2.template.getAttribute("data-mfi-icon-key") : null;
          if (!mfiKey || mfiKey === "folder") {
            defaultFolderClosed = extracted2;
            defaultFolderClosedHtml = getIconSignature(extracted2);
          }
        }
      } else if (!collapsed && !defaultFolderOpen) {
        const extracted2 = extractIconFromNativeSelf(selfEl);
        if (extracted2) {
          const mfiKey = extracted2.kind === "node" ? extracted2.template.getAttribute("data-mfi-icon-key") : null;
          if (!mfiKey || mfiKey === "folder-open") {
            defaultFolderOpen = extracted2;
            defaultFolderOpenHtml = getIconSignature(extracted2);
          }
        }
      }
      continue;
    }
    const ext = getExtensionFromPath(itemPath);
    if (!ext || byExt.has(ext)) continue;
    const extracted = extractIconFromNativeSelf(selfEl);
    if (extracted) {
      byExt.set(ext, extracted);
    }
  }
  if (!defaultFolderClosed || !defaultFolderOpen) {
    for (const entry of Object.values(fileItems)) {
      const selfEl = entry?.selfEl;
      if (!selfEl || !selfEl.isConnected || !selfEl.classList.contains("nav-folder-title")) continue;
      const collapsed = isNativeFolderCollapsed(selfEl);
      if (collapsed && !defaultFolderClosed) {
        const extracted = extractIconFromNativeSelf(selfEl);
        if (extracted) {
          defaultFolderClosed = extracted;
          defaultFolderClosedHtml = getIconSignature(extracted);
        }
      } else if (!collapsed && !defaultFolderOpen) {
        const extracted = extractIconFromNativeSelf(selfEl);
        if (extracted) {
          defaultFolderOpen = extracted;
          defaultFolderOpenHtml = getIconSignature(extracted);
        }
      }
      if (defaultFolderClosed && defaultFolderOpen) break;
    }
  }
  if (defaultFolderClosed) stickyFolderClosed = defaultFolderClosed;
  if (defaultFolderOpen) stickyFolderOpen = defaultFolderOpen;
  fallbackCache = {
    builtAt: now,
    byExt,
    defaultFolderClosed: defaultFolderClosed || stickyFolderClosed,
    defaultFolderOpen: defaultFolderOpen || stickyFolderOpen,
    defaultFolderClosedHtml,
    defaultFolderOpenHtml
  };
  return fallbackCache;
}
function applyNativeDecoration(app, path, iconContainer, titleEl, fallbackIcon, isExpandedFolder) {
  iconContainer.empty();
  iconContainer.removeClass("is-hidden");
  const fileItems = getNativeFileExplorerItems(app);
  const nativeSelf = fileItems?.[path]?.selfEl;
  if (nativeSelf) {
    const nativeTitle = nativeSelf.querySelector(".tree-item-inner");
    const customColor = nativeTitle?.style.color || nativeSelf.style.color || nativeSelf.style.getPropertyValue("--folder-color") || nativeSelf.style.getPropertyValue("--color");
    if (customColor) {
      titleEl.style.color = customColor;
    }
  }
  const rowEl = titleEl.parentElement?.instanceOf(HTMLElement) ? titleEl.parentElement : null;
  if (extractPseudoIcon(titleEl) || extractPseudoIcon(rowEl)) {
    iconContainer.addClass("is-hidden");
    return;
  }
  const materialIcon = tryExtractMaterialIcon(app, path, fallbackIcon, isExpandedFolder);
  if (materialIcon) {
    renderExtractedIcon(iconContainer, materialIcon);
    return;
  }
  const cache = fileItems ? getFallbackIconCache(fileItems) : null;
  if (nativeSelf) {
    const exactIcon = extractIconFromNativeSelf(nativeSelf);
    if (exactIcon) {
      if (fallbackIcon === "folder" && isExpandedFolder !== void 0 && cache) {
        const sig = getIconSignature(exactIcon);
        const isGenericFolder = sig === "mfi:folder" || sig === "mfi:folder-open" || cache.defaultFolderClosedHtml !== "" && sig === cache.defaultFolderClosedHtml || cache.defaultFolderOpenHtml !== "" && sig === cache.defaultFolderOpenHtml;
        if (isGenericFolder) {
          const stateMatched = isExpandedFolder ? cache.defaultFolderOpen || exactIcon : cache.defaultFolderClosed || exactIcon;
          renderExtractedIcon(iconContainer, stateMatched);
          return;
        }
      }
      renderExtractedIcon(iconContainer, exactIcon);
      return;
    }
  }
  if (cache) {
    let cachedIcon = null;
    if (fallbackIcon === "folder") {
      cachedIcon = isExpandedFolder ? cache.defaultFolderOpen || cache.defaultFolderClosed : cache.defaultFolderClosed || cache.defaultFolderOpen;
    } else {
      cachedIcon = cache.byExt.get(getExtensionFromPath(path)) || null;
    }
    if (cachedIcon) {
      renderExtractedIcon(iconContainer, cachedIcon);
      return;
    }
  }
  (0, import_obsidian6.setIcon)(iconContainer, fallbackIcon === "folder" && isExpandedFolder ? "folder-open" : fallbackIcon);
}
function reconcileRowPseudoIcons(app, container) {
  if (!container.isConnected) return;
  const rows = Array.from(container.querySelectorAll(".fb-row"));
  if (rows.length === 0) return;
  const customCss = app.customCss;
  const hasSnippets = Boolean(customCss?.enabledSnippets && customCss.enabledSnippets.size > 0);
  if (!hasSnippets) {
    const sampleFolder = rows.find((r) => r.classList.contains("nav-folder-title")) ?? null;
    const sampleFile = rows.find((r) => r.classList.contains("nav-file-title")) ?? null;
    const samples = [sampleFolder, sampleFile].filter((r) => r !== null);
    let anySamplePseudo = false;
    for (const row of samples) {
      const titleEl = row.querySelector(".tree-item-inner");
      if (extractPseudoIcon(titleEl) || extractPseudoIcon(row)) {
        anySamplePseudo = true;
        break;
      }
    }
    if (!anySamplePseudo) return;
  }
  const toHide = [];
  for (const row of rows) {
    const titleEl = row.querySelector(".tree-item-inner");
    if (extractPseudoIcon(titleEl) || extractPseudoIcon(row)) {
      const iconContainer = row.querySelector(".fb-native-icon");
      if (iconContainer) toHide.push(iconContainer);
    }
  }
  for (const iconContainer of toHide) {
    iconContainer.addClass("is-hidden");
  }
}
function openNativeFileMenu(app, event, target, cb) {
  const menu = new import_obsidian6.Menu();
  if (target instanceof import_obsidian6.TFolder) {
    const folderPath = target.isRoot() || target.path === "/" ? "" : target.path;
    menu.addItem(
      (item) => item.setTitle(i18n.newNote()).setIcon("file-plus").setSection("action-primary").onClick(() => cb.onRequestCreateNote(folderPath))
    );
    menu.addItem(
      (item) => item.setTitle(i18n.newFolder()).setIcon("folder-plus").setSection("action-primary").onClick(() => cb.onRequestCreateFolder(folderPath))
    );
    if (!target.isRoot()) {
      menu.addItem(
        (item) => item.setTitle(i18n.rename()).setIcon("pencil").setSection("danger").onClick(() => cb.onRequestRename(target))
      );
      menu.addItem(
        (item) => item.setTitle(cb.deleteLabel || i18n.delete()).setIcon("trash").setSection("danger").setWarning(true).onClick(async () => {
          if (cb.onRequestDelete) {
            await cb.onRequestDelete();
            return;
          }
          try {
            await app.fileManager.trashFile(target);
            cb.onMutated();
          } catch (err) {
            new import_obsidian6.Notice(i18n.deleteFailed(err instanceof Error ? err.message : String(err)));
          }
        })
      );
    }
  } else if (target instanceof import_obsidian6.TFile) {
    const parentFolderPath = target.parent && !target.parent.isRoot() && target.parent.path !== "/" ? target.parent.path : "";
    menu.addItem(
      (item) => item.setTitle(i18n.openInNewTab()).setIcon("file-plus").setSection("open").onClick(async () => {
        await app.workspace.getLeaf("tab").openFile(target);
      })
    );
    menu.addItem(
      (item) => item.setTitle(i18n.newNote()).setIcon("file-plus").setSection("action-primary").onClick(() => cb.onRequestCreateNote(parentFolderPath))
    );
    menu.addItem(
      (item) => item.setTitle(i18n.newFolder()).setIcon("folder-plus").setSection("action-primary").onClick(() => cb.onRequestCreateFolder(parentFolderPath))
    );
    menu.addItem(
      (item) => item.setTitle(i18n.rename()).setIcon("pencil").setSection("danger").onClick(() => cb.onRequestRename(target))
    );
    menu.addItem(
      (item) => item.setTitle(cb.deleteLabel || i18n.delete()).setIcon("trash").setSection("danger").setWarning(true).onClick(async () => {
        if (cb.onRequestDelete) {
          await cb.onRequestDelete();
          return;
        }
        try {
          await app.fileManager.trashFile(target);
          cb.onMutated();
        } catch (err) {
          new import_obsidian6.Notice(i18n.deleteFailed(err instanceof Error ? err.message : String(err)));
        }
      })
    );
  }
  if (cb.onPopulateCustomItems && !(target instanceof import_obsidian6.TFolder && target.isRoot())) {
    cb.onPopulateCustomItems(menu);
  }
  app.workspace.trigger("file-menu", menu, target, "file-explorer-context-menu", cb.leaf);
  menu.showAtMouseEvent(event);
}
function getFolderByPath(app, path) {
  if (!path || path === "/") return app.vault.getRoot();
  const abs = app.vault.getAbstractFileByPath(path);
  return abs instanceof import_obsidian6.TFolder ? abs : null;
}
function getFileByPath(app, path) {
  const abs = app.vault.getAbstractFileByPath(path);
  return abs instanceof import_obsidian6.TFile ? abs : null;
}

// src/types.ts
function normalizeFlowWindowSizeSpec(raw) {
  if (raw === void 0 || raw === null) {
    return { preset: "md", locked: false };
  }
  if (raw === "sm" || raw === "md" || raw === "lg" || raw === "inf") {
    return { preset: raw, locked: false };
  }
  if (typeof raw === "number" && Number.isFinite(raw)) {
    return { preset: "custom", rows: Math.max(2, Math.min(200, Math.round(raw))), locked: false };
  }
  if (typeof raw === "object") {
    const preset = raw.preset === "sm" || raw.preset === "md" || raw.preset === "lg" || raw.preset === "inf" || raw.preset === "custom" ? raw.preset : "md";
    const locked = preset === "inf" ? false : Boolean(raw.locked);
    const colRatio = typeof raw.colRatio === "number" && Number.isFinite(raw.colRatio) && raw.colRatio > 0 ? Math.max(0.15, Math.min(8, Math.round(raw.colRatio * 1e3) / 1e3)) : void 0;
    const rows = typeof raw.rows === "number" && Number.isFinite(raw.rows) ? Math.max(2, Math.min(200, Math.round(raw.rows))) : void 0;
    return {
      preset,
      ...colRatio !== void 0 ? { colRatio } : {},
      ...rows !== void 0 ? { rows } : {},
      locked
    };
  }
  return { preset: "md", locked: false };
}
function areFlowWindowSizeConfigsEqual(a, b) {
  return a.preset === b.preset && Boolean(a.locked) === Boolean(b.locked) && (a.colRatio ?? void 0) === (b.colRatio ?? void 0) && (a.rows ?? void 0) === (b.rows ?? void 0);
}
var ROOT_CARD_ORDER_KEY = "__root__";
var RECENT_CARD_ORDER_KEY = "__recent__";
var HIGHLIGHT_COLORS = [
  "gray",
  "yellow",
  "green",
  "blue",
  "purple",
  "pink",
  "orange"
];
var DEFAULT_SETTINGS = {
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

// src/board-view.ts
var VIEW_TYPE_FOLDER_BOARD = "folder-board-view";
var DRAG_MIME = "application/x-obsidian-folder-board";
var CARD_REORDER_MIME = "application/x-obsidian-folder-board-card";
var CARD_HEADER_KEY = "__card_header__";
var FLOW_WINDOW_SIZE = 15;
var CARD_PAGE_JUMP_STEP = 15;
var FLOW_MAX_DRAG_ROWS = 200;
var FLOW_COL_GAP = 12;
var FLOW_CARD_GAP = 8;
var FLOW_FOOTER_HEIGHT = 21;
var FLOW_FOOTER_BASE_MARGIN_TOP = 2;
var FLOW_MIN_CUSTOM_COL_RATIO = 0.15;
var FLOW_MAX_CUSTOM_COL_RATIO = 8;
var FLOW_CANVAS_PAD_LEFT = 14;
var FLOW_COL_MIN_WIDTH = 180;
var FLOW_COL_MAX_WIDTH = 560;
var GRID_GAP = 10;
var GRID_CANVAS_PAD_X = 28;
var GRID_CANVAS_PAD_Y = 24;
var GRID_MIN_COLS = 1;
var GRID_MAX_COLS = 6;
var GRID_CARD_MIN_WIDTH = 160;
var GRID_CARD_MIN_HEIGHT = 150;
var GRID_ROW_UNITS_TOTAL = 12;
var GRID_ROW_SNAP_UNITS = [3, 4, 6, 8, 9, 12];
var QL_SPLIT_MIN_RATIO = 0.18;
var QL_SPLIT_MAX_RATIO = 0.75;
var DELETE_BATCH_CONCURRENCY = 5;
var SLIDE_EXPAND_DURATION_MS = 180;
var SLIDE_COLLAPSE_DURATION_MS = 175;
var SLIDE_FALLBACK_DURATION_MS = 125;
var SLIDE_MAX_ROWS = 60;
var SLIDE_MAX_FLOW_HEIGHT_PX = 1e3;
var SLIDE_MAX_VISUAL_HEIGHT_PX = 480;
var QUICK_EDIT_FOCUS_GUARD_MS = 1200;
var QUICK_EDIT_FOCUS_GUARD_MAX_RECLAIMS = 6;
function getWorkspaceLeafId(leaf) {
  const id = leaf?.id;
  return typeof id === "string" && id.length > 0 ? id : null;
}
function normalizeFolderRef(folder) {
  if (!folder || folder.isRoot() || folder.path === "/") return "";
  return folder.path;
}
function isPrimaryMod(e) {
  return import_obsidian7.Platform.isMacOS ? e.metaKey && !e.ctrlKey : e.ctrlKey && !e.metaKey;
}
function hasForeignMod(e) {
  return import_obsidian7.Platform.isMacOS ? e.ctrlKey : e.metaKey;
}
function normalizeFolderStr(path) {
  if (!path || path === "/") return "";
  return path.replace(/^\/+|\/+$/g, "");
}
function getParentFolderPath(path) {
  const clean = normalizeFolderStr(path);
  const slashIdx = clean.lastIndexOf("/");
  return slashIdx >= 0 ? clean.slice(0, slashIdx) : "";
}
function extractFilePathFromKey(key) {
  if (!key) return null;
  if (key.startsWith("file:")) return key.slice(5);
  if (key.startsWith("recent:")) return key.slice(7);
  return null;
}
var FolderBoardView = class _FolderBoardView extends import_obsidian7.ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    // [ID 6.5.15] 옵시디언 기본 뒤로가기(History) 활성화
    // -> navigation = true로 설정해야 노트 진입 후 뒤로가기(Cmd+Opt+Left / 마우스 뒤로가기)로 폴더 보드로 즉시 복귀할 수 있음.
    this.navigation = true;
    this.currentFolderPath = "";
    this.searchQuery = "";
    this.focusedCardIndex = 0;
    this.focusedItemKey = null;
    // [ID 6.5.10] 예비 포커싱(커서)과 다중 선택 분리
    // -> 단일 이동 시엔 밝은 테두리만 움직이고 selectedPaths는 비워 테마의 강렬한 선택 색상(갈색 등)을 방지함.
    this.selectedPaths = /* @__PURE__ */ new Set();
    this.selectionAnchorIndex = null;
    this.undoStack = [];
    this.quickLookOpen = false;
    this.quickLookPath = null;
    // [ID 6.5.43 / 6.5.95] Space 네이티브 우측 분할 편집기(WorkspaceLeaf 1개 재사용) + 재시작 시 기존 편집창 자동 재연결
    // -> 진짜 옵시디언 MarkdownView 1개만 재사용해 토글 플러그인·라이브 프리뷰를 100% 지원하고, leaf id로 재시작 후에도 기존 분할창을 그대로 이어받음.
    this.quickEditLeaf = null;
    this.pendingQuickEditLeafId = null;
    this.splitSaveTimer = null;
    this.splitApplyLockUntil = 0;
    this.renderedCards = [];
    // [ID 6.5.11] Option(Alt)+방향키 들고 이동 & Cmd+C/X/V 복사·잘라내기·붙여넣기 클립보드 상태
    // -> cut은 이동(원본 반투명 표시), copy는 재귀 복제(여러 폴더에 반복 붙여넣기 가능)로 동작함.
    this.carryPaths = [];
    this.carryCardIndex = 0;
    this.carryTargetFolderPath = null;
    this.carryAnchorY = null;
    this.carryAnchorX = null;
    this.clipboardMode = null;
    this.clipboardPaths = [];
    this.activeDragPaths = [];
    this.draggingCardPath = null;
    this.reorderTargetEl = null;
    this.reorderPosition = "before";
    // [ID 6.5.96] 같은 폴더 내 핀 고정 항목끼리 드래그 순서 변경 하이라이트 상태
    this.pinReorderTargetEl = null;
    this.pinReorderPosition = "before";
    this.currentDropEl = null;
    this.isSubModalOpen = false;
    this.isInlineRenaming = false;
    this.renderedSortIcon = null;
    // [ID 6.5.41] 여러줄 모드 가상 슬라이딩 윈도우 스크롤 오프셋 & 휠 누적기
    // -> overflow: visible을 유지(하단 빈공간 0)하면서도 15개 초과 대용량 폴더 내부를 휠·방향키로 실시간 스크롤함.
    this.flowScrollOffsets = /* @__PURE__ */ new Map();
    this.flowWheelAccum = /* @__PURE__ */ new Map();
    // [ID 6.5.36] viewScope와 window capture 간 중복 실행 방지용 이벤트 추적기
    // -> e.defaultPrevented 대신 WeakSet을 사용해 옵시디언 기본 핫키(Cmd+D 등)가 preventDefault()를 걸어도 보드 동작이 정상 실행되게 함.
    this.handledKeyEvents = /* @__PURE__ */ new WeakSet();
    this.layoutBtns = [];
    this.vaultRefs = [];
    this.resizeObserver = null;
    this.flowResizerRaf = null;
    this.flowWheelRaf = null;
    this.flowWheelPendingCards = /* @__PURE__ */ new Set();
    this.flowVertFadeTimer = null;
    this.flowVertActiveCardIdx = null;
    this.flowVertLastColX = null;
    this.hScrollFadeTimer = null;
    // [ID 6.5.93] 네이티브 CSS Scroll Snap 보조: 마우스 세로 휠/Shift+휠 1열 단위 스텝 상태 + 창 폭 변경 정렬 타이머
    this.wheelColAccum = 0;
    this.wheelColResetTimer = null;
    this.wheelColCooldownUntil = 0;
    this.wheelTargetScroll = null;
    this.wheelTargetValidUntil = 0;
    this.resizeSnapTimer = null;
    this.resizeBadgeEl = null;
    this.highlightPaletteEl = null;
    this.highlightPaletteCleanup = null;
    // [ID 6.5.84] 전역 핫키(예: Ctrl+Shift+Enter)로 보드에 방금 복귀했을 때 동일 keydown 이벤트의 보드 관통 실행 차단
    this.suppressKeydownUntil = 0;
    this.lastCanvasHeight = 0;
    this.lastCanvasWidth = 0;
    this.cachedFlowRowH = 27;
    this.cachedFlowHeaderH = 28;
    // [ID 6.5.32] 뷰 전용 Obsidian Scope -> 옵시디언 글로벌 Cmd+F/A/D 단축키보다 우선해 보드 활성 시 안전하게 가로챔
    this.viewScope = null;
    this.scopeActive = false;
    this.quickEditFocusGuardUntil = 0;
    this.quickEditFocusGuardReclaims = 0;
    this.refreshTimer = null;
    this.suppressVaultRefresh = false;
    this.isBatchDeleting = false;
    this.activeSlideCleanups = /* @__PURE__ */ new Map();
    this.lateIconSyncTimer = null;
    this.recentFilesDirty = false;
    // [ID 6.5.102] 드래그 앤 드롭 확장: 하위 폴더 영역 블록 강조 · 접힌 폴더 자동 펼침(Spring-load) · 카드/보드 가장자리 자동 스크롤
    this.currentDropSubfolderKey = null;
    this.highlightedSubfolderRows = [];
    this.dragSpringTimer = null;
    this.dragSpringTargetKey = null;
    this.dragScrollRaf = null;
    this.dragScrollLastTs = 0;
    this.dragPointerX = 0;
    this.dragPointerY = 0;
    this.dragCardHoverEl = null;
    this.dragEdgeEnteredAt = 0;
    this.dragFlowStepAccum = 0;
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
  getViewType() {
    return VIEW_TYPE_FOLDER_BOARD;
  }
  getDisplayText() {
    if (!this.currentFolderPath) return "Folder board";
    const parts = this.currentFolderPath.split("/").filter(Boolean);
    return parts[parts.length - 1] || "Folder board";
  }
  getIcon() {
    return "layout-grid";
  }
  getState() {
    const activeQuickId = this.quickLookOpen && this.isQuickEditLeafAlive() ? getWorkspaceLeafId(this.quickEditLeaf) : this.pendingQuickEditLeafId;
    return {
      folderPath: this.currentFolderPath,
      focusedCardIndex: this.focusedCardIndex,
      focusedItemKey: this.focusedItemKey,
      ...activeQuickId ? { quickEditLeafId: activeQuickId } : {}
    };
  }
  async setState(state, result) {
    if (typeof state?.folderPath === "string") {
      this.currentFolderPath = normalizeFolderStr(state.folderPath);
    }
    if (typeof state?.focusedCardIndex === "number") {
      this.focusedCardIndex = state.focusedCardIndex;
    }
    if (state?.focusedItemKey !== void 0) {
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
  setFolderPath(folderPath) {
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
  refresh() {
    if (this.shellEl) this.renderAll();
  }
  getQuickEditLeaf() {
    return this.isQuickEditLeafAlive() ? this.quickEditLeaf : null;
  }
  isLeafPinned() {
    const pinnedProp = this.leaf.pinned;
    return Boolean(pinnedProp ?? this.leaf.getViewState().pinned);
  }
  syncPinButtonState() {
    if (!this.pinBtnEl) return;
    const pinned = this.isLeafPinned();
    this.pinBtnEl.toggleClass("is-active", pinned);
    this.pinBtnEl.setAttr("aria-label", pinned ? i18n.pinTabOnAria() : i18n.pinTabOffAria());
  }
  syncSidebarCollapseButtonState() {
    if (!this.sidebarAutoCollapseBtnEl) return;
    const enabled = this.plugin.settings.autoCollapseLeftSidebar;
    this.sidebarAutoCollapseBtnEl.toggleClass("is-active", enabled);
    this.sidebarAutoCollapseBtnEl.setAttr(
      "aria-label",
      enabled ? i18n.autoCollapseSidebarOnAria() : i18n.autoCollapseSidebarOffAria()
    );
  }
  // [ID 6.5.78] 상단 툴바 시작 페이지 버튼 상태 동기화 및 원클릭 메뉴 (설정 탭과 양방향 동기화)
  resolveCommandLabel(cmdId) {
    if (!cmdId) return "";
    const cmds = this.app.commands;
    return cmds?.commands?.[cmdId]?.name || cmdId;
  }
  syncStartupButtonState() {
    if (!this.startupBtnEl) return;
    const s = this.plugin.settings;
    const active = s.startupPageMode !== "none";
    this.startupBtnEl.toggleClass("is-active", active);
    let aria;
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
  openStartupPageMenu(anchorEl) {
    const s = this.plugin.settings;
    const menu = new import_obsidian7.Menu();
    menu.addItem(
      (item) => item.setTitle(i18n.settingStartupOptNone()).setIcon("x-circle").setChecked(s.startupPageMode === "none").onClick(async () => {
        s.startupPageMode = "none";
        await this.plugin.saveSettings();
        this.plugin.syncOpenBoardStartupState();
      })
    );
    menu.addItem(
      (item) => item.setTitle(i18n.settingStartupOptBoard()).setIcon("layout-grid").setChecked(s.startupPageMode === "folder-board").onClick(async () => {
        s.startupPageMode = "folder-board";
        await this.plugin.saveSettings();
        this.plugin.syncOpenBoardStartupState();
      })
    );
    menu.addItem(
      (item) => item.setTitle(i18n.startupMenuChooseNote(s.startupNotePath)).setIcon("file-text").setChecked(s.startupPageMode === "note").onClick(() => {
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
    menu.addItem(
      (item) => item.setTitle(i18n.startupMenuChooseCmd(this.resolveCommandLabel(s.startupCommandId))).setIcon("terminal").setChecked(s.startupPageMode === "command").onClick(() => {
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
  syncLocaleLabels() {
    this.backBtnEl?.setAttr("aria-label", i18n.parentFolderAria());
    if (this.searchInputEl) this.searchInputEl.placeholder = i18n.searchPlaceholder();
    this.clearSearchEl?.setAttr("aria-label", i18n.clearSearchAria());
    for (const { value, el } of this.layoutBtns) {
      el.setAttr(
        "aria-label",
        value === "flow" ? i18n.layoutFlowAria() : value === "vertical" ? i18n.layoutVerticalAria() : i18n.layoutHorizontalAria()
      );
    }
    this.folderSortBtnEl?.setAttr("aria-label", i18n.folderSortAria());
    this.batchCardSizeBtnEl?.setAttr("aria-label", i18n.batchCardSizeAria());
    this.qlBtnEl?.setAttr("aria-label", i18n.quickEditAria());
    this.selectionBarEl?.querySelector(".fb-tool-btn")?.setAttr("aria-label", i18n.clearSelectionAria());
    this.renderBreadcrumb();
    this.updateToolbarStates();
    this.renderSelectionBar();
    this.renderCarryPill();
  }
  // [ID 6.5.97] 텍스트 입력창 및 마크다운 편집기(.cm-editor / contenteditable) 키보드 포커스 가드
  // -> 포커스 전환 타이밍이 엇갈리더라도 편집기 내부에서 누른 Ctrl/⌘+C·V·Z·A·B·F 등이 보드로 새지 않도록 100% 양보함.
  isEditorContentFocused() {
    const active = document.activeElement;
    if (!active?.instanceOf(HTMLElement)) return false;
    return active.isContentEditable || Boolean(active.closest('[contenteditable="true"], .cm-editor'));
  }
  isInputFocused() {
    const active = document.activeElement;
    if (!active?.instanceOf(HTMLElement)) return false;
    return active.isContentEditable || Boolean(active.closest('input, textarea, select, [contenteditable="true"], .cm-editor'));
  }
  hasSelectedText() {
    const sel = window.getSelection();
    return Boolean(sel && sel.toString().length > 0);
  }
  setupViewScope() {
    const scope = new import_obsidian7.Scope(this.app.scope);
    const registerMod = (keys, handler) => {
      for (const key of keys) {
        scope.register(["Mod"], key, (evt) => {
          if (hasForeignMod(evt) || !this.isViewActive(evt)) return true;
          return handler(evt);
        });
      }
    };
    registerMod(["f", "\u3139"], (evt) => {
      if (this.isEditorContentFocused()) return true;
      this.handledKeyEvents.add(evt);
      evt.preventDefault();
      evt.stopImmediatePropagation();
      this.focusSearchBox();
      return false;
    });
    registerMod(["a", "\u3141"], (evt) => {
      if (this.isInputFocused()) return true;
      this.handledKeyEvents.add(evt);
      evt.preventDefault();
      evt.stopImmediatePropagation();
      this.selectAllInFocusedCard();
      return false;
    });
    registerMod(["c", "\u314A"], (evt) => {
      if (this.isInputFocused() || this.hasSelectedText()) return true;
      if (this.copySelectedOrFocused()) {
        this.handledKeyEvents.add(evt);
        evt.preventDefault();
        evt.stopImmediatePropagation();
        return false;
      }
      return true;
    });
    registerMod(["x", "\u314C"], (evt) => {
      if (this.isInputFocused() || this.hasSelectedText()) return true;
      if (this.cutSelectedOrFocused()) {
        this.handledKeyEvents.add(evt);
        evt.preventDefault();
        evt.stopImmediatePropagation();
        return false;
      }
      return true;
    });
    registerMod(["v", "\u314D"], (evt) => {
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
    registerMod(["z", "\u314B"], (evt) => {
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
    registerMod(["b", "\u3160"], (evt) => {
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
    for (const key of ["h", "\u3157"]) {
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
    for (const dirKey of ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]) {
      scope.register(["Mod"], dirKey, (evt) => {
        if (hasForeignMod(evt) || !this.isViewActive(evt) || this.isInputFocused() || this.highlightPaletteEl || this.handledKeyEvents.has(evt)) {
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
    for (const dirKey of ["ArrowUp", "ArrowDown"]) {
      scope.register(["Mod", "Shift"], dirKey, (evt) => {
        if (hasForeignMod(evt) || !this.isViewActive(evt) || this.isInputFocused() || this.highlightPaletteEl || this.handledKeyEvents.has(evt)) {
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
    const carryDirMap = {
      ArrowLeft: "left",
      ArrowRight: "right",
      ArrowUp: "up",
      ArrowDown: "down"
    };
    for (const dirKey of ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"]) {
      scope.register(["Alt"], dirKey, (evt) => {
        if (hasForeignMod(evt) || !this.isViewActive(evt) || isPrimaryMod(evt) || evt.shiftKey || this.isInputFocused() || this.highlightPaletteEl || this.handledKeyEvents.has(evt)) {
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
      if (hasForeignMod(evt) || !this.isViewActive(evt) || this.isInputFocused() || this.highlightPaletteEl || this.handledKeyEvents.has(evt)) {
        return true;
      }
      this.handledKeyEvents.add(evt);
      evt.preventDefault();
      evt.stopImmediatePropagation();
      this.renameFocusedItem();
      return false;
    });
    const handleDeleteScope = (evt) => {
      if (hasForeignMod(evt) || !this.isViewActive(evt) || this.isInputFocused() || this.highlightPaletteEl || this.handledKeyEvents.has(evt)) {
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
      if (hasForeignMod(evt) || !this.isViewActive(evt) || this.isInputFocused() || this.highlightPaletteEl || this.handledKeyEvents.has(evt)) {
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
  isModalOrOverlayOpen() {
    return Boolean(
      document.querySelector(".modal-container, .modal, .prompt, .menu, .suggestion-container")
    );
  }
  syncScopeState() {
    const shouldBeActive = !this.isSubModalOpen && !this.isInlineRenaming && !this.isModalOrOverlayOpen() && this.app.workspace.getActiveViewOfType(_FolderBoardView) === this;
    if (shouldBeActive && !this.scopeActive && this.viewScope) {
      this.app.keymap.pushScope(this.viewScope);
      this.scopeActive = true;
    } else if (!shouldBeActive && this.scopeActive && this.viewScope) {
      this.app.keymap.popScope(this.viewScope);
      this.scopeActive = false;
    }
  }
  openShortcutHelpModal() {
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
  focusSearchBox() {
    this.searchInputEl?.focus();
    this.searchInputEl?.select();
  }
  async onOpen() {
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
    this.app.workspace.onLayoutReady(() => {
      this.syncScopeState();
      this.tryReattachSavedQuickEditLeaf();
    });
    window.requestAnimationFrame(() => {
      this.tryReattachSavedQuickEditLeaf();
      this.shellEl?.focus();
      this.syncScopeState();
    });
    this.lateIconSyncTimer = window.setTimeout(() => {
      this.lateIconSyncTimer = null;
      this.refreshNativeDecorationsInPlace();
    }, 800);
  }
  async onClose() {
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
  buildShell() {
    this.shellEl = this.contentEl.createDiv({
      cls: "fb-shell",
      attr: { tabindex: "-1" }
    });
    this.shellEl.addEventListener("mousedown", () => this.syncScopeState());
    this.shellEl.addEventListener("focusin", () => this.syncScopeState());
    const header = this.shellEl.createDiv({ cls: "fb-header" });
    const navLeft = header.createDiv({ cls: "fb-nav-left" });
    this.backBtnEl = navLeft.createEl("button", {
      cls: "clickable-icon fb-tool-btn",
      attr: { "aria-label": i18n.parentFolderAria() }
    });
    (0, import_obsidian7.setIcon)(this.backBtnEl, "arrow-left");
    this.backBtnEl.addEventListener("click", () => this.goUp());
    this.breadcrumbEl = navLeft.createDiv({ cls: "fb-breadcrumb" });
    const controls = header.createDiv({ cls: "fb-controls" });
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
    const colGroup = controls.createDiv({ cls: "fb-segmented" });
    const layoutOptions = [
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
      if (opt.icon) (0, import_obsidian7.setIcon)(btn, opt.icon);
      btn.addEventListener("click", () => {
        this.plugin.settings.gridCols = opt.value;
        void this.plugin.saveSettings().then(() => {
          this.renderGridAndHeader();
        });
      });
      return { value: opt.value, el: btn };
    });
    this.sortBtnEl = controls.createEl("button", { cls: "clickable-icon fb-tool-btn" });
    this.sortBtnEl.addEventListener("click", () => {
      this.plugin.settings.sortBy = this.plugin.settings.sortBy === "name" ? "mtime" : "name";
      void this.plugin.saveSettings().then(() => {
        this.renderGridAndHeader();
      });
    });
    this.folderSortBtnEl = controls.createEl("button", {
      cls: "clickable-icon fb-tool-btn",
      attr: { "aria-label": i18n.folderSortAria() }
    });
    (0, import_obsidian7.setIcon)(
      this.folderSortBtnEl,
      this.pickAvailableIcon(["arrow-down-az", "arrow-down-a-z", "arrow-up-narrow-wide", "sort-asc", "list-ordered"])
    );
    this.folderSortBtnEl.addEventListener("click", () => {
      this.openFolderSortMenu(this.folderSortBtnEl);
    });
    this.batchCardSizeBtnEl = controls.createEl("button", {
      cls: "clickable-icon fb-tool-btn",
      attr: { "aria-label": i18n.batchCardSizeAria() }
    });
    (0, import_obsidian7.setIcon)(
      this.batchCardSizeBtnEl,
      this.pickAvailableIcon(["scaling", "chevrons-up-down", "move-vertical", "sliders-horizontal"])
    );
    this.batchCardSizeBtnEl.addEventListener("click", () => {
      this.openBatchCardSizeMenu(this.batchCardSizeBtnEl);
    });
    this.flowGuidesBtnEl = controls.createEl("button", {
      cls: "clickable-icon fb-tool-btn",
      attr: { "aria-label": i18n.flowSubfolderGuidesOffAria() }
    });
    (0, import_obsidian7.setIcon)(
      this.flowGuidesBtnEl,
      this.pickAvailableIcon(["indent-increase", "list-indent-increase", "git-branch", "align-left"], "list-tree")
    );
    this.flowGuidesBtnEl.addEventListener("click", () => {
      void this.plugin.setShowFlowSubfolderGuides(!this.plugin.settings.showFlowSubfolderGuides);
    });
    this.flowCardBordersBtnEl = controls.createEl("button", {
      cls: "clickable-icon fb-tool-btn",
      attr: { "aria-label": i18n.flowCardBordersOnAria() }
    });
    (0, import_obsidian7.setIcon)(
      this.flowCardBordersBtnEl,
      this.pickAvailableIcon(["square", "frame", "app-window", "layout-template"], "layout-grid")
    );
    this.flowCardBordersBtnEl.addEventListener("click", () => {
      void this.plugin.setShowFlowCardBorders(!this.plugin.settings.showFlowCardBorders);
    });
    this.flowSplitModeBtnEl = controls.createEl("button", {
      cls: "clickable-icon fb-tool-btn",
      attr: { "aria-label": i18n.flowSplitModeOnAria(this.plugin.settings.flowCols) }
    });
    (0, import_obsidian7.setIcon)(
      this.flowSplitModeBtnEl,
      this.pickAvailableIcon(["columns-3", "columns-4", "align-horizontal-distribute-center", "move-horizontal"], "sliders-horizontal")
    );
    this.flowSplitModeBtnEl.addEventListener("click", () => {
      void this.plugin.setFlowSplitMode(!this.plugin.settings.flowSplitMode);
    });
    controls.createDiv({ cls: "fb-divider" });
    this.newNoteBtnEl = controls.createEl("button", { cls: "clickable-icon fb-tool-btn" });
    (0, import_obsidian7.setIcon)(this.newNoteBtnEl, "file-plus");
    this.newNoteBtnEl.addEventListener("click", () => this.promptCreateNote());
    this.newFolderBtnEl = controls.createEl("button", { cls: "clickable-icon fb-tool-btn" });
    (0, import_obsidian7.setIcon)(this.newFolderBtnEl, "folder-plus");
    this.newFolderBtnEl.addEventListener("click", () => this.promptCreateFolder());
    controls.createDiv({ cls: "fb-divider" });
    this.sidebarAutoCollapseBtnEl = controls.createEl("button", {
      cls: "clickable-icon fb-tool-btn",
      attr: { "aria-label": i18n.autoCollapseSidebarAria() }
    });
    (0, import_obsidian7.setIcon)(this.sidebarAutoCollapseBtnEl, "panel-left-close");
    this.sidebarAutoCollapseBtnEl.addEventListener("click", () => {
      void this.plugin.setAutoCollapseLeftSidebar(!this.plugin.settings.autoCollapseLeftSidebar);
    });
    this.pinBtnEl = controls.createEl("button", {
      cls: "clickable-icon fb-tool-btn",
      attr: { "aria-label": i18n.pinTabAria() }
    });
    (0, import_obsidian7.setIcon)(this.pinBtnEl, "pin");
    this.pinBtnEl.addEventListener("click", () => {
      const nextPinned = !this.isLeafPinned();
      this.leaf.setPinned(nextPinned);
      this.plugin.settings.autoPinTab = nextPinned;
      void this.plugin.saveSettings();
      this.syncPinButtonState();
    });
    this.startupBtnEl = controls.createEl("button", {
      cls: "clickable-icon fb-tool-btn",
      attr: { "aria-label": i18n.startupBtnAriaOff() }
    });
    (0, import_obsidian7.setIcon)(this.startupBtnEl, this.pickAvailableIcon(["home", "house"], "compass"));
    this.startupBtnEl.addEventListener("click", () => {
      this.openStartupPageMenu(this.startupBtnEl);
    });
    this.qlBtnEl = controls.createEl("button", {
      cls: "clickable-icon fb-tool-btn",
      attr: { "aria-label": i18n.quickEditAria() }
    });
    (0, import_obsidian7.setIcon)(this.qlBtnEl, "panel-right");
    this.qlBtnEl.addEventListener("click", () => {
      this.quickLookOpen = !this.quickLookOpen;
      void this.updateQuickLook();
      this.updateToolbarStates();
    });
    const body = this.shellEl.createDiv({ cls: "fb-body" });
    this.canvasEl = body.createDiv({ cls: "fb-canvas" });
    this.gridEl = this.canvasEl.createDiv({ cls: "fb-grid" });
    this.colResizersEl = this.canvasEl.createDiv({ cls: "fb-col-resizers" });
    this.flowVertIndicatorEl = this.canvasEl.createDiv({ cls: "fb-flow-vscroll-indicator" });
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
        if (this.plugin.settings.flowSplitMode) {
          this.applyGridLayoutClasses(this.renderedCards.length);
          this.syncFlowSplitModeState(false);
        }
        const nextH = this.canvasEl.clientHeight;
        if (Math.abs(nextH - this.lastCanvasHeight) >= 12 && this.plugin.hasAnyDynamicFlowWindow()) {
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
    this.canvasEl.addEventListener(
      "wheel",
      (e) => {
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
        const target = e.target;
        if (mode === "horizontal") {
          const cardBody = target?.closest(".fb-card-body");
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
    this.selectionBarEl = this.shellEl.createDiv({ cls: "fb-selection-bar is-hidden" });
    this.selectionCountEl = this.selectionBarEl.createSpan({ cls: "fb-selection-count" });
    const selClearBtn = this.selectionBarEl.createEl("button", {
      cls: "clickable-icon fb-tool-btn",
      attr: { "aria-label": i18n.clearSelectionAria() }
    });
    (0, import_obsidian7.setIcon)(selClearBtn, "x");
    selClearBtn.addEventListener("click", () => {
      this.selectedPaths.clear();
      this.selectionAnchorIndex = null;
      this.syncFocusAndSelectionDOM();
      this.renderSelectionBar();
    });
    this.carryPillEl = this.shellEl.createDiv({ cls: "fb-carry-pill is-hidden" });
  }
  bindVaultEvents() {
    const scheduleRefresh = () => {
      if (this.suppressVaultRefresh) return;
      if (this.refreshTimer !== null) window.clearTimeout(this.refreshTimer);
      this.refreshTimer = window.setTimeout(() => {
        this.refreshTimer = null;
        this.renderAll();
      }, 60);
    };
    this.vaultRefs.push(this.app.vault.on("create", scheduleRefresh));
    this.vaultRefs.push(this.app.vault.on("delete", scheduleRefresh));
    this.vaultRefs.push(
      this.app.vault.on("modify", (file) => {
        if (!(file instanceof import_obsidian7.TFile)) return;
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
  unbindVaultEvents() {
    this.vaultRefs.forEach((ref) => {
      this.app.vault.offref(ref);
      this.app.workspace.offref(ref);
    });
    this.vaultRefs = [];
  }
  bindInteractionEvents() {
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
  getCardSortKey(folderPath) {
    return folderPath || ROOT_CARD_ORDER_KEY;
  }
  getSortedChildren(folder, inheritedSort) {
    const folders = [];
    const files = [];
    for (const child of folder.children) {
      if (child instanceof import_obsidian7.TFolder) folders.push(child);
      else if (child instanceof import_obsidian7.TFile) files.push(child);
    }
    folders.sort((a, b) => a.name.localeCompare(b.name, void 0, { numeric: true }));
    const customOrder = this.plugin.getFolderOrder(this.plugin.settings.gridCols, normalizeFolderRef(folder));
    if (customOrder.length > 0) {
      const rank = new Map(customOrder.map((p, idx) => [p, idx]));
      folders.sort((a, b) => {
        const ra = rank.get(normalizeFolderRef(a)) ?? Number.MAX_SAFE_INTEGER;
        const rb = rank.get(normalizeFolderRef(b)) ?? Number.MAX_SAFE_INTEGER;
        if (ra !== rb) return ra - rb;
        return a.name.localeCompare(b.name, void 0, { numeric: true });
      });
    }
    const folderSortKey = this.getCardSortKey(normalizeFolderRef(folder));
    const effectiveSort = this.plugin.getFolderSortMode(folderSortKey) ?? inheritedSort ?? this.plugin.settings.sortBy;
    if (effectiveSort === "mtime") {
      files.sort((a, b) => b.stat.mtime - a.stat.mtime);
    } else {
      files.sort((a, b) => a.basename.localeCompare(b.basename, void 0, { numeric: true }));
    }
    return { folders, files };
  }
  countFilesRecursive(folder) {
    let count = 0;
    for (const child of folder.children) {
      if (child instanceof import_obsidian7.TFile) count++;
      else if (child instanceof import_obsidian7.TFolder) count += this.countFilesRecursive(child);
    }
    return count;
  }
  // [ID 6.5.96 / 6.5.110] 폴더 내 핀 고정 최상단 배치 + 폴더별 개별 파일 정렬 오버라이드 하위 상속
  collectCardTreeItems(folder, depth, out, includeSubfolders, inheritedSort) {
    const q = this.searchQuery.trim().toLowerCase();
    const folderSortKey = this.getCardSortKey(normalizeFolderRef(folder));
    const cardSort = this.plugin.getFolderSortMode(folderSortKey) ?? inheritedSort ?? this.plugin.settings.sortBy;
    const { folders, files } = this.getSortedChildren(folder, cardSort);
    const emitFolder = (sub) => {
      const subPath = normalizeFolderRef(sub);
      const expanded = q ? true : this.plugin.isFolderExpanded(subPath);
      const childOut = [];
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
    const emitFile = (file) => {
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
    const pinnedEntries = [];
    const unpinnedFolders = [];
    const unpinnedFiles = [];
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
  collectRecentFileItems(queryLower) {
    const limit = Math.max(1, Math.min(50, this.plugin.settings.recentFilesCount || 15));
    const files = this.app.vault.getFiles();
    const top = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const mtime = file.stat.mtime;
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
  buildBoardCards() {
    this.currentFolderPath = normalizeFolderStr(this.currentFolderPath);
    let currentFolder = getFolderByPath(this.app, this.currentFolderPath);
    if (!currentFolder) {
      this.currentFolderPath = "";
      currentFolder = this.app.vault.getRoot();
    }
    const q = this.searchQuery.trim().toLowerCase();
    const cards = [];
    const { folders: childFolders, files: directFiles } = this.getSortedChildren(currentFolder);
    const isFlowMode = this.plugin.settings.gridCols === "flow";
    const directItems = [];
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
    if (currentFolder.isRoot() && this.plugin.settings.showRecentFilesCard) {
      const isRecentCollapsed = isFlowMode && !q && this.plugin.isFlowSectionCollapsed(RECENT_CARD_ORDER_KEY);
      const recentItems = isRecentCollapsed ? [] : this.collectRecentFileItems(q);
      const recentTotal = isRecentCollapsed ? Math.min(this.app.vault.getFiles().length, Math.max(1, Math.min(50, this.plugin.settings.recentFilesCount || 15))) : recentItems.length;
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
    for (const sub of childFolders) {
      const subPath = normalizeFolderRef(sub);
      const isCollapsedSection = isFlowMode && !q && this.plugin.isFlowSectionCollapsed(subPath);
      const items = [];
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
  getCardOrderKey(card) {
    if (card.isRootCard) return ROOT_CARD_ORDER_KEY;
    if (card.isRecentCard) return RECENT_CARD_ORDER_KEY;
    return card.folderPath;
  }
  getFocusedTargetFolderPath() {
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
  getFocusedFolderDisplayName() {
    const targetPath = this.getFocusedTargetFolderPath();
    return targetPath || this.app.vault.getName();
  }
  findFocusedCardAndIndex() {
    const card = this.renderedCards[this.focusedCardIndex] || null;
    if (!card || !this.focusedItemKey) return { card, itemIndex: -1, item: null };
    const idx = card.items.findIndex((it) => it.key === this.focusedItemKey);
    return { card, itemIndex: idx, item: idx >= 0 ? card.items[idx] : null };
  }
  getFocusedFile() {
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
  renderAll() {
    this.renderGridAndHeader();
    this.renderSelectionBar();
    this.renderCarryPill();
    if (this.quickLookOpen) void this.updateQuickLook(void 0, this.isViewActive());
  }
  renderGridAndHeader() {
    this.cancelAllCardSlides();
    const cards = this.buildBoardCards();
    this.renderBreadcrumb();
    this.renderGrid(cards);
    this.syncFocusAndSelectionDOM();
    this.updateToolbarStates();
    this.leaf.updateHeader?.();
  }
  // [ID 6.5.13 / 6.5.105] DOM 무파괴 포커스/선택 인플레이스 갱신 (O(1) 타겟 쿼리 최적화)
  // -> 전체 카드·행 수백~수천 개를 매 클릭/방향키마다 전수 순회하지 않고, 기존 활성 요소만 해제한 뒤
  // -> 새 포커스·선택·잘라내기·캐리 대상 요소만 직접 갱신해 저사양 Windows 클릭·키보드 지연을 제거함.
  escapeAttrSelector(value) {
    return typeof CSS !== "undefined" && typeof CSS.escape === "function" ? CSS.escape(value) : value.replace(/["\\]/g, "\\$&");
  }
  syncFocusAndSelectionDOM() {
    const isCarrying = this.carryPaths.length > 0;
    const cutSet = new Set(this.clipboardMode === "cut" ? this.clipboardPaths : []);
    this.gridEl.querySelectorAll(
      ".is-focused-card, .is-header-focused, .is-focused, .is-selected, .is-cut, .is-carry-target"
    ).forEach((el) => {
      el.removeClass("is-focused-card");
      el.removeClass("is-header-focused");
      el.removeClass("is-focused");
      el.removeClass("is-selected");
      el.removeClass("is-cut");
      el.removeClass("is-carry-target");
    });
    if (!isCarrying) {
      const focusCardEl = this.gridEl.querySelector(
        `.fb-card[data-card-index="${this.focusedCardIndex}"]`
      );
      if (focusCardEl) {
        focusCardEl.addClass("is-focused-card");
        if (this.focusedItemKey === CARD_HEADER_KEY) {
          focusCardEl.querySelector(".fb-card-header")?.addClass("is-header-focused");
        } else if (this.focusedItemKey) {
          focusCardEl.querySelector(`.fb-row[data-item-key="${this.escapeAttrSelector(this.focusedItemKey)}"]`)?.addClass("is-focused");
        }
      }
    } else if (this.carryTargetFolderPath !== null) {
      const carryCardEl = this.gridEl.querySelector(
        `.fb-card[data-card-index="${this.carryCardIndex}"]`
      );
      if (carryCardEl) {
        if (carryCardEl.dataset.dropFolder === this.carryTargetFolderPath) {
          carryCardEl.addClass("is-carry-target");
        }
        carryCardEl.querySelector(
          `.fb-row[data-drop-folder="${this.escapeAttrSelector(this.carryTargetFolderPath)}"]`
        )?.addClass("is-carry-target");
      }
    }
    if (this.selectedPaths.size > 0) {
      if (this.selectedPaths.size <= 24) {
        for (const p of this.selectedPaths) {
          if (!p) continue;
          this.gridEl.querySelectorAll(`.fb-row[data-drag-path="${this.escapeAttrSelector(p)}"]`).forEach((rowEl) => rowEl.addClass("is-selected"));
        }
      } else {
        this.gridEl.querySelectorAll(".fb-row").forEach((rowEl) => {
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
          this.gridEl.querySelectorAll(`.fb-card[data-drop-folder="${esc}"], .fb-row[data-drag-path="${esc}"]`).forEach((el) => el.addClass("is-cut"));
        }
      } else {
        this.gridEl.querySelectorAll(".fb-card").forEach((cardEl) => {
          const dropFolder = cardEl.dataset.dropFolder;
          if (dropFolder && cutSet.has(dropFolder)) cardEl.addClass("is-cut");
        });
        this.gridEl.querySelectorAll(".fb-row").forEach((rowEl) => {
          const itemPath = rowEl.dataset.dragPath || "";
          if (itemPath && cutSet.has(itemPath)) rowEl.addClass("is-cut");
        });
      }
    }
    this.updateActionTooltipsOnly();
  }
  updateActionTooltipsOnly() {
    const targetLabel = this.getFocusedFolderDisplayName();
    this.newNoteBtnEl.setAttr("aria-label", i18n.newNoteAria(targetLabel));
    this.newFolderBtnEl.setAttr("aria-label", i18n.newFolderAria(targetLabel));
  }
  updateToolbarStates() {
    const s = this.plugin.settings;
    this.backBtnEl.disabled = !this.currentFolderPath;
    this.layoutBtns.forEach(({ value, el }) => {
      el.toggleClass("is-active", s.gridCols === value);
    });
    const nextSortIcon = s.sortBy === "name" ? "arrow-up-down" : "clock";
    if (this.renderedSortIcon !== nextSortIcon) {
      this.renderedSortIcon = nextSortIcon;
      this.sortBtnEl.empty();
      (0, import_obsidian7.setIcon)(this.sortBtnEl, nextSortIcon);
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
  syncFlowSubfolderGuidesState() {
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
  syncFlowCardBordersState() {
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
  syncFlowSplitModeState(relayout = false) {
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
  renderBreadcrumb() {
    this.breadcrumbEl.empty();
    const segments = [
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
        (0, import_obsidian7.setIcon)(sep, "chevron-right");
      }
      const isLast = idx === segments.length - 1;
      const isVaultRoot = idx === 0;
      if (isVaultRoot && isLast) {
        const btn2 = this.breadcrumbEl.createEl("button", {
          cls: "clickable-icon fb-crumb-btn is-current is-vault-root",
          attr: {
            "data-drop-folder": seg.path,
            "aria-label": i18n.vaultSwitcherAria()
          }
        });
        btn2.createSpan({ text: seg.name });
        const caret = btn2.createSpan({ cls: "fb-vault-caret" });
        (0, import_obsidian7.setIcon)(caret, "chevron-down");
        btn2.addEventListener("click", () => this.openVaultSwitcher());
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
        (0, import_obsidian7.setIcon)(caretBtn, "chevron-down");
        caretBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.openVaultSwitcher();
        });
      }
    });
  }
  // [ID 6.5.72] 네이티브 볼트 전환기 및 북마크 파일 열기 브리지 (공용 실행기는 FolderBoardPlugin으로 통합)
  openVaultSwitcher() {
    this.plugin.openVaultSwitcher();
  }
  openBookmarkedFile(file) {
    return this.openFile(file, false);
  }
  clampFlowColWidth(width) {
    return Math.max(FLOW_COL_MIN_WIDTH, Math.min(Math.round(width), FLOW_COL_MAX_WIDTH));
  }
  // [ID 6.5.108] Flow N분할 최대 분할 수(초광폭 6분할 초과 허용, 최소 폭 160px 하한 엄수) 및 유효 열 폭 계산
  // -> Math.floor로 소수점 픽셀 누적을 잘라내 CSS Multi-Column 우측 끝 열 밀림을 방지함.
  getFlowSplitMaxCols(availW) {
    return Math.max(
      GRID_MIN_COLS,
      Math.floor((availW + FLOW_COL_GAP) / (GRID_CARD_MIN_WIDTH + FLOW_COL_GAP))
    );
  }
  getEffectiveFlowCols(availW) {
    const pref = Math.max(GRID_MIN_COLS, Math.round(this.plugin.settings.flowCols || 4));
    return Math.max(GRID_MIN_COLS, Math.min(pref, this.getFlowSplitMaxCols(availW)));
  }
  getEffectiveFlowColWidth(availW) {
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
  getCardGridColsSetting() {
    const raw = this.plugin.settings.gridCols === "horizontal" ? this.plugin.settings.horizontalCols : this.plugin.settings.verticalCols;
    return Math.max(GRID_MIN_COLS, Math.min(GRID_MAX_COLS, Math.round(raw || 3)));
  }
  setCardGridColsSetting(cols) {
    const clamped = Math.max(GRID_MIN_COLS, Math.min(GRID_MAX_COLS, Math.round(cols)));
    if (this.plugin.settings.gridCols === "horizontal") {
      this.plugin.settings.horizontalCols = clamped;
    } else {
      this.plugin.settings.verticalCols = clamped;
    }
  }
  getCardGridAvailWidth() {
    return Math.max(GRID_CARD_MIN_WIDTH, (this.canvasEl?.clientWidth || 960) - GRID_CANVAS_PAD_X);
  }
  getCardGridAvailHeight() {
    return Math.max(320, (this.canvasEl?.clientHeight || 680) - GRID_CANVAS_PAD_Y);
  }
  getCardGridMaxCols(availW) {
    return Math.min(
      GRID_MAX_COLS,
      Math.max(GRID_MIN_COLS, Math.floor((availW + GRID_GAP) / (GRID_CARD_MIN_WIDTH + GRID_GAP)))
    );
  }
  getEffectiveCardGridCols(availW) {
    const pref = this.getCardGridColsSetting();
    return Math.max(GRID_MIN_COLS, Math.min(pref, this.getCardGridMaxCols(availW)));
  }
  computeUnitRowHeight(availH) {
    return Math.max(12, (availH - (GRID_ROW_UNITS_TOTAL - 1) * GRID_GAP) / GRID_ROW_UNITS_TOTAL);
  }
  getCardHeightForUnits(units, unitRowH) {
    return units * unitRowH + (units - 1) * GRID_GAP;
  }
  getAllowedCardRowUnits(availH) {
    const unitRowH = this.computeUnitRowHeight(availH);
    const allowed = GRID_ROW_SNAP_UNITS.filter(
      (u) => this.getCardHeightForUnits(u, unitRowH) >= GRID_CARD_MIN_HEIGHT
    );
    return allowed.length > 0 ? [...allowed] : [GRID_ROW_UNITS_TOTAL];
  }
  getActiveCardGridMode() {
    return this.plugin.settings.gridCols === "horizontal" ? "horizontal" : "vertical";
  }
  resolveCardRowUnits(cardKey, cardCount) {
    const availH = this.getCardGridAvailHeight();
    const allowed = this.getAllowedCardRowUnits(availH);
    const saved = this.plugin.getCardRowUnits(this.getActiveCardGridMode(), cardKey);
    if (saved !== null) {
      const match2 = allowed.find((u) => u >= saved);
      return match2 ?? allowed[allowed.length - 1];
    }
    const effectiveCols = this.getEffectiveCardGridCols(this.getCardGridAvailWidth());
    const target = cardCount <= effectiveCols ? GRID_ROW_UNITS_TOTAL : 6;
    const match = allowed.find((u) => u >= target);
    return match ?? allowed[allowed.length - 1];
  }
  formatCardRowUnitsLabel(units) {
    return i18n.cardRowUnitsLabel(units);
  }
  showResizeBadge(text, clientX, clientY) {
    if (!this.resizeBadgeEl) {
      this.resizeBadgeEl = document.body.createDiv({ cls: "fb-resize-badge" });
    }
    this.resizeBadgeEl.textContent = text;
    this.resizeBadgeEl.style.left = `${Math.round(clientX + 14)}px`;
    this.resizeBadgeEl.style.top = `${Math.round(clientY - 26)}px`;
  }
  hideResizeBadge() {
    if (this.resizeBadgeEl) {
      this.resizeBadgeEl.remove();
      this.resizeBadgeEl = null;
    }
  }
  // [ID 6.5.88] Vertical(화면 단위 열 우선 순차 배치) · Horizontal(열 우선 순차 배치) 카드 좌표/높이 인플레이스 동기화
  // -> 후순위 작은 카드가 빈틈으로 새치기하는 순서 역전을 막고, 남는 공간이 부족하면 아래를 비운 뒤 다음 열(N열 초과 시 다음 화면 1열)로 진행함.
  syncCardRowSpansInPlace(override) {
    const mode = this.plugin.settings.gridCols;
    if (mode === "flow") return;
    const cardCount = this.renderedCards.length;
    const cardEls = Array.from(this.gridEl.querySelectorAll(".fb-card"));
    if (mode === "horizontal") {
      for (const cardEl of cardEls) {
        const cardKey = cardEl.dataset.orderKey;
        if (!cardKey) continue;
        const units = override && override.cardKey === cardKey ? override.units : this.resolveCardRowUnits(cardKey, cardCount);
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
      const units = override && override.cardKey === cardKey ? override.units : this.resolveCardRowUnits(cardKey, cardCount);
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
  applyGridLayoutClasses(cardCount) {
    const prefLayout = this.plugin.settings.gridCols;
    const isHorizontalCanvas = prefLayout === "horizontal" || prefLayout === "flow";
    this.canvasEl.toggleClass("is-horizontal-scroll", isHorizontalCanvas);
    if (prefLayout === "flow") {
      const colW2 = this.getEffectiveFlowColWidth();
      const metrics = this.computeFlowColumnMetrics(false);
      this.gridEl.style.setProperty("--fb-flow-col-width", `${colW2}px`);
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
  openContextMenu(e, target, allowPin = false) {
    e.preventDefault();
    e.stopPropagation();
    const isTargetInMultiSelection = !(target instanceof import_obsidian7.TFolder && target.isRoot()) && this.selectedPaths.size > 1 && this.selectedPaths.has(target.path);
    const deletePaths = isTargetInMultiSelection ? [...this.selectedPaths] : [target.path];
    openNativeFileMenu(this.app, e, target, {
      leaf: this.leaf,
      onMutated: () => this.renderAll(),
      onRequestRename: (file) => this.promptRename(file),
      onRequestCreateNote: (folderPath) => this.promptCreateNote(folderPath),
      onRequestCreateFolder: (folderPath) => this.promptCreateFolder(folderPath),
      deleteLabel: isTargetInMultiSelection ? i18n.deleteCount(deletePaths.length) : void 0,
      onRequestDelete: () => this.deleteTargetPaths(deletePaths),
      onPopulateCustomItems: (menu) => this.populateStyleContextMenu(menu, target, allowPin)
    });
  }
  // [ID 6.5.81] 파일·폴더 이름 텍스트 전용 형광펜(6색 + 지우기) & 굵게(Bold) 강조 시스템
  // -> 인플레이스 DOM 갱신으로 깜빡임 없이 반영하고, 다중 선택 일괄 적용 · 우클릭 메뉴 · 키보드 팔레트(= / ⌘+Shift+H)를 지원함.
  applyItemTextStyle(el, path) {
    for (const c of HIGHLIGHT_COLORS) {
      el.removeClass(`fb-hl-${c}`);
    }
    const hl = this.plugin.getItemHighlight(path);
    if (hl) {
      el.addClass(`fb-hl-${hl}`);
    }
    el.toggleClass("fb-item-bold", this.plugin.isItemBold(path));
  }
  syncItemStylesInPlace(targetPaths) {
    if (!this.gridEl) return;
    const filterSet = targetPaths ? new Set(targetPaths.map((p) => normalizeFolderStr(p))) : null;
    this.gridEl.querySelectorAll(".fb-card:not(.is-root-card)").forEach((cardEl) => {
      const folderPath = normalizeFolderStr(cardEl.dataset.dropFolder);
      if (!folderPath || filterSet && !filterSet.has(folderPath)) return;
      const titleEl = cardEl.querySelector(".fb-card-header .fb-card-title");
      if (titleEl) this.applyItemTextStyle(titleEl, folderPath);
    });
    this.gridEl.querySelectorAll(".fb-row").forEach((rowEl) => {
      const rawPath = rowEl.dataset.path;
      if (!rawPath) return;
      const cleanPath = normalizeFolderStr(rawPath);
      if (filterSet && !filterSet.has(cleanPath)) return;
      const labelEl = rowEl.querySelector(".fb-name-label");
      if (labelEl) this.applyItemTextStyle(labelEl, cleanPath);
    });
  }
  getStyleTargetPaths() {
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
  getStyleAnchorElement() {
    const focusedRow = this.gridEl?.querySelector(".fb-row.is-focused");
    if (focusedRow) return focusedRow;
    const focusedHeader = this.gridEl?.querySelector(".fb-card-header.is-header-focused");
    if (focusedHeader) return focusedHeader;
    const focusedCard = this.gridEl?.querySelector(
      `.fb-card[data-card-index="${this.focusedCardIndex}"]`
    );
    return focusedCard ?? this.shellEl ?? null;
  }
  pushUndoEntry(entry) {
    this.undoStack.push(entry);
    if (this.undoStack.length > 40) this.undoStack.shift();
  }
  async applyHighlightToTargets(paths, color) {
    const cleaned = [...new Set(paths.map((p) => normalizeFolderStr(p)).filter(Boolean))];
    if (cleaned.length === 0) return;
    const changedItems = cleaned.filter((p) => this.plugin.getItemHighlight(p) !== color).map((p) => ({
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
  async toggleBoldForTargets(explicitPaths) {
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
  triggerHighlightShortcut() {
    const targets = this.getStyleTargetPaths();
    if (this.highlightPaletteEl) {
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
  closeHighlightPalette(restoreFocus = true) {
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
  openHighlightPalette(targets, anchorEl) {
    this.closeHighlightPalette(false);
    const palette = document.body.createDiv({ cls: "fb-hl-palette" });
    const row = palette.createDiv({ cls: "fb-hl-palette-row" });
    const firstColor = this.plugin.getItemHighlight(targets[0]);
    const commonColor = firstColor && targets.every((p) => this.plugin.getItemHighlight(p) === firstColor) ? firstColor : null;
    const options = [...HIGHLIGHT_COLORS, null];
    const buttons = [];
    let cursorIdx = commonColor ? HIGHLIGHT_COLORS.indexOf(commonColor) : HIGHLIGHT_COLORS.indexOf(this.plugin.settings.lastHighlightColor);
    if (cursorIdx < 0) cursorIdx = 0;
    const syncCursor = () => {
      buttons.forEach((btn, idx) => {
        btn.toggleClass("is-cursor", idx === cursorIdx);
      });
    };
    const commitChoice = (choice) => {
      this.closeHighlightPalette(true);
      void this.applyHighlightToTargets(targets, choice);
    };
    options.forEach((opt, idx) => {
      const isClear = opt === null;
      const btn = row.createEl("button", {
        cls: "fb-hl-swatch " + (isClear ? "is-clear" : `is-${opt}`) + (!isClear && commonColor === opt ? " is-current" : ""),
        text: isClear ? "0" : String(idx + 1),
        attr: {
          type: "button",
          "aria-label": isClear ? `${i18n.highlightClear()} (0 / \u232B)` : `${i18n.highlightColorName(opt)} (${idx + 1})`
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
    const anchorRect = anchorEl.getBoundingClientRect();
    const palRect = palette.getBoundingClientRect();
    const margin = 8;
    const left = Math.max(
      margin,
      Math.min(anchorRect.left + 12, window.innerWidth - palRect.width - margin)
    );
    const spaceBelow = window.innerHeight - anchorRect.bottom;
    const top = spaceBelow >= palRect.height + 10 ? anchorRect.bottom + 4 : Math.max(margin, anchorRect.top - palRect.height - 4);
    palette.style.left = `${Math.round(left)}px`;
    palette.style.top = `${Math.round(top)}px`;
    const onKeydown = (e) => {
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
      if (!meta && !e.shiftKey && !e.altKey && code === "Equal" || meta && e.shiftKey && !e.altKey && code === "KeyH") {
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
      if (!meta && !e.altKey && (code === "Digit0" || code === "Numpad0" || e.key === "Backspace" || e.key === "Delete")) {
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
    const onPointerDown = (e) => {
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
  getPinTargetPaths() {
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
  async togglePinForTargets(explicitPaths) {
    const targets = explicitPaths ?? this.getPinTargetPaths();
    if (targets.length === 0) return;
    const prevPinnedItems = [...this.plugin.getPinnedItems()];
    await this.plugin.toggleItemsPinned(targets);
    this.pushUndoEntry({ kind: "pin", prevPinnedItems });
    this.renderAll();
    this.scrollFocusedIntoView();
  }
  populateStyleContextMenu(menu, target, allowPin = false) {
    const targets = this.selectedPaths.size > 0 && this.selectedPaths.has(target.path) ? [...this.selectedPaths] : [target.path];
    if (allowPin && !(target instanceof import_obsidian7.TFolder && target.isRoot())) {
      const allPinned = targets.every((p) => this.plugin.isItemPinned(p));
      menu.addItem(
        (item) => item.setTitle(allPinned ? i18n.pinRemoveMenu() : i18n.pinAddMenu()).setIcon("pin").setChecked(allPinned).setSection("folder-board-style").onClick(() => {
          void this.togglePinForTargets(targets);
        })
      );
    }
    const firstColor = this.plugin.getItemHighlight(targets[0]);
    const commonColor = firstColor && targets.every((p) => this.plugin.getItemHighlight(p) === firstColor) ? firstColor : null;
    const anyHighlighted = targets.some((p) => this.plugin.getItemHighlight(p) !== null);
    const allBold = targets.every((p) => this.plugin.isItemBold(p));
    const populateColorItems = (targetMenu) => {
      for (const color of HIGHLIGHT_COLORS) {
        targetMenu.addItem((mi) => {
          mi.setTitle(i18n.highlightColorName(color)).setChecked(commonColor === color).onClick(() => {
            void this.applyHighlightToTargets(targets, commonColor === color ? null : color);
          });
          const iconEl = mi.iconEl;
          if (iconEl) {
            iconEl.empty();
            iconEl.createSpan({ cls: `fb-menu-swatch is-${color}` });
          }
        });
      }
      if (anyHighlighted) {
        targetMenu.addSeparator();
        targetMenu.addItem(
          (mi) => mi.setTitle(i18n.highlightClear()).setIcon("x").onClick(() => {
            void this.applyHighlightToTargets(targets, null);
          })
        );
      }
    };
    menu.addItem((item) => {
      item.setTitle(i18n.highlightAction()).setIcon("highlighter").setSection("folder-board-style");
      const sub = item.setSubmenu?.();
      if (sub) {
        populateColorItems(sub);
      } else {
        item.onClick(() => {
          const anchor = this.getStyleAnchorElement();
          if (anchor) this.openHighlightPalette(targets, anchor);
        });
      }
    });
    menu.addItem(
      (item) => item.setTitle(allBold ? i18n.boldRemove() : i18n.boldAction()).setIcon("bold").setChecked(allBold).setSection("folder-board-style").onClick(() => {
        void this.toggleBoldForTargets(targets);
      })
    );
  }
  refreshNativeDecorationsInPlace() {
    if (!this.gridEl) return;
    invalidateNativeIconCache();
    this.gridEl.querySelectorAll(".fb-card:not(.is-root-card)").forEach((cardEl) => {
      const folderPath = normalizeFolderStr(cardEl.dataset.dropFolder);
      const iconEl = cardEl.querySelector(".fb-card-header .fb-native-icon");
      const titleEl = cardEl.querySelector(".fb-card-header .fb-card-title");
      const isExpanded = !cardEl.hasClass("is-section-collapsed");
      if (folderPath && iconEl && titleEl) {
        applyNativeDecoration(this.app, folderPath, iconEl, titleEl, "folder", isExpanded);
      }
    });
    this.gridEl.querySelectorAll(".fb-row").forEach((rowEl) => {
      const itemPath = rowEl.dataset.path;
      const iconEl = rowEl.querySelector(".fb-native-icon");
      const titleEl = rowEl.querySelector(".tree-item-inner");
      if (!itemPath || !iconEl || !titleEl) return;
      const isFolder = rowEl.classList.contains("nav-folder-title");
      const isExpanded = isFolder ? !rowEl.querySelector(".collapse-icon")?.hasClass("is-collapsed") : void 0;
      applyNativeDecoration(this.app, itemPath, iconEl, titleEl, isFolder ? "folder" : "file-text", isExpanded);
    });
  }
  renderGrid(cards) {
    invalidateNativeIconCache();
    this.hideFlowVertIndicator();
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
  scheduleFlowColResizersSync() {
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
  positionCardGridColResizer(handleEl, colIndex, colWidth) {
    const gapCenter = FLOW_CANVAS_PAD_LEFT + colIndex * colWidth + (colIndex - 1) * GRID_GAP + GRID_GAP / 2;
    handleEl.style.left = `${Math.round(gapCenter - 7)}px`;
  }
  syncCardGridColResizers() {
    if (!this.colResizersEl) return;
    this.colResizersEl.empty();
    const mode = this.plugin.settings.gridCols;
    if (mode !== "vertical" && mode !== "horizontal" || this.renderedCards.length === 0) return;
    const availW = this.getCardGridAvailWidth();
    const effectiveCols = this.getEffectiveCardGridCols(availW);
    const colW = Math.max(GRID_CARD_MIN_WIDTH, (availW - (effectiveCols - 1) * GRID_GAP) / effectiveCols);
    const gridRect = this.gridEl.getBoundingClientRect();
    let numCols = effectiveCols;
    if (mode === "horizontal") {
      let maxRight = gridRect.left + colW;
      this.gridEl.querySelectorAll(".fb-card").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.right > maxRight) maxRight = r.right;
      });
      const totalSpan = Math.max(colW, maxRight - gridRect.left);
      numCols = Math.max(1, Math.round((totalSpan + GRID_GAP) / (colW + GRID_GAP)));
    } else {
      numCols = Math.max(1, Math.min(effectiveCols, this.renderedCards.length));
    }
    const targetH = Math.max(this.canvasEl.clientHeight, this.gridEl.scrollHeight + GRID_CANVAS_PAD_Y);
    this.colResizersEl.style.height = `${Math.round(targetH)}px`;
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
      handle.addEventListener("pointerdown", (e) => {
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
        const allHandles = Array.from(this.colResizersEl.querySelectorAll(".fb-col-resizer"));
        const onMove = (ev) => {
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
  positionFlowColResizer(handleEl, colIndex, colWidth) {
    const gapCenter = FLOW_CANVAS_PAD_LEFT + colIndex * colWidth + (colIndex - 1) * FLOW_COL_GAP + FLOW_COL_GAP / 2;
    handleEl.style.left = `${Math.round(gapCenter - 7)}px`;
  }
  syncFlowColResizers() {
    if (!this.colResizersEl) return;
    this.colResizersEl.empty();
    this.colResizersEl.style.removeProperty("height");
    if (this.plugin.settings.gridCols !== "flow" || this.renderedCards.length === 0) return;
    this.reconcileFlowCardColumnBreaks();
    const colW = this.getEffectiveFlowColWidth();
    const gridRect = this.gridEl.getBoundingClientRect();
    const probes = Array.from(
      this.gridEl.querySelectorAll(".fb-row, .fb-card-header, .fb-empty-card")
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
      handle.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        const startX = e.clientX;
        const allHandles = Array.from(this.colResizersEl.querySelectorAll(".fb-col-resizer"));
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
          const onMove2 = (ev) => {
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
          const onUp2 = () => {
            window.removeEventListener("pointermove", onMove2);
            window.removeEventListener("pointerup", onUp2);
            window.removeEventListener("pointercancel", onUp2);
            handle.removeClass("is-dragging");
            this.canvasEl.removeClass("is-col-resizing");
            document.body.removeClass("fb-cursor-col-resize");
            this.hideResizeBadge();
            this.plugin.settings.flowCols = latestCols;
            void this.plugin.saveSettings();
            this.syncFlowSplitModeState(false);
            this.scheduleFlowColResizersSync();
          };
          window.addEventListener("pointermove", onMove2);
          window.addEventListener("pointerup", onUp2);
          window.addEventListener("pointercancel", onUp2);
          return;
        }
        const startW = this.clampFlowColWidth(this.plugin.settings.flowColumnWidth);
        let latestW = startW;
        handle.addClass("is-dragging");
        this.canvasEl.addClass("is-col-resizing");
        document.body.addClass("fb-cursor-col-resize");
        const onMove = (ev) => {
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
  getFlowWindowKey(cardModel) {
    return this.getCardOrderKey(cardModel);
  }
  // [ID 6.5.47] Flow 모드 카드 1열 꽉 찬 최대 행 수 정밀 산출
  // -> 다단 분할로 .fb-card-header/.fb-row의 BoundingRect 높이가 열 전체로 부풀어 오르는 오차를 막기 위해
  // -> 정상 범위(행 18~42px, 헤더 20~48px) 샘플만 채택하고 canvasEl 실측 높이를 안전 반영함.
  measureFlowRowHeight() {
    if (this.gridEl) {
      const rows = this.gridEl.querySelectorAll(".fb-row");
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
  measureFlowHeaderHeight() {
    if (this.gridEl) {
      const headers = this.gridEl.querySelectorAll(".fb-card-header");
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
  computeFlowColumnMetrics(isRootUnmoved = false) {
    const rowH = this.measureFlowRowHeight();
    const headerH = isRootUnmoved ? 0 : this.measureFlowHeaderHeight();
    const topChrome = isRootUnmoved ? 5 : headerH + 6;
    const bottomChrome = FLOW_FOOTER_BASE_MARGIN_TOP + FLOW_FOOTER_HEIGHT + 7;
    const totalChrome = topChrome + bottomChrome;
    const availH = Math.max(200, (this.canvasEl?.clientHeight || 720) - 26);
    const fullColRows = Math.max(6, Math.floor((availH - totalChrome) / rowH));
    const flowH = totalChrome + fullColRows * rowH;
    const firstColRows = Math.max(1, Math.floor((flowH - topChrome) / rowH));
    const midColRows = Math.max(1, Math.floor(flowH / rowH));
    const lastColRows = Math.max(1, Math.floor((flowH - bottomChrome) / rowH));
    return { rowH, topChrome, bottomChrome, totalChrome, flowH, fullColRows, firstColRows, midColRows, lastColRows };
  }
  // [ID 6.5.109] 푸터만 단독으로 다음 열 꼭대기에 삐져나가는 고아 푸터(orphan footer) 행 수 자동 회피
  avoidOrphanFooterRows(rows, metrics, preferDown = false) {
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
  colRatioToRows(colRatio, metrics) {
    const ratio = Math.max(FLOW_MIN_CUSTOM_COL_RATIO, Math.min(FLOW_MAX_CUSTOM_COL_RATIO, colRatio));
    if (ratio <= 1) {
      if (ratio >= 0.985) return metrics.fullColRows;
      const targetH = metrics.flowH * ratio;
      const rows = Math.round((targetH - metrics.totalChrome) / metrics.rowH);
      return Math.max(2, Math.min(metrics.fullColRows, rows));
    }
    const fullCols = Math.floor(ratio);
    const frac = ratio - fullCols;
    if (frac < 0.02) {
      const exactMulti = metrics.firstColRows + Math.max(0, fullCols - 2) * metrics.midColRows + metrics.lastColRows;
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
  rowsToColRatio(rows, metrics) {
    const safeRows = this.avoidOrphanFooterRows(rows, metrics, false);
    if (safeRows <= metrics.fullColRows) {
      if (safeRows === metrics.fullColRows) return 1;
      const raw = (safeRows * metrics.rowH + metrics.totalChrome) / metrics.flowH;
      return Math.max(FLOW_MIN_CUSTOM_COL_RATIO, Math.min(0.98, Math.round(raw * 1e3) / 1e3));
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
    return Math.min(FLOW_MAX_CUSTOM_COL_RATIO, Math.round((colIdx + frac) * 1e3) / 1e3);
  }
  // [ID 6.5.109] 2열·3열 정수 다열 마감 카드의 마지막 열 잔여 여백을 푸터 상단에 보정해 1열 바닥선과 일직선 정렬
  computeMultiColFooterPadPx(renderedRows, metrics) {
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
  formatColRatio(ratio) {
    const rounded = Math.round(ratio * 10) / 10;
    const numStr = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
    return i18n.flowColRatioUnit(numStr);
  }
  // [ID 6.5.109] Chromium CSS Multi-Column 드래그 리사이즈 중 뒤쪽 열 fragment 캐시 겹침 방지 (린트 안전 클래스 토글)
  forceCleanFlowReflow() {
    if (!this.gridEl || !this.canvasEl) return;
    const savedScrollLeft = this.canvasEl.scrollLeft;
    this.gridEl.addClass("is-reflow-reset");
    void this.gridEl.offsetHeight;
    this.gridEl.removeClass("is-reflow-reset");
    void this.gridEl.offsetHeight;
    this.canvasEl.scrollLeft = savedScrollLeft;
  }
  // [ID 6.5.112] Flow 열 경계 빈 뚜껑·외로운 헤더 차단 -> 헤더 + 최소 1줄 이상 들어갈 때만 앞 열에 이어 붙이고, 부족하면 다음 열 꼭대기로 넘김
  reconcileFlowCardColumnBreaks() {
    if (!this.gridEl || this.plugin.settings.gridCols !== "flow") return;
    const cardEls = Array.from(this.gridEl.querySelectorAll(".fb-card"));
    if (cardEls.length <= 1) return;
    for (const el of cardEls) {
      el.removeClass("is-flow-col-break");
    }
    for (let i = 1; i < cardEls.length; i++) {
      const cardEl = cardEls[i];
      const cardRects = Array.from(cardEl.getClientRects()).filter((r) => r.width > 0 && r.height > 0);
      if (cardRects.length === 0) continue;
      const firstCardRect = cardRects[0];
      const headerEl = cardEl.querySelector(".fb-card-header");
      const headerRects = headerEl ? Array.from(headerEl.getClientRects()).filter((r) => r.width > 0 && r.height > 0) : [];
      const headerRect = headerRects[0] ?? null;
      let shouldBreak = false;
      if (headerRect && headerRect.left - firstCardRect.left > 20) {
        shouldBreak = true;
      }
      if (!shouldBreak && !cardEl.hasClass("is-section-collapsed")) {
        const firstRowEl = cardEl.querySelector(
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
  getFlowWindowLimitForConfig(cfg, metrics) {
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
  getFlowWindowLimit(cardModel, cardIdx) {
    const key = this.getFlowWindowKey(cardModel);
    const cfg = this.plugin.getFlowWindowConfig(key);
    const isRootUnmoved = cardModel.isRootCard && (cardIdx === void 0 ? this.renderedCards[0] === cardModel : cardIdx === 0);
    const metrics = this.computeFlowColumnMetrics(isRootUnmoved);
    return this.getFlowWindowLimitForConfig(cfg, metrics);
  }
  getFlowWindowOffset(cardModel) {
    const limit = this.getFlowWindowLimit(cardModel);
    const maxOffset = Number.isFinite(limit) ? Math.max(0, cardModel.items.length - limit) : 0;
    const saved = this.flowScrollOffsets.get(this.getFlowWindowKey(cardModel)) || 0;
    const clamped = Math.max(0, Math.min(saved, maxOffset));
    if (clamped !== saved) {
      this.flowScrollOffsets.set(this.getFlowWindowKey(cardModel), clamped);
    }
    return clamped;
  }
  appendFlowLockSpacers(listEl, renderedRowCount, limit, locked) {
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
  syncCardLockBadge(cardEl, cardIdx, locked) {
    cardEl.toggleClass("is-height-locked", locked);
    const metaEl = cardEl.querySelector(".fb-card-header .fb-card-meta");
    if (!metaEl) return;
    const existing = metaEl.querySelector(".fb-card-lock-badge");
    if (locked) {
      if (!existing) {
        const badge = createSpan({
          cls: "fb-card-lock-badge",
          attr: { "aria-label": i18n.flowLockBadgeAria() }
        });
        (0, import_obsidian7.setIcon)(badge, "lock");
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
  async toggleFlowCardHeightLock(cardIdx) {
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
  async toggleCardSortMode(cardIdx, resetToDefault) {
    const cardModel = this.renderedCards[cardIdx];
    if (!cardModel || cardModel.isRecentCard) return;
    const sortKey = this.getCardSortKey(cardModel.folderPath);
    if (resetToDefault) {
      await this.plugin.setFolderSortMode(sortKey, null);
    } else {
      const curSort = this.plugin.resolveFolderSortMode(sortKey);
      const nextSort = curSort === "mtime" ? "name" : "mtime";
      await this.plugin.setFolderSortMode(sortKey, nextSort);
    }
    this.patchCardInPlace(cardIdx);
  }
  // [ID 6.5.59] 카드 헤더 카운트 간소화 -> 범위(1–15/41) 대신 폴더 전체 파일 수 숫자 1개만 표시해 제목 잘림과 시각적 잡음을 제거함
  formatFlowCountLabel(cardModel, _isScrollableWindow) {
    return String(cardModel.totalCount);
  }
  updateFlowWindowDOM(cardIdx) {
    const cardModel = this.renderedCards[cardIdx];
    if (!cardModel || this.plugin.settings.gridCols !== "flow" || cardModel.isCollapsedSection) return;
    const winKey = this.getFlowWindowKey(cardModel);
    const sizeCfg = this.plugin.getFlowWindowConfig(winKey);
    const isRootUnmoved = cardModel.isRootCard && cardIdx === 0;
    const metrics = this.computeFlowColumnMetrics(isRootUnmoved);
    const limit = this.getFlowWindowLimitForConfig(sizeCfg, metrics);
    const isScrollable = Number.isFinite(limit) && cardModel.items.length > limit;
    const cardEl = this.gridEl.querySelector(`.fb-card[data-card-index="${cardIdx}"]`);
    if (!cardEl) return;
    const listEl = cardEl.querySelector(".fb-card-body");
    if (!listEl) return;
    if (isScrollable) cardEl.setAttribute("data-windowed", "true");
    else cardEl.removeAttribute("data-windowed");
    const offset = isScrollable ? this.getFlowWindowOffset(cardModel) : 0;
    const endIdx = isScrollable ? Math.min(cardModel.items.length, offset + limit) : cardModel.items.length;
    const isCarrying = this.carryPaths.length > 0;
    const hasMore = isScrollable && endIdx < cardModel.items.length;
    cardEl.setAttribute("data-has-more", hasMore ? "true" : "false");
    const prevStart = listEl.dataset.winStart !== void 0 ? Number(listEl.dataset.winStart) : NaN;
    const prevEnd = listEl.dataset.winEnd !== void 0 ? Number(listEl.dataset.winEnd) : NaN;
    const delta = offset - prevStart;
    const hasSpacers = listEl.querySelector(".fb-spacer-row") !== null;
    const sameSpan = !hasSpacers && cardModel.items.length > 0 && Number.isFinite(prevStart) && Number.isFinite(prevEnd) && endIdx - offset === prevEnd - prevStart && listEl.children.length === prevEnd - prevStart;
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
    const countEl = cardEl.querySelector(".fb-count");
    if (countEl) {
      countEl.setText(this.formatFlowCountLabel(cardModel, isScrollable));
    }
    const footerEl = cardEl.querySelector(".fb-flow-scroll-footer");
    if (footerEl) {
      footerEl.toggleClass("is-unscrolled", !isScrollable);
      const renderedRowsForPad = sizeCfg.locked && Number.isFinite(limit) ? limit : Math.max(1, Math.min(cardModel.items.length, limit));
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
  scheduleFlowWheelCommit(cardIdx) {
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
  hideFlowVertIndicator() {
    if (this.flowVertFadeTimer !== null) {
      window.clearTimeout(this.flowVertFadeTimer);
      this.flowVertFadeTimer = null;
    }
    this.flowVertActiveCardIdx = null;
    this.flowVertLastColX = null;
    this.flowVertIndicatorEl?.removeClass("is-visible");
    this.flowVertIndicatorEl?.removeClass("is-active");
  }
  showFlowVertIndicator(cardIdx, isActiveScroll) {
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
    const cardEl = this.gridEl.querySelector(`.fb-card[data-card-index="${cardIdx}"]`);
    if (!cardEl) return;
    const rows = Array.from(cardEl.querySelectorAll(".fb-row"));
    if (rows.length === 0) return;
    const canvasRect = this.canvasEl.getBoundingClientRect();
    const scrollL = this.canvasEl.scrollLeft;
    const scrollT = this.canvasEl.scrollTop;
    const segments = [];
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
    const jumpedColumn = !wasVisible || this.flowVertActiveCardIdx !== cardIdx || this.flowVertLastColX === null || Math.abs(x - this.flowVertLastColX) > 20;
    this.flowVertActiveCardIdx = cardIdx;
    this.flowVertLastColX = x;
    this.flowVertIndicatorEl.style.height = `${clampedThumbH}px`;
    if (jumpedColumn) {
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
  ensureFlowWindowIncludes(cardIdx, itemIndex) {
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
  renderCardElement(parentEl, cardModel, cardIdx, isCarrying, isFlowMode) {
    const isFocusedCard = !isCarrying && cardIdx === this.focusedCardIndex;
    const isCarryCard = isCarrying && cardIdx === this.carryCardIndex && this.carryTargetFolderPath === cardModel.folderPath;
    const winKey = this.getFlowWindowKey(cardModel);
    const flowSizeCfg = isFlowMode ? this.plugin.getFlowWindowConfig(winKey) : { preset: "md", locked: false };
    const windowLimit = isFlowMode && !cardModel.isCollapsedSection ? this.getFlowWindowLimit(cardModel, cardIdx) : cardModel.items.length;
    const isScrollableWindow = isFlowMode && !cardModel.isCollapsedSection && Number.isFinite(windowLimit) && cardModel.items.length > windowLimit;
    const initOffset = isScrollableWindow ? this.getFlowWindowOffset(cardModel) : 0;
    const hasMoreInitially = isScrollableWindow && initOffset + windowLimit < cardModel.items.length;
    const cardKey = this.getCardOrderKey(cardModel);
    const cardEl = parentEl.createDiv({
      cls: "fb-card" + (cardModel.isRootCard ? " is-root-card" : "") + (cardModel.isRecentCard ? " is-recent-card" : "") + (cardModel.isRootCard && cardIdx > 0 ? " is-root-moved" : "") + (cardModel.isCollapsedSection ? " is-section-collapsed" : "") + (isFlowMode && flowSizeCfg.locked ? " is-height-locked" : "") + (isFocusedCard ? " is-focused-card" : "") + (isCarryCard ? " is-carry-target" : ""),
      attr: {
        // [ID 6.5.79] 최근 파일 카드는 가상 카드이므로 data-drop-folder를 부여하지 않아 드래그 드롭을 원천 차단함
        ...!cardModel.isRecentCard ? { "data-drop-folder": cardModel.folderPath } : {},
        "data-order-key": cardKey,
        "data-card-index": String(cardIdx),
        ...isScrollableWindow ? { "data-windowed": "true" } : {},
        ...isFlowMode ? { "data-has-more": hasMoreInitially ? "true" : "false" } : {}
      }
    });
    if (!isFlowMode) {
      const units = this.resolveCardRowUnits(cardKey, this.renderedCards.length);
      cardEl.style.setProperty("--fb-card-row-span", String(units));
    }
    if (isFlowMode) {
      cardEl.addEventListener(
        "wheel",
        (e) => {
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
          if (curOffset <= 0 && accum < 0 || curOffset >= maxOffset && accum > 0) {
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
        (0, import_obsidian7.setIcon)(hoverGrip, "grip-horizontal");
        hoverGrip.addEventListener(
          "dragstart",
          (e) => this.handleCardDragStart(e, ROOT_CARD_ORDER_KEY, cardModel.title)
        );
      } else if (isFlowMode) {
        const isHeaderFocused = isFocusedCard && this.focusedItemKey === CARD_HEADER_KEY;
        const rootHeader = cardEl.createDiv({
          cls: "fb-card-header is-root-moved-header" + (isHeaderFocused ? " is-header-focused" : ""),
          attr: { draggable: "true" }
        });
        const titleWrap = rootHeader.createDiv({ cls: "fb-card-title-wrap" });
        const gripIcon = titleWrap.createSpan({ cls: "fb-root-header-grip" });
        (0, import_obsidian7.setIcon)(gripIcon, "grip-horizontal");
        titleWrap.createSpan({ cls: "fb-card-title is-root-moved-title", text: cardModel.title });
        const metaEl = rootHeader.createDiv({ cls: "fb-card-meta" });
        metaEl.createSpan({
          cls: "fb-count",
          text: this.formatFlowCountLabel(cardModel, isScrollableWindow)
        });
        rootHeader.addEventListener(
          "dragstart",
          (e) => this.handleCardDragStart(e, ROOT_CARD_ORDER_KEY, cardModel.title)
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
        const isHeaderFocused = isFocusedCard && this.focusedItemKey === CARD_HEADER_KEY;
        const rootHeader = cardEl.createDiv({
          cls: "fb-card-header" + (isHeaderFocused ? " is-header-focused" : ""),
          attr: { draggable: "true" }
        });
        const titleWrap = rootHeader.createDiv({ cls: "fb-card-title-wrap" });
        const iconEl = titleWrap.createSpan({ cls: "fb-native-icon" });
        (0, import_obsidian7.setIcon)(iconEl, "inbox");
        titleWrap.createSpan({ cls: "fb-card-title", text: cardModel.title });
        titleWrap.createSpan({ cls: "fb-root-pill", text: i18n.directPill() });
        const metaEl = rootHeader.createDiv({ cls: "fb-card-meta" });
        metaEl.createSpan({
          cls: "fb-count",
          text: this.formatFlowCountLabel(cardModel, isScrollableWindow)
        });
        rootHeader.addEventListener(
          "dragstart",
          (e) => this.handleCardDragStart(e, ROOT_CARD_ORDER_KEY, cardModel.title)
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
      const isHeaderFocused = isFocusedCard && this.focusedItemKey === CARD_HEADER_KEY;
      const headerEl = cardEl.createDiv({
        cls: "fb-card-header" + (isHeaderFocused ? " is-header-focused" : "")
      });
      const titleWrap = headerEl.createDiv({ cls: "fb-card-title-wrap" });
      if (isFlowMode) {
        const sectionCaret = titleWrap.createSpan({
          cls: "tree-item-icon collapse-icon fb-section-caret" + (cardModel.isCollapsedSection ? " is-collapsed" : "")
        });
        (0, import_obsidian7.setIcon)(sectionCaret, "chevron-down");
        sectionCaret.addEventListener("click", (e) => {
          e.stopPropagation();
          this.focusedCardIndex = cardIdx;
          this.focusedItemKey = CARD_HEADER_KEY;
          this.toggleFlowSectionInPlace(cardIdx, RECENT_CARD_ORDER_KEY);
        });
      }
      const iconEl = titleWrap.createSpan({ cls: "fb-native-icon" });
      (0, import_obsidian7.setIcon)(iconEl, this.pickAvailableIcon(["clock", "history"]));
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
      headerEl.addEventListener(
        "dragstart",
        (e) => this.handleCardDragStart(e, RECENT_CARD_ORDER_KEY, cardModel.title)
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
        (0, import_obsidian7.setIcon)(sectionCaret, "chevron-down");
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
      headerEl.addEventListener(
        "dragstart",
        (e) => this.handleCardDragStart(e, cardModel.folderPath, cardModel.title)
      );
      const drillBtn = metaEl.createEl("button", {
        cls: "clickable-icon fb-drill-btn",
        attr: { "aria-label": i18n.openItemAria(cardModel.title) }
      });
      (0, import_obsidian7.setIcon)(drillBtn, "arrow-right");
      drillBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.navigateToFolder(cardModel.folderPath);
      });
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
    if (!isFlowMode) {
      const resizeBottom = cardEl.createDiv({
        cls: "fb-card-resize-bottom",
        attr: { "aria-label": i18n.cardHeightResizeAria() }
      });
      resizeBottom.addEventListener("dblclick", (e) => {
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
      resizeBottom.addEventListener("pointerdown", (e) => {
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
        const onMove = (ev) => {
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
          const label = isAtMin ? i18n.cardRowUnitsMinBadge(latestUnits) : this.formatCardRowUnitsLabel(latestUnits);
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
  renderCardBodyAndFooter(cardEl, cardModel, cardIdx, isCarrying, isFlowMode) {
    if (cardModel.isCollapsedSection) return null;
    const winKey = this.getFlowWindowKey(cardModel);
    const sizeCfg = isFlowMode ? this.plugin.getFlowWindowConfig(winKey) : { preset: "md", locked: false };
    const isRootUnmoved = cardModel.isRootCard && cardIdx === 0;
    const metrics = isFlowMode ? this.computeFlowColumnMetrics(isRootUnmoved) : null;
    const windowLimit = isFlowMode && metrics ? this.getFlowWindowLimitForConfig(sizeCfg, metrics) : cardModel.items.length;
    const isScrollableWindow = isFlowMode && Number.isFinite(windowLimit) && cardModel.items.length > windowLimit;
    const listEl = cardEl.createDiv({ cls: "fb-card-body nav-files-container" });
    listEl.addEventListener("click", (e) => {
      if (e.target?.closest(".fb-row")) return;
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
      if (e.target?.closest(".fb-row")) return;
      const folder = getFolderByPath(this.app, cardModel.folderPath);
      if (folder) this.openContextMenu(e, folder);
    });
    const startIdx = isScrollableWindow ? this.getFlowWindowOffset(cardModel) : 0;
    const endIdx = isScrollableWindow ? Math.min(cardModel.items.length, startIdx + windowLimit) : cardModel.items.length;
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
      const renderedRowsForPad = sizeCfg.locked && Number.isFinite(windowLimit) ? windowLimit : Math.max(1, Math.min(cardModel.items.length, windowLimit));
      const initialFooterPad = this.computeMultiColFooterPadPx(renderedRowsForPad, metrics);
      if (initialFooterPad > 0) {
        footer.style.setProperty("--fb-footer-extra-gap", `${initialFooterPad}px`);
      }
      const moreDots = footer.createSpan({ cls: "fb-more-dots", attr: { "aria-hidden": "true" } });
      moreDots.createSpan();
      moreDots.createSpan();
      moreDots.createSpan();
      const presetGroup = footer.createDiv({ cls: "fb-flow-preset-group" });
      const sizePresets = [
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
      (0, import_obsidian7.setIcon)(lockBtn, sizeCfg.locked ? "lock" : "unlock");
      lockBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        void this.toggleFlowCardHeightLock(cardIdx);
      });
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
            "aria-label": hasSortOverride ? i18n.flowCardSortOverrideAria(sortLabel) : i18n.flowCardSortDefaultAria(sortLabel)
          }
        });
        (0, import_obsidian7.setIcon)(
          sortBtn,
          effectiveSort === "mtime" ? "clock" : this.pickAvailableIcon(["arrow-down-az", "arrow-down-a-z", "arrow-up-down"], "arrow-up-down")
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
      const renderDragLabel = (labelText) => {
        dragHandle.empty();
        const iconSpan = dragHandle.createSpan({ cls: "fb-flow-drag-icon" });
        (0, import_obsidian7.setIcon)(iconSpan, "chevrons-up-down");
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
        renderDragLabel(void 0);
        dragHandle.setAttr("aria-label", i18n.flowDragHandleAria());
      }
      dragHandle.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        const startX = e.clientX;
        const startY = e.clientY;
        const liveMetrics = this.computeFlowColumnMetrics(isRootUnmoved);
        const rawInit = Number.isFinite(windowLimit) ? windowLimit : Math.max(4, Math.min(40, cardModel.items.length || 4));
        const initialRows = this.avoidOrphanFooterRows(rawInit, liveMetrics, false);
        const colPitch = this.getEffectiveFlowColWidth() + FLOW_COL_GAP;
        let currentRows = initialRows;
        let currentRatio = this.rowsToColRatio(currentRows, liveMetrics);
        let didDrag = false;
        cardEl.addClass("is-height-dragging");
        footer.addClass("is-resizing");
        document.body.addClass("fb-cursor-ns-resize");
        const onMove = (ev) => {
          const dx = ev.clientX - startX;
          const dy = ev.clientY - startY;
          if (!didDrag && Math.hypot(dx, dy) >= 3) {
            didDrag = true;
          }
          if (!didDrag) return;
          const effectiveDx = Math.abs(dx) < 28 ? 0 : dx > 0 ? dx - 28 : dx + 28;
          const deltaRows = Math.round(dy / liveMetrics.rowH + effectiveDx / colPitch * liveMetrics.fullColRows);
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
  renderCardRows(listEl, cardModel, cardIdx, isCarrying, startIdx, endIdx) {
    const cutSet = new Set(this.clipboardMode === "cut" ? this.clipboardPaths : []);
    const frag = createFragment();
    for (let itemIdx = startIdx; itemIdx < endIdx && itemIdx < cardModel.items.length; itemIdx++) {
      const item = cardModel.items[itemIdx];
      const isFocused = !isCarrying && cardIdx === this.focusedCardIndex && this.focusedItemKey === item.key;
      const isCut = cutSet.has(item.path);
      if (item.type === "folder") {
        const isSelected = this.selectedPaths.has(item.path);
        const isPinned = !cardModel.isRecentCard && this.plugin.isItemPinned(item.path);
        const isCarryFolder = isCarrying && cardIdx === this.carryCardIndex && this.carryTargetFolderPath === item.path;
        const hasTreeGuides = item.depth > 0;
        const row = createDiv({
          cls: "tree-item-self is-clickable nav-folder-title fb-row" + (hasTreeGuides ? " has-tree-guides" : "") + (isSelected ? " is-selected" : "") + (isFocused ? " is-focused" : "") + (isCut ? " is-cut" : "") + (isPinned ? " is-pinned" : "") + (isCarryFolder ? " is-carry-target" : ""),
          attr: {
            "data-path": item.path,
            "data-drag-path": item.path,
            "data-drop-folder": item.path,
            "data-item-key": item.key,
            "data-card-index": String(cardIdx),
            ...isPinned ? { "data-pinned": "true" } : {},
            draggable: "true"
          }
        });
        row.style.paddingLeft = `${8 + item.depth * 14}px`;
        if (hasTreeGuides) {
          const guideEl = row.createSpan({ cls: "fb-row-guides", attr: { "aria-hidden": "true" } });
          guideEl.style.setProperty("--fb-tree-depth", String(item.depth));
        }
        const caret = row.createSpan({
          cls: "tree-item-icon collapse-icon" + (item.expanded ? "" : " is-collapsed")
        });
        (0, import_obsidian7.setIcon)(caret, "chevron-down");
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
          (0, import_obsidian7.setIcon)(pinBtn, "pin");
          pinBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            void this.togglePinForTargets([item.path]);
          });
        }
        if (item.childCount !== void 0) {
          row.createSpan({ cls: "fb-row-count", text: String(item.childCount) });
        }
        const rowDrillBtn = row.createEl("button", {
          cls: "clickable-icon fb-row-drill-btn",
          attr: { "aria-label": i18n.openItemAria(item.name) }
        });
        (0, import_obsidian7.setIcon)(rowDrillBtn, "arrow-right");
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
          cls: "tree-item-self is-clickable nav-file-title fb-row" + (hasTreeGuides ? " has-tree-guides" : "") + (isSelected ? " is-selected" : "") + (isFocused ? " is-focused" : "") + (isCut ? " is-cut" : "") + (isPinned ? " is-pinned" : ""),
          attr: {
            "data-path": item.path,
            "data-drag-path": item.path,
            "data-item-key": item.key,
            "data-card-index": String(cardIdx),
            ...isPinned ? { "data-pinned": "true" } : {},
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
          (0, import_obsidian7.setIcon)(pinBtn, "pin");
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
  renderSelectionBar() {
    const count = this.selectedPaths.size;
    const hide = count < 2 || this.carryPaths.length > 0 || this.clipboardPaths.length > 0;
    this.selectionBarEl.toggleClass("is-hidden", hide);
    if (!hide) {
      this.selectionCountEl.setText(i18n.selectedCount(count));
    }
  }
  renderCarryPill() {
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
      const label = this.clipboardMode === "copy" ? i18n.clipboardCopied(this.clipboardPaths.length) : i18n.clipboardCut(this.clipboardPaths.length);
      this.carryPillEl.setText(label);
      this.carryPillEl.removeClass("is-hidden");
      return;
    }
    this.clipboardMode = null;
    this.carryPillEl.addClass("is-hidden");
  }
  clampQuickEditSplitRatio(ratio) {
    return Math.max(QL_SPLIT_MIN_RATIO, Math.min(QL_SPLIT_MAX_RATIO, ratio));
  }
  isQuickEditLeafAlive() {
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
  tryReattachSavedQuickEditLeaf() {
    if (this.isQuickEditLeafAlive()) {
      this.pendingQuickEditLeafId = null;
      return true;
    }
    const targetId = this.pendingQuickEditLeafId;
    if (!targetId) return false;
    let matched = null;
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
    const foundLeaf = matched;
    this.pendingQuickEditLeafId = null;
    this.quickEditLeaf = foundLeaf;
    this.quickLookOpen = true;
    const viewFile = foundLeaf.view?.file;
    const stateObj = foundLeaf.getViewState()?.state;
    this.quickLookPath = viewFile?.path ?? (typeof stateObj?.file === "string" ? stateObj.file : null) ?? (typeof stateObj?.filePath === "string" ? stateObj.filePath : null);
    this.updateToolbarStates();
    this.plugin.syncLeafReturnButtons();
    return true;
  }
  // [ID 6.5.44 / 6.5.95] 우측 분할 편집기 너비 비율 영속화 (2분할 전용 가드로 3분할 이상 비율 붕괴·탭 잔상 원천 차단)
  // -> 생성 직후 50/50 초기 레이아웃 이벤트가 저장값을 덮어쓰지 않도록 splitApplyLockUntil로 보호함.
  applySavedQuickEditSplitRatio() {
    if (!this.isQuickEditLeafAlive() || !this.quickEditLeaf) return;
    const boardParent = this.leaf.parent;
    const editParent = this.quickEditLeaf.parent;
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
  captureQuickEditSplitRatio(force = false) {
    if (!force && Date.now() < this.splitApplyLockUntil) return;
    if (!this.isQuickEditLeafAlive() || !this.quickEditLeaf) return;
    const boardParent = this.leaf.parent;
    const editParent = this.quickEditLeaf.parent;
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
  scheduleCaptureSplitRatio() {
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
  armQuickEditFocusGuard() {
    this.quickEditFocusGuardUntil = Date.now() + QUICK_EDIT_FOCUS_GUARD_MS;
    this.quickEditFocusGuardReclaims = 0;
  }
  disarmQuickEditFocusGuard() {
    this.quickEditFocusGuardUntil = 0;
    this.quickEditFocusGuardReclaims = 0;
  }
  isNodeInsideQuickEditLeaf(node) {
    if (!node || !this.quickEditLeaf) return false;
    const leafEl = this.quickEditLeaf.containerEl;
    const viewEl = this.quickEditLeaf.view?.containerEl;
    return Boolean(leafEl && leafEl.contains(node) || viewEl && viewEl.contains(node));
  }
  handleQuickEditGuardPointerDown(e) {
    if (this.quickEditFocusGuardUntil === 0) return;
    const target = e.target instanceof Node ? e.target : null;
    if (!target || !this.containerEl.contains(target)) {
      this.disarmQuickEditFocusGuard();
    }
  }
  handleQuickEditGuardFocusIn(e) {
    if (this.quickEditFocusGuardUntil === 0) return;
    const target = e.target instanceof Node ? e.target : null;
    if (this.isNodeInsideQuickEditLeaf(target)) {
      this.reclaimFocusFromQuickEditIfGuarded();
    }
  }
  reclaimFocusFromQuickEditIfGuarded() {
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
  closeQuickEditLeaf(refocusBoard = true, persistLayout = true) {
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
  focusQuickEditLeaf() {
    if (!this.isQuickEditLeafAlive() || !this.quickEditLeaf) return;
    this.disarmQuickEditFocusGuard();
    const targetLeaf = this.quickEditLeaf;
    this.app.workspace.setActiveLeaf(targetLeaf, { focus: true });
    this.syncScopeState();
    window.requestAnimationFrame(() => {
      const view = targetLeaf.view;
      if (view instanceof import_obsidian7.MarkdownView && view.editor) {
        view.editor.focus();
      } else if (view instanceof PlainTextFileView) {
        view.focusEditor();
      } else {
        const cmContent = view?.containerEl?.querySelector(".cm-content");
        if (cmContent) cmContent.focus();
      }
    });
  }
  // [ID 6.5.83] Space 빠른 편집 분할창 → 전체 화면 편집기 즉시 승격 (커서·스크롤·편집 모드 유지)
  async promoteQuickEditToFullView() {
    if (!this.isQuickEditLeafAlive() || !this.quickEditLeaf) return;
    this.disarmQuickEditFocusGuard();
    const quickView = this.quickEditLeaf.view;
    const file = (quickView instanceof import_obsidian7.FileView ? quickView.file : null) ?? (this.quickLookPath ? getFileByPath(this.app, this.quickLookPath) : null);
    if (!file) return;
    await this.openFile(file, false);
  }
  closeQuickEditFromOutside() {
    this.suppressKeydownBriefly();
    this.closeQuickEditLeaf(true);
    this.updateToolbarStates();
  }
  focusBoardShell() {
    window.requestAnimationFrame(() => {
      this.shellEl?.focus();
      this.syncScopeState();
    });
  }
  suppressKeydownBriefly(ms = 80) {
    this.suppressKeydownUntil = Math.max(this.suppressKeydownUntil, performance.now() + ms);
  }
  handleQuickEditEscKeydown(e) {
    if (e.defaultPrevented) return;
    if (e.key !== "Escape" || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    if (e.isComposing) return;
    if (!this.quickLookOpen || !this.isQuickEditLeafAlive() || !this.quickEditLeaf) return;
    if (!this.containerEl.isConnected || this.containerEl.offsetParent === null) return;
    const vaultConfig = this.app.vault.getConfig;
    if (vaultConfig && Boolean(vaultConfig.call(this.app.vault, "vimMode"))) return;
    if (document.querySelector(".modal-container, .suggestion-container, .menu, .prompt, .cm-popover, .popover.hover-popover")) return;
    const quickView = this.quickEditLeaf.view;
    if (!(quickView instanceof import_obsidian7.FileView) && quickView.getViewType() !== VIEW_TYPE_UNSUPPORTED_PREVIEW) return;
    const quickEl = quickView.containerEl;
    if (!quickEl || !quickEl.isConnected || quickEl.offsetParent === null) return;
    const targetNode = e.target instanceof Node ? e.target : document.activeElement;
    if (targetNode?.instanceOf(HTMLElement) && targetNode.closest(".document-search-container")) return;
    const inQuickLeaf = targetNode?.instanceOf(Node) && quickEl.contains(targetNode) || targetNode === document.body && this.app.workspace.getActiveViewOfType(import_obsidian7.ItemView)?.leaf === this.quickEditLeaf;
    if (!inQuickLeaf) return;
    if (quickView instanceof import_obsidian7.MarkdownView && quickView.editor) {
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
  async updateQuickLook(targetFileOverride, refocusBoard = true) {
    if (!this.quickLookOpen) {
      this.closeQuickEditLeaf(refocusBoard);
      return;
    }
    const file = targetFileOverride !== void 0 ? targetFileOverride : this.getFocusedFile();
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
    const currentViewFile = this.quickEditLeaf?.view?.file;
    const sameUnsupportedShown = alive && this.quickEditLeaf?.view.getViewType() === VIEW_TYPE_UNSUPPORTED_PREVIEW && this.quickLookPath === file.path;
    if (alive && currentViewFile?.path === file.path || sameUnsupportedShown) {
      this.quickLookPath = file.path;
      return;
    }
    if (!alive && !refocusBoard) {
      this.quickLookOpen = false;
      this.quickLookPath = null;
      this.updateToolbarStates();
      return;
    }
    const strategy = resolveFileOpenStrategy(this.app, file);
    if (strategy === "unsupported" && !alive) {
      this.quickLookOpen = false;
      this.quickLookPath = null;
      this.updateToolbarStates();
      new import_obsidian7.Notice(i18n.unsupportedFileNotice(file.extension));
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
          state: file.extension === "md" ? { mode: "source" } : void 0
        });
      }
    } catch {
      return;
    }
    this.plugin.syncLeafReturnButtons();
    if (createdNew) {
      window.requestAnimationFrame(() => {
        this.applySavedQuickEditSplitRatio();
        window.requestAnimationFrame(() => this.scrollFocusedIntoView({ forceColumnSnap: true }));
      });
    }
    if (refocusBoard) {
      this.armQuickEditFocusGuard();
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
  focusCardItem(cardIdx, itemIndex, { clearSelection = true, updatePreview = true } = {}) {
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
    if (updatePreview && this.quickLookOpen && this.selectedPaths.size === 0 && item.type === "file") {
      void this.updateQuickLook(getFileByPath(this.app, item.path));
    }
    this.scrollFocusedIntoView();
  }
  // [ID 6.5.92 / 6.5.93] Flow · Horizontal 가로 열 시작선 정렬 & 마우스 휠 1열 스텝 유틸리티
  // -> 트랙패드 스와이프는 CSS Scroll Snap이 0ms로 처리하고, 마우스 휠·Shift+휠·편집기 열림·키보드 이동은 정확한 열 시작선(k * pitch)에 맞춤.
  getHorizontalColumnMetrics() {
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
  stepHorizontalColumnByWheel(delta) {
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
    if (delta > 0 && this.wheelColAccum < 0 || delta < 0 && this.wheelColAccum > 0) {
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
    const baseScroll = this.wheelTargetScroll !== null && now < this.wheelTargetValidUntil ? this.wheelTargetScroll : this.canvasEl.scrollLeft;
    const curCol = Math.round(baseScroll / metrics.pitch);
    let targetScroll;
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
  snapCanvasToNearestColumn(smooth) {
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
  isQuickEditSnapActive() {
    return this.quickLookOpen && this.isQuickEditLeafAlive();
  }
  scheduleAlignAfterResize() {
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
  alignHorizontalColumnForElement(el, options = {}) {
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
    let targetCol;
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
  scrollFocusedIntoView(options = {}) {
    window.requestAnimationFrame(() => {
      const isCarrying = this.carryPaths.length > 0;
      const activeCardIdx = isCarrying ? this.carryCardIndex : this.focusedCardIndex;
      const mode = this.plugin.settings.gridCols;
      const useColumnSnap = options.forceColumnSnap || this.isQuickEditSnapActive();
      if (mode === "horizontal") {
        const activeCardEl = this.gridEl.querySelector(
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
        const focusTarget = this.gridEl.querySelector(".fb-row.is-carry-target") || this.gridEl.querySelector(".fb-row.is-focused") || this.gridEl.querySelector(".fb-card-header.is-header-focused") || this.gridEl.querySelector(`.fb-card[data-card-index="${activeCardIdx}"]`);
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
        const activeCardEl = this.gridEl.querySelector(
          `.fb-card[data-card-index="${activeCardIdx}"]`
        );
        if (activeCardEl) {
          activeCardEl.scrollIntoView({ block: "nearest", inline: "nearest" });
        }
      }
      const rowEl = this.gridEl.querySelector(".fb-row.is-carry-target") || this.gridEl.querySelector(".fb-row.is-focused");
      if (rowEl) {
        rowEl.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    });
  }
  selectRangeInCard(cardIdx, anchorIdx, targetIdx) {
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
    this.ensureFlowWindowIncludes(cardIdx, safeTarget);
    this.syncFocusAndSelectionDOM();
    this.renderSelectionBar();
    this.scrollFocusedIntoView();
  }
  handleFileClick(e, path, cardIdx, itemIdx) {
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
    this.focusCardItem(cardIdx, itemIdx, { clearSelection: true, updatePreview: true });
  }
  // [ID 6.5.8] 노트 열기 (미리보기 분할창 우선 정리 · 핀 고정 시 옆 비고정 탭 재사용 / 미고정 시 동일 탭 히스토리 보존)
  // [ID 6.5.83 / 6.8] Quick Edit 동일 파일 승격 시 커서·스크롤 복원 + 미등록 텍스트 파일 내장 편집창 + 미지원 바이너리 외부 앱 차단
  async openFile(file, forceNewTab = false) {
    const strategy = resolveFileOpenStrategy(this.app, file);
    if (strategy === "unsupported") {
      new import_obsidian7.Notice(i18n.unsupportedFileNotice(file.extension));
      return;
    }
    let savedEditorState = null;
    let savedPlainTextSnap = null;
    if (this.isQuickEditLeafAlive() && this.quickEditLeaf?.view instanceof import_obsidian7.MarkdownView) {
      const qView = this.quickEditLeaf.view;
      if (qView.file?.path === file.path) {
        const mode = qView.getMode() === "preview" ? "preview" : "source";
        savedEditorState = {
          mode,
          cursor: qView.editor ? qView.editor.getCursor() : void 0,
          scroll: qView.editor ? qView.editor.getScrollInfo() : void 0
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
    let targetLeaf;
    if (forceNewTab || this.plugin.settings.openBehavior === "new-tab") {
      targetLeaf = this.app.workspace.getLeaf("tab");
    } else if (this.isLeafPinned()) {
      const unpinned = this.app.workspace.getLeaf(false);
      targetLeaf = unpinned && unpinned !== this.leaf && unpinned !== this.quickEditLeaf ? unpinned : this.app.workspace.getLeaf("tab");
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
      state: file.extension === "md" && savedEditorState ? { mode: savedEditorState.mode } : void 0
    });
    if (savedEditorState && savedEditorState.mode === "source") {
      const applyCursorAndScroll = () => {
        if (!(targetLeaf.view instanceof import_obsidian7.MarkdownView) || !targetLeaf.view.editor) return;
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
  navigateToFolder(folderPath, focusChildFolderPath) {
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
  enterInlineSubfolderLevel(subfolderPath) {
    this.navigateToFolder(subfolderPath);
  }
  goUp() {
    if (!this.currentFolderPath) return;
    const current = getFolderByPath(this.app, this.currentFolderPath);
    const parentPath = normalizeFolderRef(current?.parent);
    this.navigateToFolder(parentPath);
  }
  // =========================================================
  // [ID 6.5.21] Cmd/Ctrl + 방향키 들고 이동 (파일 + 폴더 지원 · 현재 위치 기준 바로 위/아래 폴더 타겟팅)
  // -> 위/아래 키 첫 입력 시 카드 최상단부터 다시 내려가지 않고, 현재 포커싱 위치 바로 위/아래 폴더로 즉시 점프함.
  // =========================================================
  isInvalidDropDest(destPath, movingPaths) {
    const normDest = normalizeFolderStr(destPath);
    return movingPaths.some((src) => {
      const normSrc = normalizeFolderStr(src);
      if (!normSrc) return true;
      return normDest === normSrc || normDest.startsWith(`${normSrc}/`);
    });
  }
  resolveCarrySourcePaths() {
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
  isAllSourcesAlreadyInFolder(destPath) {
    const normDest = normalizeFolderStr(destPath);
    if (this.carryPaths.length === 0) return false;
    return this.carryPaths.every((p) => {
      const abs = this.app.vault.getAbstractFileByPath(p);
      return abs?.parent ? normalizeFolderRef(abs.parent) === normDest : false;
    });
  }
  getValidFolderTargetsInCard(card) {
    if (card.isRecentCard) return [];
    const targets = [];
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
  beginOrStepCarry(direction) {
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
        const excludePath = justStarted ? normalizeFolderStr(this.renderedCards[this.focusedCardIndex]?.folderPath) : this.carryTargetFolderPath !== null ? normalizeFolderStr(this.carryTargetFolderPath) : null;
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
      const allTargets = [];
      this.renderedCards.forEach((card, cardIdx) => {
        for (const t of this.getValidFolderTargetsInCard(card)) {
          allTargets.push({ cardIdx, path: t.path, pos: t.pos });
        }
      });
      if (allTargets.length === 0) return;
      let chosen = null;
      if (justStarted) {
        const originCard = this.focusedCardIndex;
        const originPos = this.focusedItemKey === CARD_HEADER_KEY ? -1 : this.findFocusedCardAndIndex().itemIndex;
        const nonSameParent = (t) => !this.isAllSourcesAlreadyInFolder(t.path);
        const candidates = allTargets.filter(nonSameParent);
        const pool = candidates.length > 0 ? candidates : allTargets;
        if (direction === "up") {
          const before = pool.filter(
            (t) => t.cardIdx < originCard || t.cardIdx === originCard && t.pos < originPos
          );
          chosen = before.length > 0 ? before[before.length - 1] : pool[pool.length - 1];
        } else {
          const after = pool.filter(
            (t) => t.cardIdx > originCard || t.cardIdx === originCard && t.pos > originPos
          );
          chosen = after.length > 0 ? after[0] : pool[0];
        }
      } else {
        const curFlatIdx = allTargets.findIndex(
          (t) => t.cardIdx === this.carryCardIndex && t.path === this.carryTargetFolderPath
        );
        const delta = direction === "down" ? 1 : -1;
        const nextFlatIdx = curFlatIdx === -1 ? 0 : (curFlatIdx + delta + allTargets.length) % allTargets.length;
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
      const card = this.renderedCards[this.carryCardIndex];
      if (!card) return;
      const targets = this.getValidFolderTargetsInCard(card);
      if (targets.length === 0) return;
      const stepToVerticalNeighborCard = (dir) => {
        let probeIdx = this.carryCardIndex;
        for (let guard = 0; guard < this.renderedCards.length; guard++) {
          const neighborIdx = this.findVerticalNeighborCard(probeIdx, dir);
          if (neighborIdx < 0) break;
          const neighborTargets = this.getValidFolderTargetsInCard(this.renderedCards[neighborIdx]);
          if (neighborTargets.length > 0) {
            this.carryCardIndex = neighborIdx;
            this.carryTargetFolderPath = dir === "up" ? neighborTargets[neighborTargets.length - 1].path : neighborTargets[0].path;
            return true;
          }
          probeIdx = neighborIdx;
        }
        return false;
      };
      if (justStarted) {
        const originPos = this.focusedItemKey === CARD_HEADER_KEY ? -1 : this.findFocusedCardAndIndex().itemIndex;
        const filtered = targets.filter((t) => !this.isAllSourcesAlreadyInFolder(t.path));
        if (direction === "up") {
          const above = filtered.filter((t) => t.pos < originPos);
          if (above.length > 0) {
            this.carryTargetFolderPath = above[above.length - 1].path;
          } else if (!stepToVerticalNeighborCard("up")) {
            this.carryTargetFolderPath = filtered.length > 0 ? filtered[filtered.length - 1].path : targets[targets.length - 1].path;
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
    if (direction === "up" || direction === "down") {
      const targetEl = this.gridEl.querySelector(
        `.fb-row[data-card-index="${this.carryCardIndex}"][data-drop-folder="${CSS.escape(this.carryTargetFolderPath || "")}"]`
      ) || this.gridEl.querySelector(
        `.fb-card[data-card-index="${this.carryCardIndex}"] .fb-card-header`
      ) || this.gridEl.querySelector(`.fb-card[data-card-index="${this.carryCardIndex}"]`);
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
  commitCarryMode() {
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
  cancelCarryMode() {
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
  promptCreateNote(explicitFolderPath) {
    const targetFolderPath = explicitFolderPath !== void 0 ? normalizeFolderStr(explicitFolderPath) : this.getFocusedTargetFolderPath();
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
        const fullPath = (0, import_obsidian7.normalizePath)(targetFolderPath ? `${targetFolderPath}/${cleanName}` : cleanName);
        if (this.app.vault.getAbstractFileByPath(fullPath)) {
          new import_obsidian7.Notice(i18n.fileAlreadyExists());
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
          new import_obsidian7.Notice(i18n.createNoteFailed(err instanceof Error ? err.message : String(err)));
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
  promptCreateFolder(explicitFolderPath) {
    const targetFolderPath = explicitFolderPath !== void 0 ? normalizeFolderStr(explicitFolderPath) : this.getFocusedTargetFolderPath();
    const destLabel = targetFolderPath || this.app.vault.getName();
    this.isSubModalOpen = true;
    this.syncScopeState();
    const modal = new NamePromptModal(this.app, {
      title: i18n.newFolder(),
      placeholder: i18n.folderNamePlaceholder(),
      destinationLabel: destLabel,
      confirmLabel: i18n.create(),
      onSubmit: async (rawName) => {
        const fullPath = (0, import_obsidian7.normalizePath)(targetFolderPath ? `${targetFolderPath}/${rawName}` : rawName);
        if (this.app.vault.getAbstractFileByPath(fullPath)) {
          new import_obsidian7.Notice(i18n.folderAlreadyExists());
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
          new import_obsidian7.Notice(i18n.createFolderFailed(err instanceof Error ? err.message : String(err)));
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
  startInlineRename(target) {
    if (target instanceof import_obsidian7.TFolder && target.isRoot()) return;
    if (this.isInlineRenaming) return;
    const targetPath = target.path;
    let hostEl = null;
    let titleEl = null;
    let isCardHeader = false;
    const rows = Array.from(this.gridEl.querySelectorAll(".fb-row"));
    const matchedRow = rows.find((el) => Number(el.dataset.cardIndex) === this.focusedCardIndex && el.dataset.path === targetPath) ?? rows.find((el) => el.dataset.path === targetPath);
    if (matchedRow) {
      hostEl = matchedRow;
      titleEl = matchedRow.querySelector(".tree-item-inner");
    }
    if (!titleEl && target instanceof import_obsidian7.TFolder) {
      const cards = Array.from(this.gridEl.querySelectorAll(".fb-card:not(.is-root-card)"));
      const matchedCard = cards.find((el) => normalizeFolderStr(el.dataset.dropFolder) === normalizeFolderStr(targetPath));
      if (matchedCard) {
        hostEl = matchedCard.querySelector(".fb-card-header");
        titleEl = matchedCard.querySelector(".fb-card-title");
        isCardHeader = true;
      }
    }
    if (!hostEl || !titleEl) {
      this.promptRenameModalFallback(target);
      return;
    }
    const isMd = target instanceof import_obsidian7.TFile && target.extension === "md";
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
        new import_obsidian7.Notice(i18n.invalidNameChars());
        return;
      }
      const finalName = isMd && !rawName.endsWith(".md") ? `${rawName}.md` : rawName;
      const parentPath = normalizeFolderRef(target.parent);
      const destPath = (0, import_obsidian7.normalizePath)(parentPath ? `${parentPath}/${finalName}` : finalName);
      if (destPath === target.path) return;
      if (this.app.vault.getAbstractFileByPath(destPath)) {
        new import_obsidian7.Notice(i18n.sameNameExists());
        return;
      }
      try {
        await this.app.fileManager.renameFile(target, destPath);
        if (!isCardHeader) {
          this.focusedItemKey = target instanceof import_obsidian7.TFolder ? `folder:${destPath}` : `file:${destPath}`;
        }
        this.renderAll();
        this.scrollFocusedIntoView();
      } catch (err) {
        new import_obsidian7.Notice(i18n.renameFailed(err instanceof Error ? err.message : String(err)));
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
  promptRename(target) {
    this.startInlineRename(target);
  }
  promptRenameModalFallback(target) {
    const isMd = target instanceof import_obsidian7.TFile && target.extension === "md";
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
        const destPath = (0, import_obsidian7.normalizePath)(parentPath ? `${parentPath}/${finalName}` : finalName);
        if (destPath === target.path) return;
        if (this.app.vault.getAbstractFileByPath(destPath)) {
          new import_obsidian7.Notice(i18n.sameNameExists());
          return;
        }
        try {
          await this.app.fileManager.renameFile(target, destPath);
          this.renderAll();
        } catch (err) {
          new import_obsidian7.Notice(i18n.renameFailed(err instanceof Error ? err.message : String(err)));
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
  getFocusedAbstractTarget() {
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
  renameFocusedItem() {
    const target = this.getFocusedAbstractTarget();
    if (!target || target instanceof import_obsidian7.TFolder && target.isRoot()) return;
    this.promptRename(target);
  }
  async deleteFocusedOrSelected() {
    const paths = this.resolveCarrySourcePaths();
    if (paths.length === 0) return;
    await this.deleteTargetPaths(paths);
  }
  // [ID 6.5.103] 단축키·우클릭 공용 다중 삭제 엔진 (상위 폴더 중복 제거 + 중간 재렌더 차단 + 청크 병렬 휴지통 이동)
  // -> Windows에서 개별 trashFile() 지연(>60ms)으로 인한 연쇄 renderAll() 버벅임과 직렬 대기 시간을 제거함.
  dedupeNestedDeleteTargets(rawPaths) {
    const uniquePaths = [...new Set(rawPaths.map((p) => normalizeFolderStr(p)).filter(Boolean))];
    const resolved = [];
    for (const p of uniquePaths) {
      const af = this.app.vault.getAbstractFileByPath(p);
      if (!af || af instanceof import_obsidian7.TFolder && af.isRoot()) continue;
      resolved.push(af);
    }
    resolved.sort((a, b) => a.path.length - b.path.length);
    const effective = [];
    const folderPrefixes = [];
    for (const af of resolved) {
      const clean = normalizeFolderStr(af.path);
      if (folderPrefixes.some((prefix) => clean.startsWith(prefix))) {
        continue;
      }
      effective.push(af);
      if (af instanceof import_obsidian7.TFolder) {
        folderPrefixes.push(`${clean}/`);
      }
    }
    return effective;
  }
  async deleteTargetPaths(rawPaths) {
    if (this.isBatchDeleting) return;
    const targets = this.dedupeNestedDeleteTargets(rawPaths);
    if (targets.length === 0) return;
    this.isBatchDeleting = true;
    this.suppressVaultRefresh = true;
    if (this.refreshTimer !== null) {
      window.clearTimeout(this.refreshTimer);
      this.refreshTimer = null;
    }
    const succeededPaths = [];
    const succeededFolderPrefixes = [];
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
            if (res.value instanceof import_obsidian7.TFolder && clean) {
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
      new import_obsidian7.Notice(i18n.trashedItems(succeededPaths.length));
      this.renderAll();
    } else if (firstErrorMessage) {
      new import_obsidian7.Notice(i18n.deleteFailed(firstErrorMessage));
    }
  }
  selectAllInFocusedCard() {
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
  buildUniqueCopyPath(destFolderPath, item, forceSuffix) {
    const isFile = item instanceof import_obsidian7.TFile;
    const base = isFile ? item.basename : item.name;
    const ext = isFile && item.extension ? `.${item.extension}` : "";
    if (!forceSuffix) {
      const direct = (0, import_obsidian7.normalizePath)(destFolderPath ? `${destFolderPath}/${base}${ext}` : `${base}${ext}`);
      if (!this.app.vault.getAbstractFileByPath(direct)) return direct;
    }
    for (let n = 1; n < 1e3; n++) {
      const candidateName = `${base} ${n}${ext}`;
      const candidate = (0, import_obsidian7.normalizePath)(destFolderPath ? `${destFolderPath}/${candidateName}` : candidateName);
      if (!this.app.vault.getAbstractFileByPath(candidate)) return candidate;
    }
    return "";
  }
  async copyAbstractItem(source, destPath) {
    if (source instanceof import_obsidian7.TFile) {
      const data = await this.app.vault.readBinary(source);
      return await this.app.vault.createBinary(destPath, data);
    }
    await this.app.vault.createFolder(destPath);
    if (source instanceof import_obsidian7.TFolder) {
      for (const child of source.children) {
        const childDest = (0, import_obsidian7.normalizePath)(`${destPath}/${child.name}`);
        await this.copyAbstractItem(child, childDest);
      }
    }
    return this.app.vault.getAbstractFileByPath(destPath) || source;
  }
  copySelectedOrFocused() {
    const sources = this.resolveCarrySourcePaths();
    if (sources.length === 0) return false;
    this.clipboardMode = "copy";
    this.clipboardPaths = sources;
    this.syncFocusAndSelectionDOM();
    this.renderSelectionBar();
    this.renderCarryPill();
    return true;
  }
  cutSelectedOrFocused() {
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
  async pasteClipboardToFocusedFolder() {
    if (this.clipboardPaths.length === 0 || !this.clipboardMode) return;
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
    let copiedCount = 0;
    let firstCreatedKey = null;
    for (const srcPath of paths) {
      const target = this.app.vault.getAbstractFileByPath(srcPath);
      if (!target) continue;
      if (target instanceof import_obsidian7.TFolder && this.isInvalidDropDest(destFolderPath, [target.path])) {
        continue;
      }
      const destPath = this.buildUniqueCopyPath(destFolderPath, target, false);
      if (!destPath) continue;
      try {
        const created = await this.copyAbstractItem(target, destPath);
        if (!firstCreatedKey) {
          firstCreatedKey = created instanceof import_obsidian7.TFolder ? `folder:${created.path}` : `file:${created.path}`;
        }
        copiedCount++;
      } catch {
      }
    }
    if (copiedCount > 0) {
      this.selectedPaths.clear();
      this.selectionAnchorIndex = null;
      if (firstCreatedKey) this.focusedItemKey = firstCreatedKey;
      const destName = destFolderPath || this.app.vault.getName();
      new import_obsidian7.Notice(i18n.copiedItems(copiedCount, destName));
      this.renderAll();
      this.scrollFocusedIntoView();
    }
  }
  // [ID 6.5.104] 네이티브 탐색기 스타일 폴더 접기·펼치기 높이 슬라이드 + Flow 다단 튕김 방지 안전장치
  // -> 단일 열·적정 행 수에서는 임시 래퍼(.fb-slide-wrap) 또는 본문의 height/opacity를 145~170ms 슬라이드하고,
  // -> Flow 열 분리·초대형 폴더·일괄 펼침에서는 리플로우 없는 GPU 페이드 슬라이드로 자동 폴백하며 연타 시 즉시 취소함.
  prefersReducedMotion() {
    return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
  }
  cancelCardSlide(cardIdx) {
    const cleanup = this.activeSlideCleanups.get(cardIdx);
    if (!cleanup) return;
    this.activeSlideCleanups.delete(cardIdx);
    cleanup();
  }
  cancelAllCardSlides() {
    for (const cleanup of [...this.activeSlideCleanups.values()]) {
      cleanup();
    }
    this.activeSlideCleanups.clear();
  }
  playGpuReveal(el, durationMs = 135) {
    if (!el || typeof el.animate !== "function" || this.prefersReducedMotion()) return;
    el.animate(
      [
        { opacity: 0, transform: "translateY(-6px)" },
        { opacity: 1, transform: "translateY(0)" }
      ],
      { duration: durationMs, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }
    );
  }
  isFlowSingleColumn(rows) {
    if (rows.length <= 1) return true;
    const firstLeft = rows[0].getBoundingClientRect().left;
    const lastLeft = rows[rows.length - 1].getBoundingClientRect().left;
    return Math.abs(firstLeft - lastLeft) <= 12;
  }
  unwrapSlideContainer(wrap) {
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
  playBodyExpandSlide(cardEl, cardIdx, bodyEl, isFlowMode) {
    if (typeof bodyEl.animate !== "function" || this.prefersReducedMotion()) return;
    const rows = Array.from(bodyEl.querySelectorAll(".fb-row"));
    const rawHeight = bodyEl.scrollHeight;
    const canHeightSlide = rawHeight > 0 && rows.length <= SLIDE_MAX_ROWS && rawHeight <= SLIDE_MAX_FLOW_HEIGHT_PX && (!isFlowMode || this.isFlowSingleColumn(rows));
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
    const finalize = (cancelled) => {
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
  playSubfolderExpandSlide(cardEl, cardIdx, folderPath, isFlowMode) {
    if (this.prefersReducedMotion()) return;
    const descendants = this.findRenderedDescendantRows(cardIdx, folderPath);
    if (descendants.length === 0) return;
    const parent = descendants[0].parentElement;
    const contiguous = Boolean(parent) && descendants.every((r) => r.parentElement === parent);
    const canTryHeightSlide = contiguous && descendants.length <= SLIDE_MAX_ROWS && (!isFlowMode || this.isFlowSingleColumn(descendants));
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
    if (rawHeight <= 0 || typeof wrap.animate !== "function" || isFlowMode && rawHeight > SLIDE_MAX_FLOW_HEIGHT_PX) {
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
    const finalize = (cancelled) => {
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
  playFlowSectionCollapseSlide(cardIdx, folderPath) {
    if (this.prefersReducedMotion()) return false;
    const cardModel = this.renderedCards[cardIdx];
    const cardEl = this.gridEl.querySelector(`.fb-card[data-card-index="${cardIdx}"]`);
    if (!cardModel || !cardEl) return false;
    const prevBody = cardEl.querySelector(".fb-card-body");
    if (!prevBody || typeof prevBody.animate !== "function") return false;
    const rows = Array.from(prevBody.querySelectorAll(".fb-row"));
    const rawHeight = prevBody.scrollHeight;
    if (rawHeight <= 0) return false;
    const canHeightSlide = rawHeight <= SLIDE_MAX_FLOW_HEIGHT_PX && rows.length <= SLIDE_MAX_ROWS && this.isFlowSingleColumn(rows);
    const cs = window.getComputedStyle(prevBody);
    const padTop = cs.paddingTop || "0px";
    const padBottom = cs.paddingBottom || "0px";
    this.cancelCardSlide(cardIdx);
    cardModel.isCollapsedSection = true;
    cardModel.items = [];
    if (this.focusedCardIndex === cardIdx) {
      this.focusedItemKey = CARD_HEADER_KEY;
    }
    cardEl.querySelector(".fb-section-caret")?.addClass("is-collapsed");
    if (!cardModel.isRootCard && !cardModel.isRecentCard) {
      const hdrIcon = cardEl.querySelector(".fb-card-header .fb-native-icon");
      const hdrTitle = cardEl.querySelector(".fb-card-header .fb-card-title");
      if (hdrIcon && hdrTitle) {
        applyNativeDecoration(this.app, cardModel.folderPath, hdrIcon, hdrTitle, "folder", false);
      }
    }
    cardEl.querySelector(".fb-flow-scroll-footer")?.remove();
    prevBody.addClass("is-sliding");
    prevBody.addClass("is-collapsing");
    this.syncFocusAndSelectionDOM();
    let settled = false;
    const anim = canHeightSlide ? prevBody.animate(
      [
        { height: `${rawHeight}px`, paddingTop: padTop, paddingBottom: padBottom, opacity: 1 },
        { offset: 0.65, opacity: 0.78 },
        { height: "0px", paddingTop: "0px", paddingBottom: "0px", opacity: 0 }
      ],
      { duration: SLIDE_COLLAPSE_DURATION_MS, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", fill: "forwards" }
    ) : prevBody.animate(
      [
        { opacity: 1, transform: "translateY(0)" },
        { opacity: 0, transform: "translateY(-5px)" }
      ],
      { duration: SLIDE_FALLBACK_DURATION_MS, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", fill: "forwards" }
    );
    const finalize = (cancelled) => {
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
    return true;
  }
  playSubfolderCollapseSlide(cardIdx, folderPath) {
    if (this.prefersReducedMotion()) return false;
    const cardEl = this.gridEl.querySelector(`.fb-card[data-card-index="${cardIdx}"]`);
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
    const canHeightSlide = descendants.length <= SLIDE_MAX_ROWS && (!isFlowMode || rawHeight <= SLIDE_MAX_FLOW_HEIGHT_PX && this.isFlowSingleColumn(descendants));
    const cardModel = this.renderedCards[cardIdx];
    const prefix = `${folderPath}/`;
    if (cardModel) {
      cardModel.items = cardModel.items.filter((it) => !it.path.startsWith(prefix)).map((it) => it.type === "folder" && it.path === folderPath ? { ...it, expanded: false } : it);
      if (this.focusedCardIndex === cardIdx && this.focusedItemKey) {
        const focusedPath = this.focusedItemKey.startsWith("folder:") ? this.focusedItemKey.slice(7) : extractFilePathFromKey(this.focusedItemKey) || "";
        if (focusedPath.startsWith(prefix)) {
          this.focusedItemKey = `folder:${folderPath}`;
        }
      }
    }
    const folderRow = Array.from(cardEl.querySelectorAll(".fb-row.nav-folder-title")).find(
      (el) => el.dataset.path === folderPath
    );
    if (folderRow) {
      folderRow.querySelector(".collapse-icon")?.addClass("is-collapsed");
      const fIcon = folderRow.querySelector(".fb-native-icon");
      const fTitle = folderRow.querySelector(".nav-folder-title-content");
      if (fIcon && fTitle) {
        applyNativeDecoration(this.app, folderPath, fIcon, fTitle, "folder", false);
      }
    }
    this.syncFocusAndSelectionDOM();
    const startHeight = isFlowMode ? rawHeight : Math.min(rawHeight, SLIDE_MAX_VISUAL_HEIGHT_PX);
    let settled = false;
    const anim = canHeightSlide ? wrap.animate(
      [
        { height: `${startHeight}px`, opacity: 1 },
        { offset: 0.65, opacity: 0.78 },
        { height: "0px", opacity: 0 }
      ],
      { duration: SLIDE_COLLAPSE_DURATION_MS, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", fill: "forwards" }
    ) : wrap.animate(
      [
        { opacity: 1, transform: "translateY(0)" },
        { opacity: 0, transform: "translateY(-5px)" }
      ],
      { duration: SLIDE_FALLBACK_DURATION_MS, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", fill: "forwards" }
    );
    const finalize = (cancelled) => {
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
  findRenderedDescendantRows(cardIdx, folderPath) {
    const prefix = `${folderPath}/`;
    const cardEl = this.gridEl.querySelector(`.fb-card[data-card-index="${cardIdx}"]`);
    if (!cardEl) return [];
    return Array.from(cardEl.querySelectorAll(".fb-row")).filter((el) => {
      const p = el.dataset.path || "";
      return p.startsWith(prefix);
    });
  }
  patchCardInPlace(cardIdx, options = {}) {
    this.cancelCardSlide(cardIdx);
    const cardModel = this.renderedCards[cardIdx];
    const cardEl = this.gridEl.querySelector(`.fb-card[data-card-index="${cardIdx}"]`);
    if (!cardModel || !cardEl) {
      this.renderGridAndHeader();
      return;
    }
    const isFlowMode = this.plugin.settings.gridCols === "flow";
    const q = this.searchQuery.trim().toLowerCase();
    const sectionKey = this.getCardOrderKey(cardModel);
    const isCollapsed = isFlowMode && !cardModel.isRootCard && !q && this.plugin.isFlowSectionCollapsed(sectionKey);
    cardModel.isCollapsedSection = isCollapsed;
    const nextItems = [];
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
    const prevBody = cardEl.querySelector(".fb-card-body");
    const prevScrollTop = prevBody ? prevBody.scrollTop : 0;
    prevBody?.remove();
    cardEl.querySelector(".fb-flow-scroll-footer")?.remove();
    cardEl.toggleClass("is-section-collapsed", isCollapsed);
    cardEl.querySelector(".fb-section-caret")?.toggleClass("is-collapsed", isCollapsed);
    if (!cardModel.isRootCard && !cardModel.isRecentCard) {
      const hdrIcon = cardEl.querySelector(".fb-card-header .fb-native-icon");
      const hdrTitle = cardEl.querySelector(".fb-card-header .fb-card-title");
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
    const countEl = cardEl.querySelector(".fb-count");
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
      const newFooter = cardEl.querySelector(".fb-flow-scroll-footer");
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
  toggleFlowSectionInPlace(cardIdx, folderPath) {
    const willExpand = this.plugin.isFlowSectionCollapsed(folderPath);
    void this.plugin.toggleFlowSectionCollapsed(folderPath);
    if (!willExpand && this.playFlowSectionCollapseSlide(cardIdx, folderPath)) {
      return;
    }
    this.patchCardInPlace(cardIdx, { animateBody: willExpand });
  }
  toggleInlineSubfolderInPlace(cardIdx, folderPath) {
    const willExpand = !this.plugin.isFolderExpanded(folderPath);
    void this.plugin.toggleFolderExpanded(folderPath);
    if (!willExpand && this.playSubfolderCollapseSlide(cardIdx, folderPath)) {
      return;
    }
    this.patchCardInPlace(cardIdx, { animateSubfolderPath: willExpand ? folderPath : void 0 });
  }
  // [ID 6.5.51] 포커스 레벨 맞춤형 [ / ] 접기·펼치기 (부분 카드 갱신으로 화살표 깜박임 0)
  // -> 직속 영역에 포커스가 있으면 보드 전체를 일괄 접기/펼치기하고,
  // -> 특정 폴더 카드나 하위 폴더 내부에 포커스가 있으면 해당 폴더 스코프의 하위 폴더들만 레벨에 맞게 접고 펼침.
  setAllSubfoldersExpanded(expanded) {
    const collectAllSubfolders = (folder, out) => {
      for (const child of folder.children) {
        if (child instanceof import_obsidian7.TFolder) {
          const p = normalizeFolderRef(child);
          if (p) out.push(p);
          collectAllSubfolders(child, out);
        }
      }
    };
    const isFlowMode = this.plugin.settings.gridCols === "flow";
    const curCard = this.renderedCards[this.focusedCardIndex];
    if (!curCard || curCard.isRootCard || curCard.isRecentCard) {
      const folderPaths = [];
      const sectionPaths = [];
      const prevCollapsedIdx = /* @__PURE__ */ new Set();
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
    const cardIdx = this.focusedCardIndex;
    const targetFolderPath = this.getFocusedTargetFolderPath();
    const targetFolder = getFolderByPath(this.app, targetFolderPath);
    const isCardRootScope = targetFolderPath === curCard.folderPath;
    const subfolders = [];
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
        animateSubfolderPath: !wasSectionCollapsed && hasNewlyExpanding ? targetFolderPath : void 0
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
  jumpToCardByIndex(cardIdx) {
    if (cardIdx < 0 || cardIdx >= this.renderedCards.length) return;
    const targetCard = this.renderedCards[cardIdx];
    const firstFileIdx = targetCard.items.findIndex((it) => it.type === "file");
    this.focusCardItem(cardIdx, firstFileIdx >= 0 ? firstFileIdx : 0, {
      clearSelection: true,
      updatePreview: true
    });
  }
  triageToCardByIndex(cardIdx) {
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
  handleCardDragStart(e, folderPath, title) {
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
  clearReorderHighlight() {
    if (this.reorderTargetEl) {
      this.reorderTargetEl.removeClass("is-reorder-before", "is-reorder-after");
      this.reorderTargetEl = null;
    }
  }
  async applyFolderCardReorder(sourceKey, targetKey, position) {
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
  getFolderRecursiveStats(folder) {
    let count = 0;
    let latestMtime = 0;
    const walk = (f) => {
      for (const child of f.children) {
        if (child instanceof import_obsidian7.TFile) {
          count += 1;
          if (child.stat.mtime > latestMtime) latestMtime = child.stat.mtime;
        } else if (child instanceof import_obsidian7.TFolder) {
          count += 1;
          walk(child);
        }
      }
    };
    walk(folder);
    return { count, latestMtime };
  }
  pickAvailableIcon(candidates, fallback = "list") {
    for (const id of candidates) {
      if ((0, import_obsidian7.getIcon)(id)) return id;
    }
    return fallback;
  }
  openFolderSortMenu(anchorEl) {
    const menu = new import_obsidian7.Menu();
    menu.addItem(
      (item) => item.setTitle(i18n.sortFolderNameAsc()).setIcon(this.pickAvailableIcon(["arrow-down-az", "arrow-down-a-z", "sort-asc", "arrow-down"])).onClick(() => {
        void this.applyOneShotFolderSort("name-asc");
      })
    );
    menu.addItem(
      (item) => item.setTitle(i18n.sortFolderNameDesc()).setIcon(this.pickAvailableIcon(["arrow-up-za", "arrow-up-z-a", "sort-desc", "arrow-up"])).onClick(() => {
        void this.applyOneShotFolderSort("name-desc");
      })
    );
    menu.addItem(
      (item) => item.setTitle(i18n.sortFolderCountDesc()).setIcon(this.pickAvailableIcon(["arrow-down-wide-narrow", "bar-chart-2", "list-ordered", "hash"])).onClick(() => {
        void this.applyOneShotFolderSort("count-desc");
      })
    );
    menu.addItem(
      (item) => item.setTitle(i18n.sortFolderMtimeDesc()).setIcon(this.pickAvailableIcon(["clock", "history"])).onClick(() => {
        void this.applyOneShotFolderSort("mtime-desc");
      })
    );
    const rect = anchorEl.getBoundingClientRect();
    menu.showAtPosition({ x: Math.round(rect.left), y: Math.round(rect.bottom + 4) });
  }
  // [ID 6.5.90] 현재 화면 카드 크기 일괄 적용 드롭다운 메뉴 (Flow · Vertical · Horizontal 모드 자동 적응)
  // -> 실수로 전체 볼트를 덮어쓰지 않도록 현재 화면 카드에만 적용하며, 직전 스냅샷을 undoStack에 저장해 Cmd+Z 복원을 지원함.
  openBatchCardSizeMenu(anchorEl) {
    const menu = new import_obsidian7.Menu();
    const mode = this.plugin.settings.gridCols;
    const cards = this.renderedCards;
    const hasCards = cards.length > 0;
    if (mode === "flow") {
      const flowOptions = [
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
        const isAllMatch = hasCards && cards.every((c) => {
          const cfg = this.plugin.getFlowWindowConfig(this.getFlowWindowKey(c));
          return cfg.preset === opt.spec;
        });
        menu.addItem(
          (item) => item.setTitle(opt.title).setIcon(opt.icon).setChecked(isAllMatch).setDisabled(!hasCards).onClick(() => {
            void this.applyBatchFlowCardSize(opt.spec, opt.shortLabel);
          })
        );
      }
    } else {
      const gridMode = mode;
      const allowedUnits = this.getAllowedCardRowUnits(this.getCardGridAvailHeight());
      const allAutoDefault = hasCards && cards.every((c) => this.plugin.getCardRowUnits(gridMode, this.getCardOrderKey(c)) === null);
      for (const units of allowedUnits) {
        const label = this.formatCardRowUnitsLabel(units);
        const isAllMatch = hasCards && cards.every((c) => this.plugin.getCardRowUnits(gridMode, this.getCardOrderKey(c)) === units);
        const icon = units <= 4 ? this.pickAvailableIcon(["minimize-2", "chevrons-down-up"]) : units <= 6 ? this.pickAvailableIcon(["equal", "minus", "rows-2"]) : this.pickAvailableIcon(["maximize-2", "chevrons-up-down"]);
        menu.addItem(
          (item) => item.setTitle(label).setIcon(icon).setChecked(isAllMatch).setDisabled(!hasCards).onClick(() => {
            void this.applyBatchGridCardSize(gridMode, units, label);
          })
        );
      }
      menu.addSeparator();
      menu.addItem(
        (item) => item.setTitle(i18n.batchGridSizeAuto()).setIcon("rotate-ccw").setChecked(allAutoDefault).setDisabled(!hasCards).onClick(() => {
          void this.applyBatchGridCardSize(gridMode, null, i18n.batchGridSizeAutoShort());
        })
      );
    }
    const rect = anchorEl.getBoundingClientRect();
    menu.showAtPosition({ x: Math.round(rect.left), y: Math.round(rect.bottom + 4) });
  }
  async applyBatchFlowCardSize(spec, label) {
    const cards = this.renderedCards;
    if (cards.length === 0) return;
    const changedUndoEntries = [];
    const batchUpdates = [];
    for (const card of cards) {
      const key = this.getFlowWindowKey(card);
      const curCfg = this.plugin.getFlowWindowConfig(key);
      const nextCfg = {
        preset: spec,
        locked: spec === "inf" ? false : Boolean(curCfg.locked)
      };
      if (!areFlowWindowSizeConfigsEqual(curCfg, nextCfg)) {
        const rawPrev = this.plugin.settings.flowWindowSizes[key];
        const prevSnapshot = rawPrev && typeof rawPrev === "object" ? { ...rawPrev } : rawPrev;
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
    new import_obsidian7.Notice(i18n.batchCardSizeApplied(label, cards.length));
  }
  async applyBatchGridCardSize(gridMode, units, label) {
    const cards = this.renderedCards;
    if (cards.length === 0) return;
    const changedUndoEntries = [];
    const batchUpdates = [];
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
    new import_obsidian7.Notice(i18n.batchCardSizeApplied(label, cards.length));
  }
  async applyOneShotFolderSort(criterion) {
    const mode = this.plugin.settings.gridCols;
    const parentPath = this.currentFolderPath;
    if (criterion === "name-asc") {
      await this.plugin.clearFolderOrder(mode, parentPath);
      this.renderAll();
      return;
    }
    const currentFolder = parentPath ? getFolderByPath(this.app, parentPath) : this.app.vault.getRoot();
    if (!currentFolder) return;
    const childFolders = currentFolder.children.filter((c) => c instanceof import_obsidian7.TFolder);
    const hasRootFiles = currentFolder.children.some((c) => c instanceof import_obsidian7.TFile);
    const statsMap = /* @__PURE__ */ new Map();
    if (criterion === "count-desc" || criterion === "mtime-desc") {
      for (const f of childFolders) {
        statsMap.set(f.path, this.getFolderRecursiveStats(f));
      }
    }
    childFolders.sort((a, b) => {
      if (criterion === "name-desc") {
        return b.name.localeCompare(a.name, void 0, { numeric: true });
      }
      if (criterion === "count-desc") {
        const ca = statsMap.get(a.path)?.count ?? 0;
        const cb = statsMap.get(b.path)?.count ?? 0;
        if (cb !== ca) return cb - ca;
        return a.name.localeCompare(b.name, void 0, { numeric: true });
      }
      const ma = statsMap.get(a.path)?.latestMtime ?? 0;
      const mb = statsMap.get(b.path)?.latestMtime ?? 0;
      if (mb !== ma) return mb - ma;
      return a.name.localeCompare(b.name, void 0, { numeric: true });
    });
    const orderedKeys = [];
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
  async shiftFolderCardOrder(delta) {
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
  handleDragStart(e, path) {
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
    const label = firstItem ? firstItem instanceof import_obsidian7.TFile && firstItem.extension === "md" ? firstItem.basename : firstItem.name : path;
    const ghost = document.body.createDiv({
      cls: "fb-drag-ghost",
      text: this.activeDragPaths.length > 1 ? i18n.dragGhostMulti(label, this.activeDragPaths.length - 1) : label
    });
    e.dataTransfer.setDragImage(ghost, 12, 12);
    window.requestAnimationFrame(() => ghost.remove());
  }
  // [ID 6.5.102] 드롭 대상 정밀 해석 -> 하위 폴더 내부 파일 위에서도 해당 하위 폴더를 대상으로 인식하고, 카드 헤더/직속 파일/빈 공간은 카드로 인식
  resolveDropTarget(target) {
    if (!(target instanceof Element)) return null;
    const crumbEl = target.closest(".fb-crumb-btn[data-drop-folder]");
    if (crumbEl) {
      return { kind: "crumb", el: crumbEl, folderPath: normalizeFolderStr(crumbEl.getAttribute("data-drop-folder")) };
    }
    const cardEl = target.closest(".fb-card[data-drop-folder]");
    if (!cardEl) return null;
    const cardFolderPath = normalizeFolderStr(cardEl.getAttribute("data-drop-folder"));
    const rowEl = target.closest(".fb-row");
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
  clearPinReorderHighlight() {
    if (this.pinReorderTargetEl) {
      this.pinReorderTargetEl.removeClass("is-pin-reorder-before");
      this.pinReorderTargetEl.removeClass("is-pin-reorder-after");
      this.pinReorderTargetEl = null;
    }
  }
  clearSubfolderDropHighlight() {
    for (const row of this.highlightedSubfolderRows) {
      row.removeClass("is-drop-sub-single", "is-drop-sub-start", "is-drop-sub-mid", "is-drop-sub-end");
    }
    this.highlightedSubfolderRows = [];
    this.currentDropSubfolderKey = null;
  }
  setDropHighlight(el) {
    if (el !== null) {
      this.clearSubfolderDropHighlight();
    }
    if (this.currentDropEl === el) return;
    if (this.currentDropEl) this.currentDropEl.removeClass("is-drag-over");
    this.currentDropEl = el;
    if (this.currentDropEl) this.currentDropEl.addClass("is-drag-over");
  }
  setSubfolderDropHighlight(cardEl, folderPath, forceRefresh = false) {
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
    const matched = Array.from(cardEl.querySelectorAll(".fb-row")).filter((row) => {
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
  clearDragSpringTimer() {
    if (this.dragSpringTimer !== null) {
      window.clearTimeout(this.dragSpringTimer);
      this.dragSpringTimer = null;
    }
    this.dragSpringTargetKey = null;
  }
  updateDragSpringLoad(cardEl, folderRowEl, folderPath) {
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
      const liveCard = this.gridEl?.querySelector(`.fb-card[data-card-index="${cardIdx}"]`);
      if (liveCard) {
        this.setSubfolderDropHighlight(liveCard, folderPath, true);
      }
    }, 580);
  }
  // [ID 6.5.102] 드래그 중 카드 내부(Horizontal/Vertical 네이티브 + Flow 가상 윈도우) 및 전체 보드 캔버스 가장자리 자동 스크롤
  stopDragAutoScroll() {
    if (this.dragScrollRaf !== null) {
      window.cancelAnimationFrame(this.dragScrollRaf);
      this.dragScrollRaf = null;
    }
    this.dragScrollLastTs = 0;
    this.dragEdgeEnteredAt = 0;
    this.dragFlowStepAccum = 0;
    this.dragCardHoverEl = null;
  }
  ensureDragAutoScrollRunning() {
    if (this.dragScrollRaf !== null) return;
    this.dragScrollLastTs = performance.now();
    const step = (now) => {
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
  runDragAutoScrollFrame(now, dt) {
    if (!this.canvasEl) return;
    const x = this.dragPointerX;
    const y = this.dragPointerY;
    const mode = this.plugin.settings.gridCols;
    let inAnyEdge = false;
    let cardScrolledVertically = false;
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
              const rows = Array.from(cardEl.querySelectorAll(".fb-row"));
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
        const bodyEl = cardEl.querySelector(".fb-card-body");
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
                bodyEl.scrollTop = Math.max(0, Math.min(maxScroll, bodyEl.scrollTop + dir * speed * (dt / 1e3)));
              }
            }
          }
        }
      }
    }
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
            this.canvasEl.scrollLeft = Math.max(0, Math.min(maxLeft, this.canvasEl.scrollLeft + dir * speed * (dt / 1e3)));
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
            this.canvasEl.scrollTop = Math.max(0, Math.min(maxTop, this.canvasEl.scrollTop + dir * speed * (dt / 1e3)));
          }
        }
      }
    }
    if (!inAnyEdge) {
      this.dragEdgeEnteredAt = 0;
      this.dragFlowStepAccum = 0;
    }
  }
  handleDragOver(e) {
    if (this.draggingCardPath || this.activeDragPaths.length > 0) {
      this.dragPointerX = e.clientX;
      this.dragPointerY = e.clientY;
      this.dragCardHoverEl = e.target instanceof Element ? e.target.closest(".fb-card") : null;
      this.ensureDragAutoScrollRunning();
    }
    if (this.draggingCardPath) {
      const cardEl = e.target instanceof Element ? e.target.closest(".fb-card") : null;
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
      const pos = isFlow ? e.clientY < rect.top + rect.height / 2 ? "before" : "after" : e.clientX < rect.left + rect.width / 2 ? "before" : "after";
      if (this.reorderTargetEl !== cardEl || this.reorderPosition !== pos) {
        this.clearReorderHighlight();
        this.reorderTargetEl = cardEl;
        this.reorderPosition = pos;
        cardEl.addClass(pos === "before" ? "is-reorder-before" : "is-reorder-after");
      }
      return;
    }
    if (this.activeDragPaths.length === 0) return;
    if (this.activeDragPaths.length === 1) {
      const srcPath = this.activeDragPaths[0];
      if (this.plugin.isItemPinned(srcPath)) {
        const rowEl = e.target instanceof Element ? e.target.closest('.fb-row[data-pinned="true"]') : null;
        const targetPath = rowEl?.dataset.path || "";
        if (rowEl && targetPath && targetPath !== srcPath && getParentFolderPath(targetPath) === getParentFolderPath(srcPath)) {
          const rect = rowEl.getBoundingClientRect();
          const ratio = (e.clientY - rect.top) / Math.max(1, rect.height);
          const isFolderRow = rowEl.hasClass("nav-folder-title");
          let reorderPos = null;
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
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = "none";
      return;
    }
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
  handleDragLeave(e) {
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
  handleDrop(e) {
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
        const parsed = JSON.parse(e.dataTransfer.getData(DRAG_MIME) || "[]");
        paths = Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
      } catch {
        paths = [];
      }
    }
    if (paths.length > 0) {
      void this.moveFiles(paths, dropTarget.folderPath);
    }
    this.handleDragEnd();
  }
  handleDragEnd() {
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
  async moveFiles(sourcePaths, rawDestFolderPath) {
    const destFolderPath = normalizeFolderStr(rawDestFolderPath);
    const unique = [...new Set(sourcePaths)];
    const moves = [];
    let skipped = 0;
    let firstMovedType = "file";
    for (const srcPath of unique) {
      const target = this.app.vault.getAbstractFileByPath(srcPath);
      if (!target) continue;
      if (target instanceof import_obsidian7.TFolder && this.isInvalidDropDest(destFolderPath, [target.path])) {
        skipped++;
        continue;
      }
      const currentParent = normalizeFolderRef(target.parent);
      if (currentParent === destFolderPath) continue;
      const destPath = (0, import_obsidian7.normalizePath)(destFolderPath ? `${destFolderPath}/${target.name}` : target.name);
      if (this.app.vault.getAbstractFileByPath(destPath)) {
        skipped++;
        continue;
      }
      try {
        await this.app.fileManager.renameFile(target, destPath);
        if (moves.length === 0) {
          firstMovedType = target instanceof import_obsidian7.TFolder ? "folder" : "file";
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
      new import_obsidian7.Notice(i18n.movedItems(moves.length, destName));
      this.renderAll();
      this.scrollFocusedIntoView();
    } else if (skipped > 0) {
      new import_obsidian7.Notice(i18n.moveFailedConflict());
    } else {
      this.syncFocusAndSelectionDOM();
    }
  }
  // [ID 6.5.82 / 6.5.90] 통합 실행 취소 (Cmd/Ctrl+Z) -> 파일 이동 · 형광펜/굵게 스타일 · 카드 크기 일괄 변경을 시간 역순으로 복원
  async undoLastMove() {
    const entry = this.undoStack.pop();
    if (!entry) return;
    if (entry.kind === "pin") {
      await this.plugin.restorePinnedItems(entry.prevPinnedItems);
      this.renderAll();
      new import_obsidian7.Notice(i18n.undidPin());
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
      new import_obsidian7.Notice(i18n.undidCardSize(entry.entries.length));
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
      new import_obsidian7.Notice(i18n.undidCardSize(entry.entries.length));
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
      new import_obsidian7.Notice(i18n.undidStyle(entry.items.length));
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
      }
    }
    if (restored > 0) {
      new import_obsidian7.Notice(i18n.undidMove(restored));
      this.renderAll();
    }
  }
  // =========================================================
  // 키보드 2D 탐색 · Shift 다중 선택 · Option 들고 이동 · Cmd 점프 & X/V
  // =========================================================
  // [ID 6.5.99] 설정창·모달·메뉴 열림 또는 보드 바깥 DOM 포커스 시 키보드 이벤트 누수 원천 차단
  isEventTargetOutsideBoard(target) {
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
  isViewActive(evt) {
    if (this.isSubModalOpen || this.isInlineRenaming) return false;
    if (this.isModalOrOverlayOpen()) return false;
    if (this.isEventTargetOutsideBoard(evt?.target ?? null)) return false;
    return this.app.workspace.getActiveViewOfType(_FolderBoardView) === this;
  }
  // [ID 6.5.24] Vertical · Horizontal · Flow 모드에서 동일 열의 바로 위·아래 카드/섹션 탐색
  // -> getBoundingClientRect() 화면 좌표를 사용해 세로·가로 스크롤 그리드 양쪽에서 동일 열 카드만 정확히 매칭함.
  findVerticalNeighborCard(cardIdx, direction) {
    if (this.plugin.settings.verticalEdgeBehavior !== "adaptive") return -1;
    if (this.plugin.settings.gridCols === "flow") {
      const next = cardIdx + (direction === "down" ? 1 : -1);
      return next >= 0 && next < this.renderedCards.length ? next : -1;
    }
    const cardEls = Array.from(this.gridEl.querySelectorAll(".fb-card"));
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
  findCardHorizontalNeighbor(cardIdx, direction) {
    const cardEls = Array.from(this.gridEl.querySelectorAll(".fb-card"));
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
      if (colDist < bestColDist - colThreshold || Math.abs(colDist - bestColDist) <= colThreshold && rowDist < bestRowDist) {
        bestColDist = colDist;
        bestRowDist = rowDist;
        bestIdx = idx;
      }
    }
    return bestIdx;
  }
  // [ID 6.5.40] 여러줄 모드(flow)에서 현재 포커스된 파일/헤더의 실제 화면 좌표(Y) 기준 옆 열 탐색
  // -> 같은 폴더 내에서도 상단 파일과 하단 파일 옆에 놓인 폴더가 다르므로, 카드 최상단이 아닌 현재 행 위치에서 수평 인접 항목·폴더를 찾음.
  getActiveAnchorRect() {
    const el = this.gridEl.querySelector(".fb-row.is-focused") || this.gridEl.querySelector(".fb-card-header.is-header-focused") || this.gridEl.querySelector(`.fb-card[data-card-index="${this.focusedCardIndex}"]`);
    return el ? el.getBoundingClientRect() : null;
  }
  findFlowHorizontalNavTarget(direction) {
    const anchor = this.getActiveAnchorRect();
    if (!anchor) return null;
    const curX = anchor.left;
    const curCenterY = anchor.top + anchor.height / 2;
    const colThreshold = 40;
    const nodes = Array.from(
      this.gridEl.querySelectorAll(".fb-row, .fb-card-header, .fb-empty-card")
    );
    const candidates = [];
    for (const el of nodes) {
      const cardEl = el.closest(".fb-card");
      if (!cardEl) continue;
      const cardIdx = Number(cardEl.dataset.cardIndex);
      if (Number.isNaN(cardIdx)) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) continue;
      const itemKey = el.classList.contains("fb-row") ? el.dataset.itemKey || "" : CARD_HEADER_KEY;
      candidates.push({ cardIdx, itemKey, rect });
    }
    let best = null;
    let bestColDist = Infinity;
    let bestRowDist = Infinity;
    for (const c of candidates) {
      const dx = c.rect.left - curX;
      if (direction === "right" && dx <= colThreshold) continue;
      if (direction === "left" && dx >= -colThreshold) continue;
      const colDist = Math.abs(dx);
      const rowDist = Math.abs(c.rect.top + c.rect.height / 2 - curCenterY);
      if (colDist < bestColDist - colThreshold || Math.abs(colDist - bestColDist) <= colThreshold && rowDist < bestRowDist) {
        bestColDist = colDist;
        bestRowDist = rowDist;
        best = { cardIdx: c.cardIdx, itemKey: c.itemKey };
      }
    }
    return best;
  }
  findFlowHorizontalCarryTarget(direction, anchorX, anchorY, excludeFolderPath) {
    const colThreshold = 40;
    const nodes = Array.from(
      this.gridEl.querySelectorAll(".fb-row, .fb-card-header, .fb-empty-card")
    );
    const candidates = [];
    for (const el of nodes) {
      const cardEl = el.closest(".fb-card");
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
    let best = null;
    let bestColDist = Infinity;
    let bestRowDist = Infinity;
    for (const c of candidates) {
      const dx = c.rect.left - anchorX;
      if (direction === "right" && dx <= colThreshold) continue;
      if (direction === "left" && dx >= -colThreshold) continue;
      const colDist = Math.abs(dx);
      const rowDist = Math.abs(c.rect.top + c.rect.height / 2 - anchorY);
      if (colDist < bestColDist - colThreshold || Math.abs(colDist - bestColDist) <= colThreshold && rowDist < bestRowDist) {
        bestColDist = colDist;
        bestRowDist = rowDist;
        best = c;
      }
    }
    if (best) return best;
    let wrapBest = null;
    let extremeX = direction === "right" ? Infinity : -Infinity;
    let wrapRowDist = Infinity;
    for (const c of candidates) {
      const isMoreExtreme = direction === "right" ? c.rect.left < extremeX - colThreshold : c.rect.left > extremeX + colThreshold;
      const isSameExtreme = Math.abs(c.rect.left - extremeX) <= colThreshold;
      const rowDist = Math.abs(c.rect.top + c.rect.height / 2 - anchorY);
      if (isMoreExtreme || isSameExtreme && rowDist < wrapRowDist) {
        extremeX = c.rect.left;
        wrapRowDist = rowDist;
        wrapBest = c;
      }
    }
    return wrapBest;
  }
  focusCardHeader(cardIdx) {
    this.focusedCardIndex = cardIdx;
    this.focusedItemKey = CARD_HEADER_KEY;
    this.selectedPaths.clear();
    this.selectionAnchorIndex = null;
    this.syncFocusAndSelectionDOM();
    this.renderSelectionBar();
    this.scrollFocusedIntoView();
  }
  // [ID 6.5.27 / 6.5.86] Cmd/Ctrl + 방향키 빠른 점프 (viewScope와 handleKeydown 공용)
  handleModArrowJump(key, shiftKey) {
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
  handleKeyup(e) {
    if (this.carryPaths.length === 0) return;
    if (e.key === "Alt") {
      this.commitCarryMode();
    }
  }
  handleKeydown(e) {
    if (this.handledKeyEvents.has(e)) return;
    if (e.defaultPrevented || performance.now() < this.suppressKeydownUntil) return;
    if (hasForeignMod(e)) return;
    if (this.highlightPaletteEl) return;
    if (!this.isViewActive(e)) return;
    const meta = isPrimaryMod(e);
    const code = e.code;
    if (meta && !e.shiftKey && !e.altKey && code === "KeyF") {
      if (this.isEditorContentFocused()) return;
      e.preventDefault();
      e.stopPropagation();
      this.focusSearchBox();
      return;
    }
    if (e.target instanceof HTMLElement && (e.target.isContentEditable || e.target.closest('input, textarea, select, [contenteditable="true"], .cm-editor'))) {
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
    if (!meta && !e.altKey && (e.key === "?" || e.shiftKey && code === "Slash")) {
      e.preventDefault();
      e.stopPropagation();
      this.openShortcutHelpModal();
      return;
    }
    if (!meta && !e.shiftKey && !e.altKey && code === "Slash") {
      e.preventDefault();
      e.stopPropagation();
      this.focusSearchBox();
      return;
    }
    if (meta && !e.shiftKey && !e.altKey && code === "KeyZ") {
      if (this.undoStack.length > 0) {
        e.preventDefault();
        e.stopPropagation();
        void this.undoLastMove();
      }
      return;
    }
    if (meta && !e.shiftKey && !e.altKey && code === "KeyA") {
      e.preventDefault();
      e.stopPropagation();
      this.selectAllInFocusedCard();
      return;
    }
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
    if (meta && !e.shiftKey && !e.altKey && code === "Backspace" || !meta && !e.shiftKey && !e.altKey && code === "Delete") {
      e.preventDefault();
      e.stopPropagation();
      void this.deleteFocusedOrSelected();
      return;
    }
    if (!meta && !e.shiftKey && !e.altKey && code === "F2" || !meta && !e.shiftKey && !e.altKey && code === "KeyR") {
      e.preventDefault();
      e.stopPropagation();
      this.renameFocusedItem();
      return;
    }
    if (!meta && !e.shiftKey && !e.altKey && (code === "BracketLeft" || code === "BracketRight")) {
      e.preventDefault();
      e.stopPropagation();
      void this.setAllSubfoldersExpanded(code === "BracketRight");
      return;
    }
    if (!meta && !e.altKey && code === "KeyN") {
      e.preventDefault();
      e.stopPropagation();
      if (e.shiftKey) this.promptCreateFolder();
      else this.promptCreateNote();
      return;
    }
    if (!meta && !e.shiftKey && !e.altKey && code === "Equal" || meta && e.shiftKey && !e.altKey && code === "KeyH") {
      if (this.highlightPaletteEl || this.getStyleTargetPaths().length > 0) {
        e.preventDefault();
        e.stopPropagation();
        this.triggerHighlightShortcut();
      }
      return;
    }
    if (meta && !e.shiftKey && !e.altKey && code === "KeyB" || !meta && !e.altKey && (e.key === "*" || code === "NumpadMultiply")) {
      if (this.getStyleTargetPaths().length > 0) {
        e.preventDefault();
        e.stopPropagation();
        void this.toggleBoldForTargets();
      }
      return;
    }
    if (!meta && !e.shiftKey && !e.altKey && code === "KeyP") {
      if (this.getPinTargetPaths().length > 0) {
        e.preventDefault();
        e.stopPropagation();
        void this.togglePinForTargets();
      }
      return;
    }
    if (!meta && !e.shiftKey && !e.altKey && code === "KeyL") {
      if (this.plugin.settings.gridCols === "flow" && this.renderedCards[this.focusedCardIndex]) {
        e.preventDefault();
        e.stopPropagation();
        void this.toggleFlowCardHeightLock(this.focusedCardIndex);
      }
      return;
    }
    if (!meta && !e.shiftKey && !e.altKey && code === "KeyB") {
      e.preventDefault();
      e.stopPropagation();
      const anchor = this.leaf.view.containerEl.querySelector(".fb-header-bookmark-btn") ?? this.qlBtnEl ?? this.shellEl;
      this.plugin.openBookmarksMenu(anchor, this.leaf);
      return;
    }
    if (this.renderedCards.length === 0) return;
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
    if (e.altKey && !meta && (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "ArrowUp" || e.key === "ArrowDown")) {
      e.preventDefault();
      e.stopPropagation();
      const dirMap = {
        ArrowLeft: "left",
        ArrowRight: "right",
        ArrowUp: "up",
        ArrowDown: "down"
      };
      this.beginOrStepCarry(dirMap[e.key]);
      return;
    }
    const isPageKey = e.key === "PageDown" || e.key === "PageUp";
    const isUDKey = !e.shiftKey && (code === "KeyD" || code === "KeyU");
    if (!meta && !e.altKey && (isPageKey || isUDKey)) {
      e.preventDefault();
      e.stopPropagation();
      const { card, itemIndex } = this.findFocusedCardAndIndex();
      if (!card || card.items.length === 0) return;
      const isDown = e.key === "PageDown" || code === "KeyD";
      const delta = isDown ? CARD_PAGE_JUMP_STEP : -CARD_PAGE_JUMP_STEP;
      const targetIdx = itemIndex === -1 ? isDown ? Math.min(card.items.length - 1, CARD_PAGE_JUMP_STEP - 1) : 0 : Math.max(0, Math.min(card.items.length - 1, itemIndex + delta));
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
    const curFocusedCard = this.renderedCards[this.focusedCardIndex];
    if (e.shiftKey && !meta && !e.altKey && (this.focusedItemKey === CARD_HEADER_KEY || Boolean(curFocusedCard?.isRootCard)) && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
      e.preventDefault();
      e.stopPropagation();
      void this.shiftFolderCardOrder(e.key === "ArrowRight" ? 1 : -1);
      return;
    }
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
        if (onHeader || !hasHeaderStop && itemIndex <= 0) {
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
            this.focusCardHeader(this.focusedCardIndex);
          }
        } else {
          this.focusCardItem(this.focusedCardIndex, itemIndex - 1, {
            clearSelection: true,
            updatePreview: true
          });
        }
      } else {
        if (onHeader || itemIndex === -1) {
          this.focusCardItem(this.focusedCardIndex, 0, {
            clearSelection: true,
            updatePreview: true
          });
        } else if (itemIndex >= count - 1) {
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
    if (!meta && !e.shiftKey && !e.altKey && e.code === "Space") {
      e.preventDefault();
      e.stopPropagation();
      const { card, item } = this.findFocusedCardAndIndex();
      if (this.plugin.settings.gridCols === "flow" && this.focusedItemKey === CARD_HEADER_KEY && card && !card.isRootCard) {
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
    if (e.key === "Enter") {
      if (e.altKey || meta && e.shiftKey) return;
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
    if (!meta && !e.shiftKey && !e.altKey && e.key === "Backspace" && this.currentFolderPath) {
      e.preventDefault();
      e.stopPropagation();
      this.goUp();
    }
  }
};

// src/main.ts
var VIRTUAL_CARD_KEYS = /* @__PURE__ */ new Set(["", ROOT_CARD_ORDER_KEY, RECENT_CARD_ORDER_KEY]);
var VAULT_SAVE_DEBOUNCE_MS = 200;
var ORPHAN_PRUNE_STARTUP_DELAY_MS = 4e3;
var ORPHAN_PRUNE_CHECK_INTERVAL_MS = 24 * 60 * 60 * 1e3;
var ORPHAN_PRUNE_GRACE_MS = 14 * 24 * 60 * 60 * 1e3;
var ORPHAN_PRUNE_LOCAL_STORAGE_KEY = "folder-board:last-prune-at";
var FolderBoardPlugin = class extends import_obsidian8.Plugin {
  constructor() {
    super(...arguments);
    this.settings = { ...DEFAULT_SETTINGS };
    this.expandedSet = /* @__PURE__ */ new Set();
    this.collapsedFlowSet = /* @__PURE__ */ new Set();
    this.boldSet = /* @__PURE__ */ new Set();
    this.pinnedOrderMap = /* @__PURE__ */ new Map();
    this.openBoardCmd = null;
    this.openBoardHereCmd = null;
    this.closeReturnBoardCmd = null;
    // [ID 6.6.13] Folder Board 활성 시 좌측 사이드바 자동 접힘/복원 상태 추적
    // -> 보드가 직접 접었을 때만(leftSidebarCollapsedByBoard) 다른 탭 전환 시 복원해 수동 접힘 상태를 존중함.
    this.leftSidebarCollapsedByBoard = false;
    this.lastBoardVisible = false;
    this.sidebarSyncRaf = null;
    this.startupTimer = null;
    this.debouncedSaveTimer = null;
    this.orphanPruneTimer = null;
  }
  async onload() {
    await this.loadSettings();
    this.registerView(VIEW_TYPE_FOLDER_BOARD, (leaf) => new FolderBoardView(leaf, this));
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
    this.closeReturnBoardCmd = this.addCommand({
      id: "close-tab-and-return",
      name: i18n.closeAndReturnCommandLabel(),
      callback: () => {
        void this.closeTabAndReturnToBoard();
      }
    });
    this.addSettingTab(new FolderBoardSettingTab(this.app, this));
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
  scheduleStartupPage() {
    if (this.settings.startupPageMode === "none") return;
    if (this.startupTimer !== null) {
      window.clearTimeout(this.startupTimer);
    }
    this.startupTimer = window.setTimeout(() => {
      this.startupTimer = null;
      void this.applyStartupPage();
    }, 160);
  }
  async applyStartupPage() {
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
      if (!(abstractFile instanceof import_obsidian8.TFile)) return;
      let existingLeaf = null;
      this.app.workspace.iterateAllLeaves((leaf) => {
        if (existingLeaf) return;
        if (leaf.getRoot() !== this.app.workspace.rootSplit) return;
        const leafFile = leaf.view?.file;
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
        const cmds = this.app.commands;
        cmds?.executeCommandById?.(cmdId);
      } catch {
      }
    }
  }
  // [ID 6.6.13] Folder Board 가시성 기준 좌측 사이드바 스마트 자동 접힘·복원
  // -> 1) 수동 접힘 존중(직접 접어둔 사이드바는 나갔다 와도 안 펼침),
  // -> 2) Space 우측 분할 편집기 편집 중에는 보드가 여전히 화면에 보이므로 사이드바가 튀어나오지 않음,
  // -> 3) 보드 화면에서 사용자가 직접 사이드바를 펼치면 재접힘하지 않음.
  getDesktopLeftSplit() {
    const split = this.app.workspace.leftSplit;
    return split instanceof import_obsidian8.WorkspaceSidedock ? split : null;
  }
  isAnyFolderBoardVisible() {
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
  scheduleLeftSidebarSync() {
    if (this.sidebarSyncRaf !== null) {
      window.cancelAnimationFrame(this.sidebarSyncRaf);
    }
    this.sidebarSyncRaf = window.requestAnimationFrame(() => {
      this.sidebarSyncRaf = null;
      this.syncLeftSidebarAutoCollapse();
    });
  }
  syncLeftSidebarAutoCollapse() {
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
      if (!leftSplit.collapsed) {
        leftSplit.collapse();
        this.leftSidebarCollapsedByBoard = true;
      } else {
        this.leftSidebarCollapsedByBoard = false;
      }
    } else if (!nowVisible && wasVisible) {
      if (this.leftSidebarCollapsedByBoard) {
        leftSplit.expand();
        this.leftSidebarCollapsedByBoard = false;
      }
    } else if (nowVisible && !leftSplit.collapsed) {
      this.leftSidebarCollapsedByBoard = false;
    }
  }
  async setAutoCollapseLeftSidebar(enabled) {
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
  async setShowFlowSubfolderGuides(enabled) {
    this.settings.showFlowSubfolderGuides = enabled;
    await this.saveSettings();
    for (const leaf of this.app.workspace.getLeavesOfType(VIEW_TYPE_FOLDER_BOARD)) {
      if (leaf.view instanceof FolderBoardView) {
        leaf.view.syncFlowSubfolderGuidesState();
      }
    }
  }
  // [ID 6.6.27] Flow 모드 카드 상시 테두리·배경 토글 -> 열린 모든 보드 탭에 즉시 동기화
  async setShowFlowCardBorders(enabled) {
    this.settings.showFlowCardBorders = enabled;
    await this.saveSettings();
    for (const leaf of this.app.workspace.getLeavesOfType(VIEW_TYPE_FOLDER_BOARD)) {
      if (leaf.view instanceof FolderBoardView) {
        leaf.view.syncFlowCardBordersState();
      }
    }
  }
  // [ID 6.6.28] Flow 열 분할 스냅 모드 토글 -> 열린 모든 보드 탭의 레이아웃·리사이저를 즉시 재동기화
  async setFlowSplitMode(enabled) {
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
  injectFileExplorerLaunchButtons() {
    const leaves = this.app.workspace.getLeavesOfType("file-explorer");
    for (const leaf of leaves) {
      const buttonsEl = leaf.view.containerEl.querySelector(".nav-header .nav-buttons-container");
      if (!buttonsEl || buttonsEl.querySelector(".fb-explorer-launch-btn")) continue;
      const btn = buttonsEl.createDiv({
        cls: "clickable-icon nav-action-button fb-explorer-launch-btn",
        attr: { "aria-label": i18n.explorerLaunchAria() }
      });
      (0, import_obsidian8.setIcon)(btn, "layout-grid");
      btn.addEventListener("click", (e) => {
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
  removeFileExplorerLaunchButtons() {
    document.querySelectorAll(".fb-explorer-launch-btn").forEach((el) => el.remove());
  }
  // [ID 6.6.17] 일반 노트 상단 헤더 좌측(← → 옆) 복귀 버튼 + [ID 6.6.19] 모든 탭 우측(.view-actions) 볼트·북마크·설정 버튼
  // + [ID 6.6.22] Space Quick Edit 분할창 전용 전체 화면 확장(⤢) 버튼 동기화
  syncLeafReturnButtons() {
    const showReturn = this.settings.showReturnButtonInNoteHeader;
    const showUtility = this.settings.showHeaderUtilityButtons;
    if (!showReturn) {
      this.removeLeafReturnButtons();
    }
    if (!showUtility) {
      this.removeLeafHeaderUtilityButtons();
    }
    const quickEditOwnerMap = /* @__PURE__ */ new Map();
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
      if (!isQuickEdit || leaf.view.getViewType() === VIEW_TYPE_UNSUPPORTED_PREVIEW) {
        containerEl.querySelectorAll(".fb-quick-expand-btn").forEach((el) => el.remove());
      } else {
        const actionsEl = containerEl.querySelector(".view-header .view-actions");
        if (actionsEl) {
          const existingExpand = actionsEl.querySelector(".fb-quick-expand-btn");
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
            (0, import_obsidian8.setIcon)(expandBtn, "maximize-2");
            expandBtn.addEventListener("click", (e) => {
              e.preventDefault();
              e.stopPropagation();
              void quickEditOwner.promoteQuickEditToFullView();
            });
            actionsEl.insertBefore(expandBtn, actionsEl.firstChild);
          }
        }
      }
      if (showReturn) {
        if (!isRootTab || isBoard || isQuickEdit) {
          containerEl.querySelectorAll(".fb-leaf-return-btn").forEach((el) => el.remove());
        } else {
          const navHost = containerEl.querySelector(".view-header .view-header-nav-buttons") || containerEl.querySelector(".view-header .view-header-left");
          if (navHost) {
            const existing = navHost.querySelector(".fb-leaf-return-btn");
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
              (0, import_obsidian8.setIcon)(btn, "layout-grid");
              btn.addEventListener("click", (e) => {
                e.preventDefault();
                e.stopPropagation();
                let targetFolder;
                if (e.metaKey || e.ctrlKey) {
                  const leafFile = leaf.view.file ?? this.app.workspace.getActiveFile();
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
      if (showUtility) {
        if (!isRootTab || isQuickEdit) {
          containerEl.querySelectorAll(".fb-header-utility-btn, .fb-header-utility-sep").forEach((el) => el.remove());
        } else {
          const actionsEl = containerEl.querySelector(".view-header .view-actions");
          if (actionsEl) {
            const existingVault = actionsEl.querySelector(".fb-header-vault-btn");
            const existingBookmark = actionsEl.querySelector(".fb-header-bookmark-btn");
            const existingSettings = actionsEl.querySelector(".fb-header-settings-btn");
            if (existingVault && existingBookmark && existingSettings) {
              existingVault.setAttr("aria-label", i18n.vaultSwitcherAria());
              existingBookmark.setAttr("aria-label", isBoard ? i18n.bookmarksAria() : i18n.headerBookmarksAria());
              existingSettings.setAttr("aria-label", i18n.settingsAria());
            } else {
              actionsEl.querySelectorAll(".fb-header-utility-btn, .fb-header-utility-sep").forEach((el) => el.remove());
              const insertAnchor = actionsEl.firstChild;
              const vaultBtn = createEl("button", {
                cls: "clickable-icon view-action fb-header-utility-btn fb-header-vault-btn",
                attr: { "aria-label": i18n.vaultSwitcherAria() }
              });
              (0, import_obsidian8.setIcon)(vaultBtn, this.pickAvailableIcon(["vault", "hard-drive", "layers", "database"], "database"));
              vaultBtn.addEventListener("click", (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.openVaultSwitcher();
              });
              const bookmarkBtn = createEl("button", {
                cls: "clickable-icon view-action fb-header-utility-btn fb-header-bookmark-btn",
                attr: { "aria-label": isBoard ? i18n.bookmarksAria() : i18n.headerBookmarksAria() }
              });
              (0, import_obsidian8.setIcon)(bookmarkBtn, "bookmark");
              bookmarkBtn.addEventListener("click", (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.openBookmarksMenu(bookmarkBtn, leaf);
              });
              const settingsBtn = createEl("button", {
                cls: "clickable-icon view-action fb-header-utility-btn fb-header-settings-btn",
                attr: { "aria-label": i18n.settingsAria() }
              });
              (0, import_obsidian8.setIcon)(settingsBtn, "settings");
              settingsBtn.addEventListener("click", (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.openObsidianSettings(e.metaKey || e.ctrlKey);
              });
              settingsBtn.addEventListener("contextmenu", (e) => {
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
  removeLeafReturnButtons() {
    document.querySelectorAll(".fb-leaf-return-btn").forEach((el) => el.remove());
  }
  removeLeafHeaderUtilityButtons() {
    document.querySelectorAll(".fb-header-utility-btn, .fb-header-utility-sep").forEach((el) => el.remove());
  }
  removeQuickEditExpandButtons() {
    document.querySelectorAll(".fb-quick-expand-btn").forEach((el) => el.remove());
  }
  pickAvailableIcon(candidates, fallback) {
    for (const id of candidates) {
      if ((0, import_obsidian8.getIcon)(id)) return id;
    }
    return fallback;
  }
  // [ID 6.6.19] 공용 볼트 전환기 · 옵시디언 설정 · 코어 북마크 드롭다운 실행기
  // -> 보드 내부(브레드크럼·B 단축키)와 모든 탭 상단 헤더 유틸리티 버튼이 단일 구현을 공유함.
  executeObsidianCommand(commandId) {
    const cmds = this.app.commands;
    return Boolean(cmds?.executeCommandById?.(commandId));
  }
  openVaultSwitcher() {
    this.executeObsidianCommand("app:open-vault");
  }
  openObsidianSettings(openPluginTab = false) {
    const settingApi = this.app.setting;
    if (settingApi?.open) {
      settingApi.open();
      if (openPluginTab && settingApi.openTabById) {
        settingApi.openTabById(this.manifest.id);
      }
      return;
    }
    this.executeObsidianCommand("app:open-settings");
  }
  openBookmarksMenu(anchorEl, sourceLeaf) {
    const bookmarksPlugin = this.app.internalPlugins?.plugins?.bookmarks;
    const menu = new import_obsidian8.Menu();
    const enabled = Boolean(bookmarksPlugin?.enabled);
    const instance = bookmarksPlugin?.instance;
    const rawItems = enabled && Array.isArray(instance?.items) ? instance.items : [];
    const boardView = sourceLeaf?.view instanceof FolderBoardView ? sourceLeaf.view : null;
    let addedCount = 0;
    const appendItems = (items, depth) => {
      const indent = depth > 0 ? "\u3000".repeat(Math.min(depth, 3)) : "";
      for (const bm of items) {
        if (bm.type === "group") {
          const groupTitle = bm.title || "Group";
          menu.addItem(
            (mi) => mi.setTitle(`${indent}\u25B8 ${groupTitle}`).setIcon("bookmark").setDisabled(true)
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
          menu.addItem(
            (mi) => mi.setTitle(`${indent}${label}`).setIcon("folder").onClick(() => {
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
          const file = af instanceof import_obsidian8.TFile ? af : null;
          const fallbackName = file ? file.extension === "md" ? file.basename : file.name : filePath.split("/").pop() || filePath;
          const label = bm.title || (bm.subpath ? `${fallbackName}${bm.subpath}` : fallbackName);
          addedCount++;
          menu.addItem(
            (mi) => mi.setTitle(`${indent}${label}`).setIcon("file-text").onClick(() => {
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
          menu.addItem(
            (mi) => mi.setTitle(`${indent}${label}`).setIcon(icon).onClick(() => {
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
      menu.addItem(
        (mi) => mi.setTitle(i18n.openBookmarksPane()).setIcon("bookmark").onClick(() => {
          this.executeObsidianCommand("bookmarks:open");
        })
      );
    }
    const rect = anchorEl.getBoundingClientRect();
    menu.showAtPosition({ x: Math.round(rect.left), y: Math.round(rect.bottom + 4) });
  }
  // [ID 6.6.9] 커맨드 팔레트(Cmd+P) 사용자 지정 문구 및 언어 즉시 반영 (핫키 ID 보존)
  // -> 한국어 환경에서는 기본 한글 별칭("폴더 보드 열기")을 자동 부가하고, 영문 환경에서는 깔끔한 영문 라벨을 표시함.
  buildOpenCommandLabel(inCurrentFolder) {
    const rawAlias = (this.settings.openCommandAlias || "").trim();
    const effectiveAlias = rawAlias ? !isKoreanLocale() && rawAlias === "\uD3F4\uB354 \uBCF4\uB4DC \uC5F4\uAE30" ? "" : rawAlias : i18n.defaultCommandAlias();
    if (!inCurrentFolder) {
      return effectiveAlias ? `Open 2D Folder Board \xB7 ${effectiveAlias}` : "Open 2D Folder Board";
    }
    return effectiveAlias ? `Open 2D Folder Board in current folder \xB7 ${effectiveAlias} (${i18n.currentFolderSuffix()})` : "Open 2D Folder Board in current folder";
  }
  syncCommandNames() {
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
  async setLanguageModeSetting(mode) {
    this.settings.languageMode = mode;
    setLanguageMode(mode);
    await this.saveSettings();
    this.syncCommandNames();
    document.querySelectorAll(".fb-explorer-launch-btn").forEach((el) => {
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
  onunload() {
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
  async activateBoardView(folderPath) {
    const existing = this.app.workspace.getLeavesOfType(VIEW_TYPE_FOLDER_BOARD);
    let leaf;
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
    if (leaf.getRoot() !== this.app.workspace.rootSplit) {
      await this.app.workspace.revealLeaf(leaf);
    }
    if (leaf.view instanceof FolderBoardView) {
      leaf.view.suppressKeydownBriefly();
    }
    this.app.workspace.setActiveLeaf(leaf, { focus: true });
    if (folderPath !== void 0 && leaf.view instanceof FolderBoardView) {
      leaf.view.setFolderPath(folderPath);
    }
    return leaf;
  }
  // [ID 6.6.23] 현재 비고정 탭(또는 Space Quick Edit 분할창)을 안전하게 닫고 Folder Board로 복귀
  // -> 1) Space Quick Edit 분할창이면 분할창만 닫고 보드로 포커스 복귀,
  // -> 2) 일반 비고정(unpinned) 루트 탭이면 보드를 먼저 활성화한 뒤 원본 탭을 닫아 빈 화면 방지,
  // -> 3) 핀 고정(Pinned) 탭·사이드바·보드 탭 자체는 절대 닫지 않고 보드로만 전환함.
  isLeafPinned(leaf) {
    const pinnedProp = leaf.pinned;
    if (typeof pinnedProp === "boolean") return pinnedProp;
    return Boolean(leaf.getViewState().pinned);
  }
  async closeTabAndReturnToBoard(sourceLeaf, folderPath) {
    const activeLeaf = sourceLeaf ?? this.app.workspace.getActiveViewOfType(import_obsidian8.ItemView)?.leaf ?? this.app.workspace.getMostRecentLeaf(this.app.workspace.rootSplit);
    for (const boardLeaf2 of this.app.workspace.getLeavesOfType(VIEW_TYPE_FOLDER_BOARD)) {
      if (boardLeaf2.view instanceof FolderBoardView) {
        const qe = boardLeaf2.view.getQuickEditLeaf();
        if (qe && (activeLeaf === qe || activeLeaf === boardLeaf2)) {
          boardLeaf2.view.closeQuickEditFromOutside();
          if (folderPath !== void 0) {
            boardLeaf2.view.setFolderPath(folderPath);
          }
          return;
        }
      }
    }
    const shouldCloseSource = Boolean(activeLeaf) && activeLeaf !== null && activeLeaf.getRoot() === this.app.workspace.rootSplit && activeLeaf.view.getViewType() !== VIEW_TYPE_FOLDER_BOARD && !this.isLeafPinned(activeLeaf);
    const boardLeaf = await this.activateBoardView(folderPath);
    if (shouldCloseSource && activeLeaf && activeLeaf !== boardLeaf) {
      activeLeaf.detach();
      this.app.workspace.setActiveLeaf(boardLeaf, { focus: true });
      if (boardLeaf.view instanceof FolderBoardView) {
        boardLeaf.view.focusBoardShell();
      }
    }
  }
  refreshOpenViews() {
    for (const leaf of this.app.workspace.getLeavesOfType(VIEW_TYPE_FOLDER_BOARD)) {
      if (leaf.view instanceof FolderBoardView) {
        leaf.view.refresh();
      }
    }
  }
  syncOpenBoardPinState(pinned) {
    for (const leaf of this.app.workspace.getLeavesOfType(VIEW_TYPE_FOLDER_BOARD)) {
      leaf.setPinned(pinned);
      if (leaf.view instanceof FolderBoardView) {
        leaf.view.syncPinButtonState();
      }
    }
  }
  syncOpenBoardStartupState() {
    for (const leaf of this.app.workspace.getLeavesOfType(VIEW_TYPE_FOLDER_BOARD)) {
      if (leaf.view instanceof FolderBoardView) {
        leaf.view.syncStartupButtonState();
      }
    }
  }
  async loadSettings() {
    const saved = await this.loadData();
    this.settings = Object.assign(
      {},
      DEFAULT_SETTINGS,
      saved
    );
    const rawLayout = saved?.gridCols;
    if (rawLayout === 2 || rawLayout === 3 || rawLayout === 4) {
      this.settings.gridCols = "vertical";
      if (typeof saved?.verticalCols !== "number") {
        this.settings.verticalCols = rawLayout;
      }
    } else if (rawLayout === "auto") {
      this.settings.gridCols = "vertical";
    } else if (rawLayout === "scroll") {
      this.settings.gridCols = "horizontal";
    } else if (this.settings.gridCols !== "flow" && this.settings.gridCols !== "vertical" && this.settings.gridCols !== "horizontal") {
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
    const savedUnitsByMode = saved?.cardRowUnitsByMode;
    this.settings.cardRowUnitsByMode = {
      vertical: savedUnitsByMode?.vertical && typeof savedUnitsByMode.vertical === "object" ? { ...savedUnitsByMode.vertical } : {},
      horizontal: savedUnitsByMode?.horizontal && typeof savedUnitsByMode.horizontal === "object" ? { ...savedUnitsByMode.horizontal } : {}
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
      flow: savedOrderByMode?.flow && typeof savedOrderByMode.flow === "object" ? { ...savedOrderByMode.flow } : {},
      vertical: savedOrderByMode?.vertical && typeof savedOrderByMode.vertical === "object" ? { ...savedOrderByMode.vertical } : {},
      horizontal: savedOrderByMode?.horizontal && typeof savedOrderByMode.horizontal === "object" ? { ...savedOrderByMode.horizontal } : {}
    };
    if (saved?.folderOrder && typeof saved.folderOrder === "object") {
      const legacyEntries = Object.entries(saved.folderOrder);
      if (legacyEntries.length > 0) {
        for (const mode of ["flow", "vertical", "horizontal"]) {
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
    if (typeof this.settings.flowCols !== "number" || !Number.isFinite(this.settings.flowCols)) {
      this.settings.flowCols = DEFAULT_SETTINGS.flowCols;
    } else {
      this.settings.flowCols = Math.max(1, Math.round(this.settings.flowCols));
    }
    if (typeof this.settings.quickLookSplitRatio !== "number" || !Number.isFinite(this.settings.quickLookSplitRatio)) {
      this.settings.quickLookSplitRatio = DEFAULT_SETTINGS.quickLookSplitRatio;
    }
    if (!this.settings.flowWindowSizes || typeof this.settings.flowWindowSizes !== "object") {
      this.settings.flowWindowSizes = {};
    }
    if (!this.settings.folderSortModes || typeof this.settings.folderSortModes !== "object") {
      this.settings.folderSortModes = {};
    } else {
      const cleanSortModes = {};
      for (const [k, v] of Object.entries(this.settings.folderSortModes)) {
        if (v === "name" || v === "mtime") {
          cleanSortModes[k] = v;
        }
      }
      this.settings.folderSortModes = cleanSortModes;
    }
    if (Array.isArray(this.settings.expandedFlowWindows) && this.settings.expandedFlowWindows.length > 0) {
      for (const k of this.settings.expandedFlowWindows) {
        if (!(k in this.settings.flowWindowSizes)) {
          this.settings.flowWindowSizes[k] = "lg";
        }
      }
      delete this.settings.expandedFlowWindows;
    }
    if (this.settings.languageMode !== "auto" && this.settings.languageMode !== "en" && this.settings.languageMode !== "ko") {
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
    if (this.settings.startupPageMode !== "none" && this.settings.startupPageMode !== "folder-board" && this.settings.startupPageMode !== "note" && this.settings.startupPageMode !== "command") {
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
    if (typeof this.settings.recentFilesCount !== "number" || !Number.isFinite(this.settings.recentFilesCount) || this.settings.recentFilesCount < 1) {
      this.settings.recentFilesCount = DEFAULT_SETTINGS.recentFilesCount;
    } else {
      this.settings.recentFilesCount = Math.max(1, Math.min(50, Math.round(this.settings.recentFilesCount)));
    }
    const validHighlightSet = new Set(HIGHLIGHT_COLORS);
    const sanitizedHighlights = {};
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
    const rawBold = Array.isArray(this.settings.boldItems) ? this.settings.boldItems.filter((p) => typeof p === "string" && p.length > 0) : [];
    const seenPinned = /* @__PURE__ */ new Set();
    const sanitizedPinned = [];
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
    const sanitizedMissing = {};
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
  async saveSettings() {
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
  scheduleDebouncedSave() {
    if (this.debouncedSaveTimer !== null) {
      window.clearTimeout(this.debouncedSaveTimer);
    }
    this.debouncedSaveTimer = window.setTimeout(() => {
      this.debouncedSaveTimer = null;
      void this.saveSettings();
    }, VAULT_SAVE_DEBOUNCE_MS);
  }
  // [ID 6.6.20] 파일·폴더 이름 텍스트 형광펜 색상 및 굵게(Bold) 영속 관리 + 경로 변경/삭제 자동 추적
  getItemHighlight(path) {
    const clean = path.replace(/^\/+|\/+$/g, "");
    return this.settings.itemHighlights[clean] ?? null;
  }
  isItemBold(path) {
    const clean = path.replace(/^\/+|\/+$/g, "");
    return this.boldSet.has(clean);
  }
  async setItemsHighlight(paths, color) {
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
  async toggleItemsBold(paths) {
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
  async restoreItemStyles(items) {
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
  normalizeStoredPath(raw) {
    return raw.replace(/^\/+|\/+$/g, "");
  }
  getParentFolderPath(cleanPath) {
    const slashIdx = cleanPath.lastIndexOf("/");
    return slashIdx >= 0 ? cleanPath.slice(0, slashIdx) : "";
  }
  remapPathPrefix(path, cleanOld, cleanNew) {
    if (path === cleanOld) return cleanNew;
    const prefix = `${cleanOld}/`;
    if (path.startsWith(prefix)) return `${cleanNew}/${path.slice(prefix.length)}`;
    return null;
  }
  matchesPathOrDescendant(path, cleanTarget) {
    return path === cleanTarget || path.startsWith(`${cleanTarget}/`);
  }
  handleVaultRename(file, oldPath) {
    const cleanOld = this.normalizeStoredPath(oldPath);
    const cleanNew = this.normalizeStoredPath(file.path);
    if (!cleanOld || !cleanNew || cleanOld === cleanNew) return;
    let changed = false;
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
    let highlightsChanged = false;
    const nextHighlights = {};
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
    const nextBold = /* @__PURE__ */ new Set();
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
    const nextPinned = [];
    const seenNextPinned = /* @__PURE__ */ new Set();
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
    if (file instanceof import_obsidian8.TFolder) {
      let expandedChanged = false;
      const nextExpanded = /* @__PURE__ */ new Set();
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
      const nextCollapsed = /* @__PURE__ */ new Set();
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
      const nextFlowSizes = {};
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
      const nextFolderSortModes = {};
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
      for (const cardMode of ["vertical", "horizontal"]) {
        const prevBucket = this.settings.cardRowUnitsByMode[cardMode];
        let bucketChanged = false;
        const nextBucket = {};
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
      const oldParent = this.getParentFolderPath(cleanOld);
      const newParent = this.getParentFolderPath(cleanNew);
      const sameParent = oldParent === newParent;
      for (const layoutMode of ["flow", "vertical", "horizontal"]) {
        const prevMap = this.settings.folderOrderByMode[layoutMode];
        let modeChanged = false;
        const nextOrder = {};
        for (const [parentKey, list] of Object.entries(prevMap)) {
          const remappedParent = VIRTUAL_CARD_KEYS.has(parentKey) ? null : this.remapPathPrefix(parentKey, cleanOld, cleanNew);
          const updatedParent = remappedParent ?? parentKey;
          if (remappedParent !== null) modeChanged = true;
          const updatedList = [];
          const seenItem = /* @__PURE__ */ new Set();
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
  handleVaultDelete(file) {
    const clean = this.normalizeStoredPath(file.path);
    if (!clean || VIRTUAL_CARD_KEYS.has(clean)) return;
    const changed = this.purgePathsMatching((k) => this.matchesPathOrDescendant(this.normalizeStoredPath(k), clean));
    if (changed) {
      this.scheduleDebouncedSave();
    }
  }
  handleVaultCreate(file) {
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
  purgePathsMatching(shouldRemove) {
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
    for (const cardMode of ["vertical", "horizontal"]) {
      const bucket = this.settings.cardRowUnitsByMode[cardMode];
      for (const k of Object.keys(bucket)) {
        if (!VIRTUAL_CARD_KEYS.has(k) && shouldRemove(k)) {
          delete bucket[k];
          changed = true;
        }
      }
    }
    for (const layoutMode of ["flow", "vertical", "horizontal"]) {
      const prevMap = this.settings.folderOrderByMode[layoutMode];
      let modeChanged = false;
      const nextOrder = {};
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
  scheduleOrphanPrune() {
    if (this.orphanPruneTimer !== null) {
      window.clearTimeout(this.orphanPruneTimer);
    }
    this.orphanPruneTimer = window.setTimeout(() => {
      this.orphanPruneTimer = null;
      void this.runOrphanPruneIfDue();
    }, ORPHAN_PRUNE_STARTUP_DELAY_MS);
  }
  async runOrphanPruneIfDue() {
    const now = Date.now();
    const rawLast = this.app.loadLocalStorage(ORPHAN_PRUNE_LOCAL_STORAGE_KEY);
    if (typeof rawLast === "number" && Number.isFinite(rawLast) && now - rawLast < ORPHAN_PRUNE_CHECK_INTERVAL_MS) {
      return;
    }
    const root = this.app.vault.getRoot();
    if (!root || root.children.length === 0) {
      return;
    }
    const folderCandidates = /* @__PURE__ */ new Set();
    const anyCandidates = /* @__PURE__ */ new Set();
    const addFolderCandidate = (raw) => {
      const clean = this.normalizeStoredPath(raw);
      if (clean && !VIRTUAL_CARD_KEYS.has(clean)) folderCandidates.add(clean);
    };
    const addAnyCandidate = (raw) => {
      const clean = this.normalizeStoredPath(raw);
      if (clean && !VIRTUAL_CARD_KEYS.has(clean)) anyCandidates.add(clean);
    };
    for (const k of this.expandedSet) addFolderCandidate(k);
    for (const k of this.collapsedFlowSet) addFolderCandidate(k);
    for (const k of Object.keys(this.settings.flowWindowSizes)) addFolderCandidate(k);
    for (const k of Object.keys(this.settings.folderSortModes)) addFolderCandidate(k);
    for (const cardMode of ["vertical", "horizontal"]) {
      for (const k of Object.keys(this.settings.cardRowUnitsByMode[cardMode])) {
        addFolderCandidate(k);
      }
    }
    for (const layoutMode of ["flow", "vertical", "horizontal"]) {
      for (const [parentKey, list] of Object.entries(this.settings.folderOrderByMode[layoutMode])) {
        addFolderCandidate(parentKey);
        for (const item of list) addFolderCandidate(item);
      }
    }
    for (const k of Object.keys(this.settings.itemHighlights)) addAnyCandidate(k);
    for (const k of this.boldSet) addAnyCandidate(k);
    for (const k of this.settings.pinnedItems) addAnyCandidate(k);
    const allReferenced = /* @__PURE__ */ new Set([...folderCandidates, ...anyCandidates]);
    const nextMissing = { ...this.settings.missingPaths ?? {} };
    const expiredPaths = /* @__PURE__ */ new Set();
    let changed = false;
    for (const k of Object.keys(nextMissing)) {
      if (!allReferenced.has(k)) {
        delete nextMissing[k];
        changed = true;
      }
    }
    for (const path of allReferenced) {
      const af = this.app.vault.getAbstractFileByPath(path);
      const exists = folderCandidates.has(path) && !anyCandidates.has(path) ? af instanceof import_obsidian8.TFolder : af !== null;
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
  rebuildPinnedIndex() {
    this.pinnedOrderMap.clear();
    this.settings.pinnedItems.forEach((p, idx) => {
      this.pinnedOrderMap.set(p, idx);
    });
  }
  getPinnedItems() {
    return this.settings.pinnedItems;
  }
  isItemPinned(path) {
    const clean = path.replace(/^\/+|\/+$/g, "");
    return this.pinnedOrderMap.has(clean);
  }
  getItemPinOrder(path) {
    const clean = path.replace(/^\/+|\/+$/g, "");
    return this.pinnedOrderMap.get(clean) ?? -1;
  }
  async toggleItemsPinned(paths) {
    const cleaned = [...new Set(paths.map((p) => p.replace(/^\/+|\/+$/g, "")).filter(Boolean))];
    if (cleaned.length === 0) return false;
    const allPinned = cleaned.every((p) => this.pinnedOrderMap.has(p));
    if (allPinned) {
      const removeSet = new Set(cleaned);
      this.settings.pinnedItems = this.settings.pinnedItems.filter((p) => !removeSet.has(p));
    } else {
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
  async reorderPinnedItem(srcPath, targetPath, position) {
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
  async restorePinnedItems(prev) {
    const seen = /* @__PURE__ */ new Set();
    const next = [];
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
  isFolderExpanded(path) {
    return this.expandedSet.has(path);
  }
  async toggleFolderExpanded(path) {
    const next = !this.expandedSet.has(path);
    if (next) this.expandedSet.add(path);
    else this.expandedSet.delete(path);
    await this.saveSettings();
    return next;
  }
  async setFolderExpanded(path, expanded) {
    if (expanded) this.expandedSet.add(path);
    else this.expandedSet.delete(path);
    await this.saveSettings();
  }
  async setFoldersExpandedBatch(paths, expanded) {
    for (const p of paths) {
      if (expanded) this.expandedSet.add(p);
      else this.expandedSet.delete(p);
    }
    await this.saveSettings();
  }
  // [ID 6.6.7] 여러줄 모드(flow) 폴더 섹션 접힘/펼침 영속 관리
  isFlowSectionCollapsed(path) {
    return this.collapsedFlowSet.has(path);
  }
  async toggleFlowSectionCollapsed(path) {
    const next = !this.collapsedFlowSet.has(path);
    if (next) this.collapsedFlowSet.add(path);
    else this.collapsedFlowSet.delete(path);
    await this.saveSettings();
    return next;
  }
  async setFlowSectionsCollapsedBatch(paths, collapsed) {
    for (const p of paths) {
      if (collapsed) this.collapsedFlowSet.add(p);
      else this.collapsedFlowSet.delete(p);
    }
    await this.saveSettings();
  }
  // [ID 6.6.8 / 6.6.29] Flow 모드 폴더별 상대 높이(1/3·1/2·1열·∞·수동 colRatio) 및 높이 강제 고정(locked) 영속 관리
  getFlowWindowSizeSpec(key) {
    return this.settings.flowWindowSizes[key] ?? "md";
  }
  getFlowWindowConfig(key) {
    return normalizeFlowWindowSizeSpec(this.settings.flowWindowSizes[key]);
  }
  packFlowWindowConfig(cfg) {
    const norm = normalizeFlowWindowSizeSpec(cfg);
    if (norm.preset === "md" && !norm.locked) return void 0;
    if (!norm.locked && (norm.preset === "sm" || norm.preset === "lg" || norm.preset === "inf")) {
      return norm.preset;
    }
    return {
      preset: norm.preset,
      ...norm.colRatio !== void 0 ? { colRatio: norm.colRatio } : {},
      ...norm.rows !== void 0 ? { rows: norm.rows } : {},
      ...norm.locked ? { locked: true } : {}
    };
  }
  async setFlowWindowConfig(key, cfg) {
    const packed = this.packFlowWindowConfig(cfg);
    if (packed === void 0) {
      delete this.settings.flowWindowSizes[key];
    } else {
      this.settings.flowWindowSizes[key] = packed;
    }
    await this.saveSettings();
  }
  async setFlowWindowSizeSpec(key, spec) {
    await this.setFlowWindowConfig(key, normalizeFlowWindowSizeSpec(spec));
  }
  // [ID 6.6.22 / 6.6.29] Flow 카드 크기 일괄 변경 및 Cmd+Z 원복용 배치 저장 (객체 스펙·잠금 포함 단일 saveSettings 호출)
  async setFlowWindowSizeSpecsBatch(entries) {
    let changed = false;
    for (const { key, spec } of entries) {
      const prevNorm = normalizeFlowWindowSizeSpec(this.settings.flowWindowSizes[key]);
      const nextNorm = normalizeFlowWindowSizeSpec(spec);
      const packed = spec === void 0 ? void 0 : this.packFlowWindowConfig(nextNorm);
      if (packed === void 0) {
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
  hasAnyDynamicFlowWindow() {
    return true;
  }
  // [ID 6.6.30] 폴더별 개별 파일 정렬 오버라이드(최신순↔이름순) 영속 관리
  getFolderSortMode(key) {
    const v = this.settings.folderSortModes[key];
    return v === "name" || v === "mtime" ? v : null;
  }
  resolveFolderSortMode(key) {
    return this.getFolderSortMode(key) ?? this.settings.sortBy;
  }
  async setFolderSortMode(key, mode) {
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
  getCardRowUnits(mode, key) {
    const v = this.settings.cardRowUnitsByMode[mode]?.[key];
    return typeof v === "number" && Number.isFinite(v) ? v : null;
  }
  async setCardRowUnits(mode, key, units) {
    const bucket = this.settings.cardRowUnitsByMode[mode];
    if (units === null) {
      delete bucket[key];
    } else {
      bucket[key] = units;
    }
    await this.saveSettings();
  }
  // [ID 6.6.23] Vertical/Horizontal 카드 높이 일괄 변경 및 Cmd+Z 원복용 배치 저장
  async setCardRowUnitsBatch(mode, entries) {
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
  async resetAllExpandedStates() {
    this.expandedSet.clear();
    this.collapsedFlowSet.clear();
    this.settings.cardRowUnitsByMode = { vertical: {}, horizontal: {} };
    this.settings.flowWindowSizes = {};
    this.settings.folderSortModes = {};
    await this.saveSettings();
  }
  async resetAllFolderOrders() {
    this.settings.folderOrderByMode = { flow: {}, vertical: {}, horizontal: {} };
    await this.saveSettings();
  }
  getFolderOrder(mode, parentPath) {
    return this.settings.folderOrderByMode[mode]?.[parentPath] || [];
  }
  async setFolderOrder(mode, parentPath, orderedPaths) {
    this.settings.folderOrderByMode[mode][parentPath] = orderedPaths;
    await this.saveSettings();
  }
  async clearFolderOrder(mode, parentPath) {
    delete this.settings.folderOrderByMode[mode][parentPath];
    await this.saveSettings();
  }
};
