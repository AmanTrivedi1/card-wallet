---
name: mobile-ui-ux
description: Card Wallet design system and mobile UX standard. Use whenever creating, modifying, refactoring or reviewing any UI component or screen, including design tokens, theme, colours, typography, spacing, sizes, icons, SVG illustrations, layouts, headers, sheets, forms, buttons, copy, empty, loading, success, error, offline and permission states, accessibility, responsiveness, motion and navigation patterns, and when comparing a screen with its design.
---

# Mobile UI and UX

**Covers:** the token system, shared components, screen layouts, states, writing, accessibility, motion, trust.
**Elsewhere:** state logic, forms and Back handling in [react-native-development](../react-native-development/SKILL.md). Masking and screen capture in [security-privacy](../security-privacy/SKILL.md). File ownership in [clean-code-architecture](../clean-code-architecture/SKILL.md).

**The goal:** one design language. Changing a shared value in one place updates every screen that uses it. Screens with different purposes may be composed differently, but they share tokens, components, states and interaction patterns.

**Preserve the current look** unless a visual change was requested. Moving a value into a token must not change what people see.

## Must: design source

- `docs/design/` is the visual source of truth: [main screens](../../../docs/design/) and [Split](../../../docs/design/split/). Open the PNGs for the screen you change, and the [screen map](../../../docs/features/split-impleentation.md#screen-map) for Split. Never edit them during ordinary UI work.
- Do not redesign, add decoration or replace supplied assets. When no design exists, follow the closest existing screen. When one is missing or contradictory, say so and ask.
- Split behavior follows Splitwise. Its look follows this app.

## Must: design tokens

### Where each value lives

Every shared value has exactly one definition. Use NativeWind with Tailwind and the existing theme. Never add a second styling framework or theme file.

| Values                                                           | Only source                                            | How to use them                                                   |
| ---------------------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------- |
| Colours, light and dark, and accents                             | [colors.ts](../../../src/theme/colors.ts)              | `bg-card`, `text-accent`, or `useTheme().colors` for native props |
| Chart colours                                                    | `CHART_SERIES_COLORS` in the same file                 | `useCategoryColors` and `useSplitCategoryColors`                  |
| Text styles: font, size, line height and tracking together       | `@utility type-*` in [global.css](../../../global.css) | `type-title text-foreground`                                      |
| Radii and shadow                                                 | `@theme` in `global.css`                               | `rounded-xl`, `shadow-card`                                       |
| Welcome page sample card colours                                 | `:root` in `global.css`                                | `bg-card-gold`                                                    |
| Padding, margin and gap                                          | `--spacing-*` in `global.css`                          | `gap-space-sm`, `p-card`, `px-screen`, `pb-tab-bar`               |
| Shared heights: `button`, `input`, `touch`, `row`, `row-compact` | `--spacing-*` in `global.css`                          | `h-button`, `size-touch`, `min-h-row`                             |
| Other widths and heights                                         | Tailwind's scale, 1 unit = 4 px                        | `w-16`, `size-9`                                                  |
| Heights, padding, icon size and states of a control              | Its component in `src/components/ui/`                  | Use the component, never copy its classes                         |

People can resize text, buttons with inputs, and corners in Appearance. The steps are in [sizes.ts](../../../src/theme/sizes.ts), and `global.css` multiplies its Normal sizes by them. A new text size or radius must use the same `calc()`. Text on the welcome page’s sample cards keeps its size inside `CardSurface`. After changing a token, check the smallest and largest steps.

Colours flow one way: `colors.ts` → `getThemeVariables()` → CSS variables → classes. Native props and navigation read the same object. That is why an accent change reaches everything. `cn()` must know every custom token name, so register new ones in `src/utils/cn.ts`.

### Three levels

1. **Primitive:** raw scales, such as the type sizes, radii, spacing units and accent palette.
2. **Semantic:** purpose, such as `background`, `muted-foreground`, `destructive`, `screen-padding`.
3. **Component:** one control's look, such as `button-height` or `card-radius`.

Semantic and component tokens refer to primitives instead of repeating their values. Until a component value needs sharing between components, the shared component itself is its token.

### Standard values

Use these for new UI. They are what most of the app already uses.

| Thing                      | Value                                                                                                                                                                   |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Screen horizontal padding  | `px-screen` on every screen, already set by `Screen`, `FormScreen` and `HistoryList`. Rows, headers and empty states inside them add no side margin of their own        |
| Under the title            | 16 (`gap-space-md`, `mt-space-md` or `mb-space-md`) on a pushed screen, 24 (`mt-space-xl`) on a tab. Login and vault setup use `mb-space-2xl`                           |
| Gap between sections       | `gap-space-md`, or `mt-space-3xl` above a labelled section. Inside a group `gap-space-sm`. Label to field `gap-space-xs`                                                |
| Card                       | `Card`: `content` for text, `summary` for a main figure, `list` for rows, `flush` for rows with their own padding. Pass `onPress` to make it a button                   |
| Bottom sheet               | `BottomSheet`, `rounded-t-3xl`                                                                                                                                          |
| Button, input, icon button | `h-button`, `size-button` and `h-input` all follow `--spacing-button`                                                                                                   |
| List row                   | `min-h-row` 64, or `min-h-row-compact` 56                                                                                                                               |
| Screen title               | `ScreenHeader` picks the style: 34 without Back, 30 with it. `type-section` inside a screen                                                                             |
| Money in large type        | `type-amount` or `type-amount-sm`, never a title style                                                                                                                  |
| Item, row, body, detail    | `type-item`, `type-row-title`, `type-body`, `type-description`, `type-caption`, `type-small`                                                                            |
| Section label              | `FieldLabel`                                                                                                                                                            |
| Icon size                  | `ICON_SIZE` in `src/theme/icons.ts`: `sm` inline, `md` trailing, `lg` in rows and buttons, `xl` in a picture box, `badge` and `status` alone. `IconButton` sets its own |
| Icon stroke                | `ICON_STROKE.line`, or `ICON_STROKE.tick` for ticks. Leave it out for chevrons and small icons                                                                          |
| Pressed, disabled          | `active:opacity-70`, plus `opacity-60` when disabled. Never remove `active:*` after the first render: it rebuilds the control                                           |
| Divider and border         | 1 px `border-border`, `border-border-strong` for emphasis                                                                                                               |

### Adding or changing a token

- Never write Tailwind's numbered spacing, such as `py-3`, `mt-4` or `gap-[10px]`. ESLint rejects it. Use a name with one purpose when it fits, otherwise a step of the `space-3xs` to `space-5xl` scale. When you add a spacing token, add it to `src/utils/cn.ts` too.
- Give every text one `type-*` style and a colour. ESLint rejects loose fonts and sizes such as `font-body text-md`. Card numbers and codes with `tracking-card` are the exception.
- Reuse an existing token first. Add one when several places must change together, not for each isolated number.
- Name it for its purpose, not its value: `screen-padding`, not `space-24`.
- Define a value used only in classes in `global.css`. Define a value that native code also needs, such as an icon size, once in `src/theme/` and pass it to classes through the theme variables, the way colours work. Never type the same number in both.
- Changing a token's value is a visual change to the whole app. Ask first, then check several screens.

### Known gaps

The scrolling list in `SelectSheet` still writes its own card shell. Leave one-off sizes of large artwork icons, charts and illustrations where they are used.

## Must: components

- Use a shared component from `src/components/ui/` before writing markup.

| Need                                                     | Use                                                                                                                                                                                                                                                                                                                                                                                                             |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Screen, or form with a keyboard                          | `Screen`, `FormScreen`                                                                                                                                                                                                                                                                                                                                                                                          |
| Screen title                                             | `ScreenHeader`. Pass `back` on every pushed screen: it adds Back and uses the smaller title. The title always stays on one line and ends in “…” when it does not fit, so keep fixed titles short. Use `splitTitle` for the name of a group or person. Tabs leave it out                                                                                                                                         |
| Action fixed at the bottom                               | `FormScreen` with `action`, or `ScreenFooter` under a list                                                                                                                                                                                                                                                                                                                                                      |
| Coloured word in a heading                               | `AccentText`, because nested `text-accent` can keep an old accent                                                                                                                                                                                                                                                                                                                                               |
| Screen, tab or main list with nothing in it, or no match | `EmptyState` with a picture from `components/ui/illustrations.ts`. Actions go in as children. Only a small section between other content uses one line of text instead                                                                                                                                                                                                                                          |
| Action                                                   | `Button`: `primary`, `secondary`, `link`, `destructive`, `danger`, `warning`. Every button has the same side padding: never set it on a screen. Sizes are `xs`, `sm` and `lg`, set in `global.css`. Leave `size` out, so every button, icon button and `SegmentedControl` follows `--spacing-button`. Change that one line to resize the whole app. Use a different size on one screen only when the owner asks |
| Button with only an icon                                 | `IconButton`: a square with a 24 icon and the same sizes as `Button`. Leave `size` out. `primary` and `outline` beside a tab title, `square` like Back, `plain` without a background, `success` for a tick that is on. Put `gap-space-xs` between several. Pass `count` for things that wait behind it, say the number in `label` too, and hide the button when nothing waits if it has no other use            |
| Search over a list                                       | `SearchHeader`: a search icon that opens the field in the title's place. Pass `FilterButton` or another `IconButton` as `action`                                                                                                                                                                                                                                                                                |
| Filters over a list or chart                             | `FilterButton` beside the title, with the chosen values in the `summary` or `subtitle` line. One filter opens a `SelectSheet`, several open a `FilterSheet` like `search-filter-sheet.tsx`                                                                                                                                                                                                                      |
| Text people read once                                    | `InfoButton` as the header's `action`: it opens the text in a sheet. Pass `message`, or children for several facts. Keep cost and warning text visible on the screen, and privacy text too unless a later step shows what is shared before saving                                                                                                                                                               |
| Back                                                     | `ScreenHeader back`. In a skeleton whose title is a name still loading, `ScreenHeaderSkeleton`. Never `BackButton` alone, except above a picture and name in the middle, as in `person-header.tsx`                                                                                                                                                                                                              |
| Text field with label and error                          | `FormField` with `Input`. Its `type` sets the keyboard, autofill and example for a name, email or password                                                                                                                                                                                                                                                                                                      |
| Box that opens a list or picker                          | `SelectField`, or `FieldButton` for another picker, and `TripDateField` for a date                                                                                                                                                                                                                                                                                                                              |
| Choose one                                               | `SegmentedControl` for 2–4, `Chip` for a few, `SelectSheet` for many                                                                                                                                                                                                                                                                                                                                            |
| Choose a size on a scale                                 | `StepSlider`                                                                                                                                                                                                                                                                                                                                                                                                    |
| Settings line, or a switch                               | `SettingsRow`, with `isOn` for a switch and `isSelected` to choose one of a few with details. Pass `picture` for a logo before the text, `action` for a button or icon after it, `tone` for a warning or destructive label, and `opensBrowser` for a web page                                                                                                                                                   |
| Short task over a screen                                 | `BottomSheet`                                                                                                                                                                                                                                                                                                                                                                                                   |
| Final or destructive choice                              | `ConfirmSheet`. `tone` says how serious it is: `danger` can’t be undone, `warning` can be undone but affects someone, `accent` is harmless. Pass children and `canConfirm` only when something must be typed first                                                                                                                                                                                              |
| Whole-screen loading or problem                          | `StatusScreen`. Pass `loading`, or `onRetry` when trying again can help, and `corner` for an `IconButton` at the top right                                                                                                                                                                                                                                                                                      |
| Content loading for the first time                       | A skeleton built from `Skeleton` inside one `SkeletonGroup`. See [Skeletons](#skeletons)                                                                                                                                                                                                                                                                                                                        |
| Loading with no known layout                             | `LoadingState`, or `StatusScreen loading` for a whole screen                                                                                                                                                                                                                                                                                                                                                    |
| Headings inside a paged list                             | `groupOf` on `HistoryList`. Without it, items with `occurred_on` are grouped by month                                                                                                                                                                                                                                                                                                                           |
| Pull down to refresh                                     | `onRefresh` on `Screen` or `HistoryList`. Both use `usePullToRefresh`                                                                                                                                                                                                                                                                                                                                           |
| Failed load inside a screen                              | `RetryNotice`. Pass `isRetrying` when old data stays visible, and `isFirstLoad` when the screen has nothing else to show                                                                                                                                                                                                                                                                                        |
| Outcome of an action                                     | `StatusBadge` with an icon and a message                                                                                                                                                                                                                                                                                                                                                                        |
| Inline problem, or success that must stay                | `Notice`, and `CardRefreshNotice` for a failed refresh                                                                                                                                                                                                                                                                                                                                                          |
| Short success after saving                               | `toast.add({ title })` from `lib/toast`, called after the navigation when no confirmation screen follows. `Toaster` in the unlocked layout shows it. Pass `action` only to undo what was just done: the same toast then shows a ring for the time left, a tap undoes and a swipe up closes it. Never for an error or anything the person must act on                                                            |

- Choose a variant instead of overriding a component's height, colour, radius or font through `className`. Pass only layout, such as margin, width and flex.
- If two or more screens need a look that no variant offers, add a variant to the component. If only one does, question the need first.
- Extract a shared component when a second real use appears. Do not build components for imagined uses.
- Components set no outer margin. The parent passes it.
- Write class names in full so Tailwind can find them. Pick between complete strings instead of building one. Merge with `cn()`. Write line heights as unitless `calc()` values.

### Hardcoded values

Do not write these in feature code: colour codes, raw palette classes such as `bg-blue-400`, arbitrary font sizes or spacing such as `text-[13px]`, a repeated fixed height, a new radius or icon size, or inline styles that repeat a design value.

`npm run check` rejects loose colours, spacing, text styles, pixel sizes, icon sizes, button padding and off-style wording. The rules are `DESIGN_RULES` and `WORDING_RULES` in `eslint.config.js`. Fix the code instead of disabling a rule.

These are fine when needed: safe-area and window calculations, chart and SVG geometry, animated values, percentages for a specific layout, colours that come from data such as an accent swatch, and the shades mixed in `cover-shades.ts`. Over artwork that stays dark in both modes, use `text-on-artwork` and `bg-scrim`.

## Must: screen layouts

Start from the matching pattern. Do not invent a new header, padding or action position.

| Pattern             | Structure                                                                                                             | Follow                                             |
| ------------------- | --------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| **Tab home**        | Small context line, title with accent word, summary, sections. Bottom padding clears the tab bar (`pb-tab-bar`)       | `app/(app)/(tabs)/bills.tsx`                       |
| **Form**            | Back and title, fields with labels, one action fixed in the footer, problem shown just above it                       | `split/groups/components/group-form.tsx`           |
| **Details**         | Back and title, main fact in large type, grouped facts, related links, destructive action last                        | `split/settlements/components/payment-details.tsx` |
| **Long list**       | List header with title and filters, rows, loading, empty and error inside the list, more on scroll                    | `split/shared/history-list.tsx`                    |
| **Group or friend** | Back and two-colour name, `BalanceCard` with the picture on its right, `ListHeading`, dated rows, floating add button | `split/groups/components/group-ledger.tsx`         |
| **Review**          | What will happen in plain words, the exact amount, confirm in the footer, edit as a link                              | `split/settlements/components/payment-editor.tsx`  |
| **Destructive**     | Title, badge, consequence, warning if money is owed, red action in the footer, cancel as a link                       | `split/groups/components/group-delete.tsx`         |
| **Sheet**           | Handle, title, short content, action. Taller content scrolls inside                                                   | `components/ui/confirm-sheet.tsx`                  |
| **Status**          | Centred message, one way forward                                                                                      | `components/ui/status-screen.tsx`                  |

- One purpose and one primary action per screen. The most important number or decision comes first.
- The primary action sits in the footer on forms, reviews and destructive screens. Secondary actions are links below or beside it.
- Show common choices and move rare ones behind a sheet or second step. A menu with a single option should be that option.
- Keep rows compact. Group related rows in one card under a `FieldLabel` instead of giving each a large card.

### Navigation

- Keep the five tabs fixed. Open details as a pushed screen and short choices as a sheet.
- Return people to where they came from. After saving, show the saved thing, not an empty form.
- Tapping the same kind of row opens the same kind of screen everywhere.

## Must: usability

| Heuristic (Nielsen)     | Here it means                                                                            |
| ----------------------- | ---------------------------------------------------------------------------------------- |
| Visibility of status    | Every tap responds at once. Buttons show `loading`. A saved result is visible.           |
| Match the real world    | Money, dates and bank words as people use them. No database or crypto terms.             |
| Control and freedom     | Back and Cancel always work, except while saving. Deleted Split entries can be restored. |
| Consistency             | The same action has the same name, place, icon and component everywhere.                 |
| Error prevention        | Preview money before saving. Confirm deletions. Warn when money is still owed.           |
| Recognition over recall | Show names, icons and last four digits. Prefill known values and keep them editable.     |
| Flexibility             | Offer quick copy, scan and import without making them the only way.                      |
| Minimal design          | Remove text and decoration that does not help the decision.                              |
| Recover from errors     | Say what happened, whether anything was saved and what to do next.                       |
| Help                    | One short hint beside the control, not a separate help page.                             |

### Forms

- Every field has a visible label. A placeholder is an example, never the label.
- Use the right keyboard. Show an error under its field in words that say how to fix it, and keep what was typed.
- Ask only for what is needed now. Mark optional fields in the label.
- Lock fields while saving and while the outcome is unknown.

## Must: states

Design every state that can occur, with these patterns:

| State              | Pattern                                                                                                                                                                                     |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| First load         | The screen's skeleton. Use a spinner only where [Skeletons](#skeletons) allows it. No empty message yet.                                                                                    |
| Empty              | What belongs here and one action to add it. Tell "nothing yet" from "no match" and offer to clear filters.                                                                                  |
| Success            | Show the result itself. Use a confirmation screen only for a major step, such as card saved.                                                                                                |
| First-load failure | `StatusScreen onRetry`, or `RetryNotice isFirstLoad` in place. Without internet both show `OfflineState`.                                                                                   |
| Refresh failure    | Keep the data and show `RetryNotice` saying it may be old.                                                                                                                                  |
| Refused save       | Why, and what to change. Keep what was typed.                                                                                                                                               |
| Unknown outcome    | "Couldn't confirm". Lock the fields, retry the same request, confirm before leaving.                                                                                                        |
| Offline            | Nothing loaded: `OfflineState`. Data on screen: keep it with a `RetryNotice`. Saving: stay on the form and keep what was typed. Never claim something was saved. There is no offline entry. |
| Permission         | Explain before asking. When blocked, say what stops working and offer "Open settings" or manual entry.                                                                                      |
| Unavailable        | Deleted, left or no access. Say so and give a way back. Never show it as zero or settled.                                                                                                   |

### Skeletons

- **When a data-dependent screen or component changes its layout, review and update its skeleton in the same change.**
- Keep it beside that component as `<name>-skeleton.tsx`. It only draws: no data, rules or navigation.
- Match what will appear: the same `Card` variant, spacing, row heights and order, with 2–4 rows for a list. Give each tab or filter with a different layout its own skeleton.
- Draw every grey shape with `Skeleton`, which adds the shimmer. Only a ring, which the light cannot sweep across, uses `animate-skeleton`.
- Stand in for text with `<Skeleton text="type-amount" className="w-1/2" />`, using the real text's style. It keeps the line height when the style changes. Size other shapes with the real element's classes.
- For a form field use `FieldSkeleton`, and for rows the feature's shared rows skeleton.
- When you add a screen that loads data, or check skeletons, also search for `<StatusScreen loading`, `LoadingState` and blank waits. Each one needs a skeleton unless the last point here allows a spinner.
- Include the buttons fixed at the bottom or floating over the list, as real buttons without `onPress`, which disables them.
- Keep titles, Back, tabs, filters and known labels as real elements. Keep anything tappable outside `SkeletonGroup`, because it reads as a single "Loading".
- Show it only while there is no data. A refresh keeps the content. Never add a delay, and never use realistic card numbers, names or amounts.
- Keep the spinner for buttons, reading a PDF, short checks before an action, and screens whose content is not known yet, such as opening the vault.

## Must: icons and illustrations

- Use `lucide-react-native` with the sizes and strokes above and a theme colour. One icon means one thing across the app.
- Illustrations are local SVGs drawn with `react-native-svg`. Give a feature one style: same line weight, detail and shading, using the shades in `split/shared/cover-shades.ts` so they follow the accent.
- Size an illustration by its container and keep its aspect ratio. Empty states use one illustration at most, below the size that pushes the action off a small screen.
- Never use remote images, emoji or stock art. The only exception is a bank's card picture, shown with `CardPicture` from the private `card-pictures` bucket. Text over it uses `text-on-artwork text-shadow-artwork`, or `text-on-light-artwork` when the card has `hasLightBackground`, and never covers a printed logo. Record the source and licence of third-party marks beside them.

## Must: writing

- Short, plain sentences in sentence case. Name the action on the button: "Delete group", not "OK".
- Say who owes whom in words. Never blame the person or show raw errors, codes or stack traces.
- When something fails, start with "Couldn’t", then say what to do: "Couldn’t load your groups. Try again in a moment." Never blame the connection in a loading message: the shared parts add "No internet." when that is the reason. Saving, login and unlock messages may mention it. Do not write "We couldn’t", "Could not", "Unable to", "Please" or "Retry".
- When a refresh fails, write "Couldn’t refresh. These details may be out of date."
- Write "Log in" and "Log out", never "Sign in" or "Sign out". Use the curved apostrophe (’).
- Keep copy in `<feature>.messages.ts`. Reuse the existing wording for the same situation.
- Never promise what the app cannot confirm, such as a reminder while notifications are off.

## Must: accessibility and responsive layout

- Give controls an `accessibilityRole`, a label when there is no visible text, and `accessibilityState` for selected, checked, disabled and busy. Mark titles as `header`. Hide decorative art from screen readers.
- Touch targets are at least 48 × 48 dp. Use `hitSlop` when the visual is smaller. `SegmentedControl` is 48 high, and each tab's `hitSlop` covers its full height.
- Contrast is at least 4.5:1 for text and 3:1 for large text and essential icons, in light, dark and every accent.
- Never rely on colour alone. Pair it with words, a sign or an icon.
- Text stays readable at 200% font size. Use `min-h-*`, not `h-*`, for anything that holds sentences. Never turn off font scaling to protect a layout.
- Focus order follows reading order. Announce errors with `Notice`, which is a live region.
- Use flexible widths, not fixed ones. Support 320 dp phones, large phones, long names, large amounts and several currencies. Wrap or truncate names on purpose. Never hide an amount.
- Every full screen starts with `Screen` or `FormScreen`, or with `ScreenArea` when it has its own list. Never use `SafeAreaView`: it adds its space after the first frame, so the screen opens too high and drops.
- Preserve safe areas, system bars and scrolling with the keyboard open.

## Must: motion and feedback

- Every press shows feedback through the shared opacity. Every wait over a moment shows progress on the control that started it.
- Use small, functional motion only. Today that is the pressed state, the sheet slide, the skeleton shimmer, the `SearchHeader` swap, the `StepTransition` slide, the light and dark toggle, a paid bill's tick and move, the `Toaster` slide, the toast's swipe and time ring, and the light around the Admin row (`EdgeLight`, only there). Draw any ring that fills or empties with `ProgressRing`. When one step replaces another inside a route, wrap both in `StepTransition` and pass a higher `step` for the later one. Never swap whole screens with a bare early return, except loading and error states. Define class animations in `global.css`, like `--animate-shimmer`, and Reanimated durations in `src/theme/motion.ts`. Respect the system's reduced-motion setting.
- Keep feedback near its cause. When the person must decide, use a `ConfirmSheet`, never Android's `Alert`.

## Must: privacy and trust

- Mask card numbers and CVVs by default. Reveal and copy only on request.
- Show amounts exactly, with their currency. Never add different currencies together.
- Say plainly what others will see before anything is shared.
- The app records payments and never moves money. Do not imply otherwise.

## Prefer

- Changing words or order before adding a control.
- An inline message beside the problem over an alert.
- Undo or restore over an extra confirmation, when the action can be reversed.
- Showing the owner two or three options when a new visual direction is needed.

## Avoid

| Anti-pattern                                              | Instead                                  |
| --------------------------------------------------------- | ---------------------------------------- |
| Copying a button's classes to change one thing            | A variant on `Button`                    |
| The same number in `global.css` and a TypeScript constant | One definition passed through the theme  |
| `` `bg-${tone}` ``                                        | A map of complete class names            |
| A new header or padding for one screen                    | The matching layout pattern              |
| A full-screen spinner over data that is already visible   | Keep the data and show progress in place |
| A disabled button with no explanation                     | Say what is missing                      |
| Default React Native styling, new gradients or shadows    | Tokens and existing components           |

```tsx
// Bad: bypasses the theme, the button and font scaling.
<Pressable style={{ height: 56, backgroundColor: "#c6f36a", borderRadius: 16 }}>
  <Text className="text-[16px]">Save</Text>
</Pressable>

// Good
<Button title={messages.save} loading={saving} onPress={submit} />

// Native props read the same tokens as the classes.
const { colors } = useTheme();
<Bell color={colors.accent} size={ICON_SIZE.lg} strokeWidth={ICON_STROKE.line} />;
```

## Reviewing UI

Look for hardcoded or repeated values, components that bypass tokens, look-alike components, needless overrides, missing variants and CSS values that differ from native ones. Report each with its place and the token or component to use. Propose consolidation; do not start it unasked.

These searches find most problems. Judge each hit against the exceptions above:

```bash
grep -rnE "#[0-9a-fA-F]{6}\b|rgba?\(" src --include=*.tsx
grep -rnE "(bg|text|border)-(red|blue|green|orange|purple|pink|rose|gray|zinc)-[0-9]+" src --include=*.tsx
grep -rnE "(text|h|w|p[xytblr]?|m[xytblr]?|gap|rounded)-\[" src --include=*.tsx
grep -rnE "style=\{\{" src --include=*.tsx
```

`src/theme/__tests__/colors.test.ts` checks the palettes and the variables they produce. ESLint keeps features out of `components/ui`.

## Verify

**Design system**

- [ ] Existing tokens, components and variants are reused, and no shared value was hardcoded or defined twice.
- [ ] Typography, spacing, sizes, radii and icons follow the standard values.
- [ ] The screen follows a layout pattern, or the report says why not.
- [ ] A changed token or shared component was checked on several screens that use it.

**Experience**

- [ ] Compared with the design PNG, or with the closest screen when none exists.
- [ ] Checked every state in the table that can occur, and the copy in each.
- [ ] Checked light, dark, another preset accent and a custom accent.
- [ ] Checked 200% text, a narrow screen, long names and large amounts, with the keyboard open on forms.
- [ ] Checked labels, touch targets, focus order, Back, and disabled and loading actions.
- [ ] Looked at it on the Android emulator when one is running. Otherwise reported it as not visually checked.

On the emulator, ask the user to sign in or unlock, and mask card details in dumps. Going Back past the first screen or force-stopping the app locks the vault.
