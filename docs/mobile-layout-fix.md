# Mobile layout overflow — diagnosis, fix, and regression guard

**Date:** 2026-09-16
**Reported by:** site visitor — "mobile layout broken when scrolling down" (Samsung device, screenshot)
**Affects:** all pages, mobile widths only (`lg:hidden` breakpoint), only after the page is scrolled
**Status:** fixed locally on branch, pending commit + deploy

---

## 1. Symptom

On a Samsung phone, after scrolling down, the entire page renders shrunk to roughly
two-thirds width, with the mobile navigation menu (Papers / Projects / AI Engine /
Get Involved) visible in the right-hand strip. At the top of the page, before any
scrolling, the layout is correct.

Not reproducible on iOS Safari (see §6).

---

## 2. Root cause

Three ingredients, each harmless alone:

1. **The header applies a blur once scrolled.** `header.tsx` toggles
   `bg-white/95 backdrop-blur-md shadow-sm py-3` when `window.scrollY > 20`.
2. **The mobile menu is an off-screen panel.** `fixed inset-0 ... translate-x-full`
   parks it one full viewport-width to the right when closed.
3. **The panel was a child of `<header>`.**

`backdrop-filter` (like `filter`, `transform`, `perspective`, `contain: paint`)
makes an element a **containing block for `position: fixed` descendants**. So the
moment the blur switched on, the menu panel stopped being viewport-fixed and became
effectively absolutely-positioned against the header box. At that point it is part
of the document's layout, and `translate-x-full` pushes real overflow to the right —
the document becomes twice the viewport width.

Samsung Internet responds to an over-wide document by shrink-to-fitting the whole
page. That is the squashed screenshot.

### Measured in headless Chromium

Same structure, blur toggled off then on:

```
plain   : scrollWidth 393, menu { left 393, top 0,  w 393, h 727 }   <- correct, viewport-fixed
blurred : scrollWidth 786, menu { left 393, top 60, w 393, h 50  }   <- broken, header-relative
```

Document width doubles, and the panel collapses to the header's own box.

### Secondary bug (same cause)

Opening the menu **while scrolled** produced a panel only as tall as the header
(~50px) instead of full-screen. Nobody reported this, but it followed from the same
containing-block change.

---

## 3. When it was introduced

Traced through git history. It was **not** the recent logo work.

| Commit | Date | Header state |
|---|---|---|
| `35fcff5` init | 2026-03-10 | Menu was an in-flow accordion (`max-h-0` → `max-h-96`). Blur present but always-on and harmless. **No bug.** |
| `fe6fe44` "add google sheets sync" | 2026-04-06 | Header rewritten: blur made scroll-conditional, accordion replaced with the `fixed inset-0 translate-x-full` slide-in panel, nested inside `<header>`. **Bug introduced here.** |
| `e1975720` "feat(header): replace text wordmark with I4R logo" | 2026-09-08 | Logo swap only. Did not touch the menu. |

The bug shipped in a large mixed-purpose commit and sat unnoticed for five months.
Worth skimming the rest of `fe6fe44` for anything else that rode along with it.

---

## 4. The fix

`src/components/layout/header.tsx` — the menu panel now lives outside `<header>`;
the component returns a fragment.

```jsx
return (
  <>
    <header className={...}>
      ...
    </header>

    {/* Mobile menu — must stay OUTSIDE <header>: the header's backdrop-blur
        (applied once scrolled) would become this fixed panel's containing block,
        pushing it into document flow and doubling the page width on mobile. */}
    <div className={cn(
      "fixed inset-0 bg-white z-40 transition-transform duration-500 ease-in-out lg:hidden",
      mobileOpen ? "translate-x-0" : "translate-x-full invisible pointer-events-none"
    )}>
      ...
    </div>
  </>
)
```

Two changes:

- **Panel moved out of `<header>`.** Nothing in its ancestor chain creates a
  containing block now, so `fixed` means viewport-fixed again.
- **`invisible pointer-events-none` added to the closed state.** Separate
  accessibility issue: the closed menu's links were still keyboard-focusable
  off-screen.

Markup, classes, and the slide animation are otherwise unchanged.

### Deliberately not done

