# uistax

**Same prompt. Same model. A better screen.**

Design rules, components and screens that your AI coding agent reads before it writes UI. Works with Claude Code, Cursor and any agent that reads `AGENTS.md`. React and Flutter. Free, MIT.

```bash
npx uistax init
```

| No rules | With uistax rules and theme |
|---|---|
| <img src="docs/settings-none.webp" width="330" alt="Settings screen generated without rules: purple gradient card and rainbow icons"> | <img src="docs/settings-paper.webp" width="330" alt="Settings screen generated with uistax rules: calm cards and one accent"> |

One run each, unedited. The output without rules was already polished. What changed is the look and the structure. [Read the test](https://uistax.com/blog/claude-with-and-without-design-rules).

## Use it

```bash
npx uistax init                    # rules into CLAUDE.md (--agent cursor|agents)
npx uistax add settings home       # copies the source into your project
npx uistax list
claude mcp add uistax -- npx uistax mcp
```

MCP tools: `get_rules`, `list_items`, `get_item`.

Prefer not to install anything? Copy [RULES.md](./RULES.md) into your `CLAUDE.md`, then add a theme: [Paper](./theme-paper.md) (light) or [Midnight](./theme-midnight.md) (dark). The components and screens in the CLI use Paper.

## What is free

| Item | React | Flutter |
|---|---|---|
| Screens: home, onboarding, settings | yes | yes |
| Components: button, input, card, list-row, badge, skeleton, empty-state, error-state | yes | yes |
| pwa | yes | no |
| Theme: Paper | light and dark | light only |

Screens take their content as props and show sample invoicing data ("Ledgerly") until you pass your own. `home` and `settings` are pages with a sidebar on wide React screens; the sidebar links to `/` and `/settings` (change with the `nav` prop). They do not include a router: buttons do nothing until you pass handlers.

## React
Files go to `src/uistax/` (`--dir` to change). Needs React 18+ and a bundler that imports CSS (Vite, Next.js). Components import `uistax.css` themselves. Dark mode follows the operating system; if your app is light only, delete the `prefers-color-scheme` block in that file.

```tsx
import Home from "./uistax/screens/Home";
export default () => <Home invoices={myInvoices} onCreate={createInvoice} />;
```

## Flutter
Files go to `lib/uistax/`. Needs Flutter 3.27+. Use the theme, or the screens will not look as designed:

```dart
import 'uistax/app/theme/paper_theme.dart';
import 'uistax/screens/dashboard_screen.dart'; // "home"

MaterialApp(theme: buildPaperTheme(), home: const DashboardScreen());
```

## PWA
Call `registerPwa()` from `src/uistax/pwa/registerPwa.ts` in production builds, then set your app name in `public/manifest.webmanifest` and replace the icons. The service worker is network first and keeps the app shell and static files for offline use; it never stores `fetch` responses. It assumes the app is served from the domain root.

## Whole apps

Everything here is free and stays MIT. There is also a paid set of twelve finished apps with all the code, made by the same people. [Try them live](https://uistax.com/#apps).

[<img src="docs/apps.webp" width="800" alt="Four of the paid apps: a photo studio, a product launch page, a new homes site and a flipbook studio">](https://uistax.com/#apps)

[uistax.com](https://uistax.com) · [@uistax](https://x.com/uistax) · Issues and rule ideas are welcome.
