# Folder Board

English | [한국어](README.ko.md)

**Built because I grew tired of Obsidian's cramped single-column file tree.**  
Once a vault grows, scrolling up and down a narrow sidebar makes folders tedious to manage—and half of them end up forgotten. **Folder Board** lays your folders out across a spacious **2D overview so every folder works like a clean dashboard section**, letting you freely **resize column widths, adjust card heights, and lock (`🔒`) the exact layout** that fits your screen and workflow.

> **Desktop only** · Obsidian `1.8.7+` · English & Korean

![Folder Board — 2D Flow dashboard overview](https://raw.githubusercontent.com/jawoojo/folder-board/main/assets/flow-mode.png)

### What's New in 2.0.0
- **Unified Flow Board**: Merged Horizontal & Vertical modes into a single upgraded Flow board with N-column split snapping (6+ cols on ultrawide), persistent card border toggle, and **lossless automatic migration** of existing folder orders, split counts, and card heights.
- **Viewport-relative card sizes (`1/3 · 1/2 · 1c · ∞`) & dedicated footer**: Cards adapt cleanly to any monitor or window height without clipping, using a non-obscuring bottom footer with subtle `···` overflow dots.
- **Height Lock (`L` / 🔒) & ratio drag**: Lock any card's height (even with few files) or drag the bottom handle to resize by relative column ratio (auto-locks on release).
- **Per-folder sort override**: Switch Modified time ↔ Name sort independently per folder card from its footer.
- **One-handed wheel scrolling**: Scroll vertically over the focused card; scroll horizontally anywhere else on the board without holding `Shift`.

---

## Shape Your Own Clean Layout

Every vault is different—so Folder Board lets you arrange **folder order, column widths, card heights, and height locks** right on the board.

- **Order folders freely** — No more `01_`, `02_` name prefixes just to sort folders. Drag any folder header (or use `Shift + ←/→`) to place your most important folders right where you want them.
- **Drag column widths & splits** — Drag between columns to snap cleanly to N columns (supports 6+ cols on ultrawide, auto-adjusts when Quick Edit opens) or toggle free pixel width anytime.
- **Resize, lock & sort per card** — Hover a card's dedicated footer to pick `1/3 · 1/2 · 1c · ∞`, drag `↕` for custom relative height (auto-locks on release), toggle Height Lock (`L` / 🔒), or override sort order per folder. Batch-resize all cards at once with `⌘/Ctrl+Z` undo.
- **Highlight & pin key notes** — Press `=` for a 7-color pastel highlight palette, `⌘/Ctrl+B` for bold, or `P` to pin files and subfolders to the top—without touching your Markdown files.

| Drag between columns to snap splits | Drag `↕` to resize height (auto-locks) |
| :---: | :---: |
| ![Drag column border to change column splits](https://raw.githubusercontent.com/jawoojo/folder-board/main/assets/resize-columns.png) | ![Drag card footer handle to resize relative height](https://raw.githubusercontent.com/jawoojo/folder-board/main/assets/resize-rows.png) |

| Card footer: `1/3 · 1/2 · 1c · ∞` · Lock · Per-folder sort | 7-color pastel highlight palette (`=`) |
| :---: | :---: |
| ![Card footer controls for presets, height lock, and sort](https://raw.githubusercontent.com/jawoojo/folder-board/main/assets/card-footer.png) | ![7-color pastel highlight palette](https://raw.githubusercontent.com/jawoojo/folder-board/main/assets/highlights.png) |

---

## Edit Right Beside Your Folders

Hit `Space` on any note to toggle a real Obsidian split editor right next to your dashboard—full Live Preview and all your editor plugins work natively, while the board automatically adjusts its column splits to stay readable. Press `Enter` to start editing right there, `Esc` to return to the board, or close Quick Edit (`Space` / `Esc`) and press `Enter` whenever you want full-screen writing. Plain-text and code files (`.json`, `.txt`, `.yaml`, etc.) open right inside Obsidian, while unsupported binary files never accidentally launch external apps.

![Folder Board — Native Quick Edit split pane](https://raw.githubusercontent.com/jawoojo/folder-board/main/assets/quick-edit.png)

---

## Built for Effortless Daily Flow

- **One-handed wheel scrolling** — Scroll vertically inside the focused card, and scroll horizontally across the entire board anywhere else with a regular mouse wheel.
- **Organize at keyboard speed** — Carry-move files across folders with arrow keys, drag-and-drop freely, or undo moves, pins, styles, and batch resizes anytime.
- **Use it as a calm sidebar replacement** — Auto-pin the board, auto-collapse the left sidebar while browsing, and jump back from any note in one click (closing temporary tabs cleanly while protecting pinned ones).
- **Everything within reach** — Built-in access to Vault Switcher, Bookmarks, Settings, a customizable Startup Page, and an optional Recent Files card.
- **Feels 100% native** — Mirrors your File Explorer icons and colors (including `material-icon-theme`) and blends naturally into Minimal, Baseline, Things, and light/dark themes.

*Press `?` anytime inside Folder Board—or open **Settings → Folder Board**—for the built-in shortcut guide.*

---

**100% local & offline** · No network requests or telemetry · Non-destructive (`data.json` only) · [MIT License](LICENSE)

## Support
If you find this plugin helpful, consider buying me a coffee!

<a href="https://www.buymeacoffee.com/jawoojo" target="_blank"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" style="height: 40px !important;width: 145px !important;" ></a>