`html { overflow-x: clip }` as a CSS backstop was considered and rejected. It would
clamp `scrollWidth`, which is exactly what the regression test measures — the result
would be a silently broken site with a green test suite.

---

## 5. Regression guard

The failure mode is silent: no console error, no build warning, no type error. A
rule nobody can see enforced is a rule that gets undone, so it is backed by a test.

### Files added

| File | Purpose |
|---|---|
| `playwright.config.ts` | Targets `BASE_URL` if set, otherwise starts `next dev` on :3000 itself. Pixel 5 viewport. |
| `tests/mobile-overflow.spec.ts` | The guard. |
| `.github/workflows/mobile-layout.yml` | Runs it on every PR and push to `main`. |
| `package.json` | Added `@playwright/test` devDependency and `test:e2e` script. |
| `.gitignore` | Playwright output directories. |

### What the test asserts

For each of the 10 routes (`/`, `/about`, `/blog`, `/games`, `/reports`, `/papers`,
`/projects`, `/tools`, `/contact`, `/newsletter`):

- `document.documentElement.scrollWidth <= clientWidth` at scroll top
- the same **after scrolling 400px** — the blurred header state, which is where this
  class of bug lives; a top-of-page-only check would have missed it entirely
- on failure, the widest offending element is named in the assertion message

Plus one behavioural test: open the menu while scrolled, assert the panel covers
more than 90% of viewport height. That catches the secondary bug directly.

---

## 6. Why iOS looked fine

The blur does apply on Safari — Tailwind v4 emits `-webkit-backdrop-filter`
alongside the standard property, confirmed by compiling `backdrop-blur-md`:

```css
.backdrop-blur-md {
  -webkit-backdrop-filter: var(--tw-backdrop-blur,) ...;
  backdrop-filter: var(--tw-backdrop-blur,) ...;
}
```

The difference is in how each browser reacts to an over-wide document:

- **Samsung Internet** auto-fits — rescales the whole page down to the wider width.
  Loud, obvious, visibly broken.
- **iOS Safari** does not rescale with `initial-scale=1`. It just permits a small
  sideways drag, which nobody notices unless they go looking.

Same defect underneath; one browser is noisy about it and the other is quiet.

WebKit may additionally differ on whether a backdrop-filtered ancestor contains
fixed descendants at all — untested, as no Safari was available during diagnosis.
Not load-bearing for the fix either way.

---

## 7. Setup steps

From the repo root.

```powershell
# 1. Install the runner. Use `install`, not `ci` — this regenerates
#    package-lock.json with @playwright/test, which CI depends on.
npm install
npx playwright install chromium

# 2. Run the suite — starts next dev itself, 11 tests
npm run test:e2e

# 3. Confirm the guard actually fails on the old code
git stash push -- src/components/layout/header.tsx
npm run test:e2e          # expect failures on every page
git stash pop

# 4. Workflow file
mkdir .github\workflows
#    then move mobile-layout.yml into it

# 5. Branch, commit, push
git checkout -b fix/mobile-header-overflow
git add src/components/layout/header.tsx playwright.config.ts tests/ .github/ `
        package.json package-lock.json .gitignore
git commit -m "Fix mobile header overflow: move menu panel outside blurred header"
git push -u origin fix/mobile-header-overflow
```

**GitHub secrets required** — repo → Settings → Secrets and variables → Actions:

- `NEXT_PUBLIC_SANITY_PROJECT_ID`
- `NEXT_PUBLIC_SANITY_DATASET`

Values are in local `.env.local`. The dev server cannot render pages without them,
so CI fails at startup if they are missing.

**After deploy:** reload on the reporting device, scroll down, confirm no shrink.
Then open the menu while scrolled and confirm it fills the screen.

---

## 8. The rule going forward

> A `position: fixed` overlay must never be nested inside an element carrying
> `backdrop-filter`, `filter`, `transform`, `perspective`, `contain: paint`, or
> `will-change` on any of those.

Those properties all establish a containing block, and `fixed` silently degrades to
"absolute, relative to that ancestor". Overlays, modals, drawers, and toasts belong
at the root of the tree — not nested inside styled chrome.

The rule is restated as a comment in `header.tsx` at the point where it matters, so
the next person tidying that file has the reason in front of them rather than having
to rediscover it.
