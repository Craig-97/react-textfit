# @craig-97/react-textfit

[![npm version](https://img.shields.io/npm/v/@craig-97/react-textfit)](https://www.npmjs.com/package/@craig-97/react-textfit)

Shrinks text to fit its container in React, between a `min` and `max` font size, and fits it again whenever the space changes.

**[Live demo](https://craig-97.github.io/react-textfit/)**: every feature as an interactive story you can resize and edit.

![A £1,250,000.00 balance in boxes 360, 240 and 150px wide. With plain CSS at 40px it's cut off in the two narrower boxes; TextFit fits it at 40, 36 and 22px.](docs/images/resizing.png)

_In every example, a dashed outline marks the box the text is fitted to, and each caption gives the size TextFit chose. The images are screenshots of the real component; `npm run screenshots` regenerates them._

It's built for the cases that break simpler fitters: long numbers (balances, stakes, multipliers), strings that are three times longer in another language, screens that resize or rotate, rows of buttons whose labels should all match, and values that count up without the text jumping around in size.

![A "Place bet" button in English, German, Portuguese and Greek. With plain CSS the three translations run off the button; TextFit wraps them onto two lines and fits them at 17px.](docs/images/localisation.png)

- Single-line or wrapping text, fitted to both width and height (or width only)
- Fits again when the container resizes, the text changes, `max` changes, or a web font finishes loading
- `groupId`: a set of texts all render at the smallest size any of them needs
- `shrinkWrap`: for a box that's as wide as its own text, such as a pill or an inline label
- `measureChildren`: size against a final value so a count-up or timer never changes size
- Works with React 18 and 19, server rendering included, with no dependencies

## Install

```bash
npm install @craig-97/react-textfit
```

The styles are added to the page when you import the package, so there's no stylesheet to load.

## Usage

`TextFit` fills its parent, so give the parent a size:

```tsx
import { TextFit } from '@craig-97/react-textfit';

const Balance = ({ amount }: { amount: string }) => (
  <div style={{ width: 160, height: 40 }}>
    <TextFit mode='single' min={10} max={32}>
      {amount}
    </TextFit>
  </div>
);
```

`mode='single'` keeps the text on one line, `mode='multi'` (the default) lets it wrap, and `widthOnly` fits the width but lets the box grow taller:

![One sentence in the same box: tiny on one line in single mode, wrapped over three lines in multi mode, and much larger with widthOnly, where the box grows to five lines tall.](docs/images/modes.png)

### Which prop do I need?

| Your text…                                                                      | Use                                   |
| ------------------------------------------------------------------------------- | ------------------------------------- |
| sits in a box of a set size                                                     | just `min`, `max` and `mode`          |
| can make its box taller, but not wider (a headline)                             | `widthOnly`                           |
| is one long word, or text with no spaces                                        | `breakAll`                            |
| is in a box as wide as its text (a pill, a label beside a control)              | `shrinkWrap` (single line)            |
| should fit again when something outside its box resizes, though its box doesn't | `watchRef`                            |
| changes while shown, but its size mustn't (a count-up, a timer)                 | `measureChildren`                     |
| should match other texts' size (a row of buttons)                               | `groupId` in a `TextFitGroupProvider` |

## Props

`TextFit` also takes any `div` attribute (`id`, `data-*`, `aria-*`, event handlers and so on), which go on the element that holds the text, and forwards its `ref` to the outer container.

| Prop                 | Type                             | Default   | Description                                                                                                                                                   |
| -------------------- | -------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `children`           | `ReactNode`                      | –         | The text or elements to fit.                                                                                                                                  |
| `min`                | `number`                         | `1`       | Smallest font size, in px.                                                                                                                                    |
| `max`                | `number`                         | `100`     | Largest font size, in px. Changing it starts the text again from the new size, with no need to remount.                                                       |
| `mode`               | `'single' \| 'multi'`            | `'multi'` | `'single'` keeps the text on one line; `'multi'` lets it wrap. Both fit width and height.                                                                     |
| `breakAll`           | `boolean`                        | `false`   | Break lines at any character rather than between words. `multi` mode only.                                                                                    |
| `widthOnly`          | `boolean`                        | `false`   | Fit the width only, and let the container grow as tall as the text. Not with `groupId`.                                                                       |
| `shrinkWrap`         | `boolean`                        | `false`   | For a box as wide as its text. See [Shrink-wrapped boxes](#shrink-wrapped-boxes). `single` mode only.                                                         |
| `measureChildren`    | `ReactNode`                      | –         | Fit to this instead of `children`, which is still what's shown. See [Count-ups and timers](#count-ups-and-timers).                                            |
| `groupId`            | `string`                         | –         | Join a group in the nearest `TextFitGroupProvider`. See [Matching sizes](#matching-sizes). Not with `widthOnly`.                                              |
| `watchRef`           | `RefObject<HTMLElement \| null>` | –         | Another element whose resizing also fits the text again, such as `document.documentElement` for the window. Observing big or busy elements costs performance. |
| `throttle`           | `number`                         | `50`      | How often a resize can fit the text again, in ms.                                                                                                             |
| `className`          | `string`                         | –         | Class for the element that holds the text.                                                                                                                    |
| `containerClassName` | `string`                         | –         | Class for the outer container.                                                                                                                                |

## Matching sizes

Give a set of `TextFit`s the same `groupId` inside a `TextFitGroupProvider`, and they all render at the smallest size any one of them needs, so a row of buttons doesn't end up with a different size on every label.

```tsx
import { TextFit, TextFitGroupProvider } from '@craig-97/react-textfit';

<TextFitGroupProvider>
  {stakes.map((stake) => (
    <button key={stake}>
      <TextFit mode='single' max={20} groupId='quick-stakes'>
        {stake}
      </TextFit>
    </button>
  ))}
</TextFitGroupProvider>;
```

![Quick-stake buttons 1, 5, 25, 100 and 1,000. Fitted on their own they range from 30px down to 18px; with groupId all five are 18px.](docs/images/group.png)

One provider can hold any number of groups. Only grouped `TextFit`s re-render when a group's size changes.

## Shrink-wrapped boxes

When a `TextFit` sits in a box that's only as wide as its text (an inline or `width: auto` parent), shrinking the text shrinks the box, which counts as a resize and fits the text again. With `groupId`, that can flicker between sizes before it settles.

`shrinkWrap` stops that. It renders a hidden copy of the text at `max` that sets the container's width, so the container only gets narrower when its parent squeezes it, and grows back when there's room. A box whose width the layout sets (a fixed or `width: 100%` button) doesn't need it.

For wrapping text, or `measureChildren`, in such a box, use `watchRef` instead.

## Count-ups and timers

Text that changes while it's shown would normally be fitted again on every change, so a count-up from £0.00 to £12,500.00 would get smaller as it went. Pass the final, widest value as `measureChildren`: the size is fitted to that from the first render, and stays the same while `children` counts up.

```tsx
<TextFit mode='single' max={48} measureChildren={formatMoney(target)}>
  {formatMoney(current)}
</TextFit>
```

![Three frames of a count-up: £0.00, £842.10 and £12,500.00. Fitted to each frame, the text drops from 42px to 32px at the end; with measureChildren every frame is 32px.](docs/images/count-up.png)

This only works if `children` is never wider than `measureChildren`, so use an easing that doesn't overshoot the target.

## Styling

The styles use `:where()`, which has no specificity, so any CSS of your own that targets the classes below, or your `className` and `containerClassName`, wins over them.

| Class                | Element                                                          |
| -------------------- | ---------------------------------------------------------------- |
| `.rtf`               | The outer container                                              |
| `.rtf__text`         | The element that holds the text                                  |
| `.rtf__text--single` | The text, in `single` mode                                       |
| `.rtf__measure`      | The hidden copy that's measured, with `measureChildren`          |
| `.rtf__sizer`        | The hidden full-size copy that sets the width, with `shrinkWrap` |

You can also set these custom properties on `TextFit` or any ancestor:

| Property                          | Default  | Sets                                                  |
| --------------------------------- | -------- | ----------------------------------------------------- |
| `--textfit-text-align`            | `center` | The text's alignment                                  |
| `--textfit-white-space`           | `normal` | Wrapping; `pre-line` keeps the text's own line breaks |
| `--textfit-container-line-height` | `normal` | The container's line height                           |

## Testing

`measureChildren` and `shrinkWrap` put a hidden copy of the text in the DOM, marked `data-textfit-measure`, so a query like `getByText` would find the text twice. Tell Testing Library to skip it in your test setup:

```ts
import { configure } from '@testing-library/react';

configure({ defaultIgnore: 'script, style, [data-textfit-measure]' });
```

jsdom does no layout, so in tests the text stays at `max` unless you stub sizes such as `scrollWidth` and `offsetWidth`.

## How it works

`TextFit` sets the text to `max`, then steps it down a pixel at a time until the text's `scrollWidth` and `scrollHeight` fit the container's `offsetWidth` and `offsetHeight`, or it reaches `min`. A `ResizeObserver` on the container (and on `watchRef`'s element) fits it again on resize, throttled by `throttle`. It also fits again when the text or `max` changes, and on the `document.fonts` `loadingdone` event, since text fitted in a fallback font is a different width once the real one loads.

## Development

```bash
npm install
npm test             # Vitest, in watch mode
npm run ts-compile   # TypeScript
npm run lint         # ESLint, zero warnings
npm run format       # Prettier
npm run build        # ESM, CommonJS and type declarations into dist/
npm run screenshots  # Regenerate the README images in docs/images, using your installed Chrome
npm run storybook    # The demo site, at http://localhost:6006; it deploys to GitHub Pages from main
```

## Releasing

1. Update `version` in `package.json`, commit and push.
2. Create a GitHub release with a matching tag, such as `v1.2.0`. The publish workflow checks the tag matches `package.json`, runs the checks, and stages the release on npm with `npm stage publish`.
3. Approve it on npmjs.com, under the package's **Staged Packages** tab, or with `npm stage approve <stage-id>`. Approving asks for 2FA, and the version only goes live once it's approved.

The workflow needs an `NPM_TOKEN` secret: an npm granular access token with **Read and write (stage only)** permission.

## Licence

[MIT](LICENSE)
