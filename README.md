# Folder Board

English | [한국어](README.ko.md)

**Turn your vault into a clean, customizable 2D folder dashboard.**  
Stop scrolling up and down a narrow sidebar. See your folders and notes at a glance, shape the exact layout that fits your mind, and organize or edit notes in seconds.

> **Desktop only** · Obsidian `1.8.7+` · English & Korean

### What's New in 2.0.0
- **Unified Flow Board**: Merged Horizontal & Vertical modes into a single upgraded Flow board with N-column split snapping (6+ cols on ultrawide), persistent card border toggle, and **lossless automatic migration** of existing folder orders, split counts, and card heights.
- **Viewport-relative card sizes (`1/3 · 1/2 · 1c · ∞`) & dedicated footer**: Cards adapt cleanly to any monitor or window height without clipping, using a non-obscuring bottom footer with subtle `···` overflow dots.
- **Height Lock (`L` / 🔒) & ratio drag**: Lock any card's height (even with few files) or drag the bottom handle to resize by relative column ratio (auto-locks on release).
- **Per-folder sort override**: Switch Modified time ↔ Name sort independently per folder card from its footer.
- **One-handed wheel scrolling**: Scroll vertically over the focused card; scroll horizontally anywhere else on the board without holding `Shift`.

![Folder Board — Flow mode overview](https://raw.githubusercontent.com/jawoojo/folder-board/main/assets/flow-mode.png)

---

## Shape Your Own Clean Layout

Every vault is different—so Folder Board lets you arrange **folder order, card widths, and card heights** freely by dragging.

- **Order folders freely** — No more `01_`, `02_` name prefixes just to sort folders. Drag any folder header (or use `Shift + ←/→`) to place your most important folders right where you want them.
- **Drag left & right** between columns to snap cleanly to N columns (supports 6+ cols on ultrawide, auto-adjusts when Quick Edit opens) or toggle free pixel width anytime.
- **Drag up & down** on any card's footer to resize by relative column ratio, pick `1/3 · 1/2 · 1c · ∞`, lock card height (`L` / 🔒), override sort per folder, or batch-resize all cards at once (with `⌘/Ctrl+Z` undo).
- **One-handed horizontal wheel** — Scroll vertically inside the focused card, and scroll across the board horizontally anywhere else with a regular mouse wheel.

| Drag column width & splits | Drag card height or pick `1/3 · 1/2 · 1c · ∞` |
| :---: | :---: |
| ![Adjust column width by dragging](https://raw.githubusercontent.com/jawoojo/folder-board/main/assets/resize-columns.png) | ![Resize card height or pick presets](https://raw.githubusercontent.com/jawoojo/folder-board/main/assets/resize-rows.png) |

![Folder Board — Drag-split Grid mode](https://raw.githubusercontent.com/jawoojo/folder-board/main/assets/grid-mode.png)

---

## Edit Right Beside Your Folders

Hit `Space` on any note to toggle a real Obsidian split editor right next to your dashboard—full Live Preview and all your editor plugins work natively. Press `Enter` to start editing right there, `Esc` to return to the board, or close Quick Edit (`Space` / `Esc`) and press `Enter` whenever you want full-screen writing. Plain-text and code files (`.json`, `.txt`, `.yaml`, etc.) open right inside Obsidian, while unsupported binary files never accidentally launch external apps.

![Folder Board — Native Quick Edit split pane](https://raw.githubusercontent.com/jawoojo/folder-board/main/assets/quick-edit.png)

---

## Built for Effortless Daily Flow

- **Organize at keyboard speed** — Carry-move files across folders with arrow keys, drag-and-drop freely, or undo moves, pins, styles, and batch resizes anytime.
- **Keep key notes front and center** — Pin important files or subfolders to the top of any folder (drag pinned items to set their exact order), highlight names in 7 subtle pastel colors, and bold key titles—without touching your Markdown files.
- **Use it as a calm sidebar replacement** — Auto-pin the board, auto-collapse the left sidebar while browsing, and jump back from any note in one click (closing temporary tabs cleanly while protecting pinned ones).
- **Everything within reach** — Built-in access to Vault Switcher, Bookmarks, Settings, a customizable Startup Page, and an optional Recent Files card.
- **Feels 100% native** — Mirrors your File Explorer icons and colors (including `material-icon-theme`) and blends naturally into Minimal, Baseline, Things, and light/dark themes.

*Press `?` anytime inside Folder Board—or open **Settings → Folder Board**—for the built-in shortcut guide.*

---

**100% local & offline** · No network requests or telemetry · Non-destructive (`data.json` only) · [MIT License](LICENSE)

## Support
If you find this plugin helpful, consider buying me a coffee!

<a href="https://www.buymeacoffee.com/jawoojo" target="_blank"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" style="height: 40px !important;width: 145px !important;" ></a>