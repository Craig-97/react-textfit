# @craig-97/react-textfit

A React component that automatically scales text to fit within its container.

## Installation

```bash
npm install @craig-97/react-textfit
```

## Usage

```tsx
import { TextFit } from "@craig-97/react-textfit";

function App() {
  return (
    <div style={{ width: 300, height: 100 }}>
      <TextFit>This text will automatically scale to fit!</TextFit>
    </div>
  );
}
```

## Props

| Prop       | Type                  | Default   | Description                                                       |
| ---------- | --------------------- | --------- | ----------------------------------------------------------------- |
| `children` | `ReactNode`           | -         | Text or elements to fit within the container                      |
| `min`      | `number`              | `1`       | Minimum font size (in pixels)                                     |
| `max`      | `number`              | `100`     | Maximum font size (in pixels)                                     |
| `mode`     | `'single' \| 'multi'` | `'multi'` | `'single'` fits horizontally only, `'multi'` fits both dimensions |
| `breakAll` | `boolean`             | `false`   | Break at any character (multi mode only)                          |
| `throttle` | `number`              | `50`      | Throttle interval for resize events (ms)                          |

## Examples

### Single Line Mode

```tsx
<TextFit mode="single" max={48}>
  This stays on one line
</TextFit>
```

### Multi Line with Custom Range

```tsx
<TextFit min={12} max={64}>
  This text will wrap and scale between 12px and 64px
</TextFit>
```

### Break at Any Character

```tsx
<TextFit breakAll>Longunbrokenwordswillbreakanywheretofit</TextFit>
```

## TypeScript

Full TypeScript support with exported types:

```tsx
import { TextFit, TextFitProps } from "@craig-97/react-textfit";
```

## License

MIT
