# Folder Board

English | [한국어](README.ko.md)

**A keyboard-first, 2D folder explorer and dashboard for Obsidian.**  
See your folders and notes across multiple columns at a glance, highlight and reorganize files with keyboard carry-move or drag-and-drop, and quick-edit notes in a native split pane — without digging through a narrow sidebar tree.

> **Desktop only** · Requires Obsidian `1.8.7+` · Auto-detects **English / Korean** (configurable in Settings)

![Folder Board — Flow mode with multi-column tree and text highlights](https://raw.githubusercontent.com/jawoojo/folder-board/main/assets/flow-mode.png)

---

## Screenshots

### Native Quick Edit (`Space`)
![Folder Board — Space Quick Edit native split pane](https://raw.githubusercontent.com/jawoojo/folder-board/main/assets/quick-edit.png)

### Drag-Split Grid Mode (`Vertical` / `Horizontal`)
![Folder Board — Vertical drag-split card grid](https://raw.githubusercontent.com/jawoojo/folder-board/main/assets/grid-mode.png)

---

## Why Folder Board?

- **See more, scroll less (`Flow` · `Vertical` · `Horizontal`)** — Switch between a borderless multi-column tree (`Flow`, default) and drag-to-split card grids (`Vertical` / `Horizontal`). Every mode remembers its own card order, column count, and card sizes independently.
- **Native Quick Edit loop (`Space` → `Space` → `Esc`)** — Press `Space` to preview any note in a real Obsidian right-split editor (full Live Preview & community plugin support). Press `Space` again to start typing immediately, click the `⤢` expand button (or `Esc → Enter`) to promote to full view without losing cursor/scroll position, or press `Esc` twice to return and close.
- **Fastest file triage in Obsidian** — Hold `Option/Alt + Arrows` to carry files across folders (release to drop), press `Option/Alt + 1–9` for one-key filing, jump 15 items at a time with `PageUp/PageDown` (`U`/`D`), or use `Shift + ↑/↓` multi-select with `⌘/Ctrl + C / X / V / Z`.
- **Non-destructive highlights & bold** — Press `=` (or `⌘/Ctrl + Shift + H`) to apply 7 mild pastel text highlights (starting with neutral gray) and `⌘/Ctrl + B` (or `*`) to bold file and folder names — without touching your Markdown files, with full `⌘/Ctrl + Z` undo and automatic rename/move tracking.
- **Works as a full sidebar replacement** — Auto-pin the board tab, optionally auto-collapse the left sidebar while browsing, return from any note with a 1-click header button (or custom hotkey), and access **Vault Switcher**, **Bookmarks** (`B`), and **Obsidian Settings** right from tab headers.
- **Obsidian-native visuals** — Mirrors your native File Explorer icons and colors (including `material-icon-theme` and custom icon packs) and adapts cleanly to **Minimal**, **Baseline**, **Things**, and other light/dark themes.

---

## 3 Layout Modes

| Mode | Best For | Controls |
| --- | --- | --- |
| **Flow** *(Default)* | Scanning an entire vault as a clean, continuous multi-column tree | Drag column gaps to resize width · Hover a folder's bottom edge for `S / M / L / ∞` (auto-grow) presets or drag up to `200` rows · Smooth wheel scroll inside large folders |
| **Vertical** | Multi-row card dashboard with vertical scrolling | Drag column gaps for `1–6` columns · Drag any card's bottom edge for `1/4`–`Full` height (double-click to toggle full/half) |
| **Horizontal** | Kanban-style board with horizontal scrolling | Exact `1–6` columns fit screen width + horizontal scroll overflow · Drag any card's bottom edge for `1/4`–`Full` height |

- **One-shot folder sort**: Click the sort button (`A↓Z`) in the toolbar to tidy the current folder (`A→Z`, `Z→A`, most items, recently modified) without locking manual drag reordering.
- **Optional Recent Files card**: Enable in Settings to show a virtual card of your `5 / 10 / 15 / 20` most recently modified notes at the vault root.
- **Startup page picker**: Use the home button in the board toolbar (or Settings) to auto-open Folder Board, a specific note, or any plugin command on launch.

---

## Essential Shortcuts

Press **`?`** anytime inside Folder Board (or open **Settings → Folder Board**) to view the complete cheat sheet.

| Category | Shortcut | Action |
| --- | --- | --- |
| **Navigate** | `↑` `↓` `←` `→` | Move across items, cards, and columns (`↑` at top focuses Search) |
| | `Tab` / `Shift + Tab` | Cycle to next / previous card |
| | `PgUp` / `PgDn` · `U` / `D` | Jump 15 items up/down inside current card (`Fn + ↑/↓` on Mac) |
| | `⌘/Ctrl + ↑/↓` · `←/→` | Jump to top/bottom of card · first/last card |
| | `1`–`9` | Jump directly to Nth card |
| | `Enter` / `⌘/Ctrl + Enter` | Open note or enter folder / open in new tab |
| | `Backspace` | Go to parent folder |
| | `⌘/Ctrl + F` or `/` | Search in board |
| | `B` / `?` | Open Bookmarks menu / Toggle shortcut cheat sheet |
| **Quick Edit & Fold** | `Space` | **File**: 1st press previews, 2nd press focuses editor · **Folder**: fold/unfold |
| | `Esc` | Quick Edit → return to board (2nd `Esc` closes Quick Edit) / clear selection |
| | `[` / `]` | Collapse / expand subfolders |
| **Organize & Style** | `Option/Alt + Arrows` | Carry & move selected items (release key to drop) |
| | `Option/Alt + 1`–`9` | Move directly to Nth card |
| | `Shift + ↑/↓` / `⌘/Ctrl + A` | Range multi-select / Select all in card |
| | `⌘/Ctrl + C / X / V / Z` | Copy / Cut / Paste / Undo last move or highlight/bold change |
| | `=` or `⌘/Ctrl + Shift + H` | Open 7-color text highlight palette (`1–7` pick · double-tap `=` toggles last color · `0` clear) |
| | `⌘/Ctrl + B` or `*` | Toggle bold on file or folder name |
| | `N` / `Shift + N` | New note / New folder in focused folder |
| | `F2` or `R` / `⌘/Ctrl + ⌫` | Inline rename / Move to trash |
| **Reorder Cards** | `Shift + ←/→` or Drag Header | Reorder cards (saved independently per layout mode) |

---

## Opening & Returning to Folder Board

- **File Explorer header button**: Click the grid icon (`⊞`) in the native File Explorer toolbar (`⌘/Ctrl + click` opens the active note's folder).
- **Ribbon icon**: Click the Folder Board icon in the left ribbon.
- **Note header return button**: Click the grid button next to `← →` in any note header to close the current unpinned tab and return to Folder Board (`Option/Alt + click` keeps the tab open; `⌘/Ctrl + click` opens that note's folder; pinned tabs are always protected).
- **Command Palette & Custom Hotkeys**:
  - `Folder Board: Open 2D Folder Board` (you can set a custom search alias in Settings)
  - `Folder Board: Open 2D Folder Board in current folder`
  - `Folder Board: Close current tab & return to Folder Board` — bind a hotkey in **Settings → Hotkeys** (recommended: `Ctrl + Shift + Enter`) to close any unpinned note tab or `Space` Quick Edit split and return straight to the board.

---

## Installation

### From Obsidian Community Plugins *(once listed)*
1. Open **Settings → Community plugins → Browse**.
2. Search for **Folder Board**, click **Install**, and **Enable**.

### Manual Installation
1. Download `manifest.json`, `main.js`, and `styles.css` from the latest GitHub Release.
2. Create the folder `<your-vault>/.obsidian/plugins/folder-board/`.
3. Copy the three files into that folder.
4. Reload Obsidian and enable **Folder Board** in **Settings → Community plugins**.

### Build from Source
```bash
npm install
npm run build
```

---

## Privacy & Local-Only Design

- **100% local & offline**: Folder Board makes **no external network requests**, collects **no telemetry**, and requires no accounts.
- **Non-destructive**: File/folder highlights, bold states, and custom card orders are stored only in Obsidian's standard plugin settings (`data.json`) and never modify your Markdown notes or frontmatter.
- **Safe file operations**: File renames and deletions go exclusively through Obsidian's official `FileManager` API so internal links and your trash preferences are always respected.

---

## License

[MIT](LICENSE)
