import { ReactNode, useEffect, useRef, useState } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

// From the package entry, as consumers import it, so the styles come along too.
import { TextFit, TextFitGroupProvider } from '.';

const meta: Meta<typeof TextFit> = {
  title: 'TextFit',
  component: TextFit,
  args: {
    breakAll: false,
    throttle: 50,
  },
  parameters: {
    docs: {
      description: {
        component: `Shrinks its text to fit its container, between \`min\` and \`max\`. Single-line or wrapping, for long numbers and text in any language.

**Which prop do I need?**

| Your text… | Use | Story |
|---|---|---|
| sits in a box of a set size | just \`min\`, \`max\` and \`mode\` | Single Line, Multi Line |
| can make its box taller, but not wider (a headline) | \`widthOnly\` | Width Only |
| is one long word, or text with no spaces | \`breakAll\` | Break All |
| is in a box as wide as its text (a pill, a label beside a control) | \`shrinkWrap\` (single line) | Shrink Wrap |
| should fit again when something outside its box resizes, such as the window, though its own box doesn't | \`watchRef\` | Watch Ref |
| changes while shown, but its size mustn't (a count-up, a timer) | \`measureChildren\` | Measure Children |
| should match other texts' size (a row of buttons) | \`groupId\` in a \`TextFitGroupProvider\` | Group |`,
      },
    },
  },
  argTypes: {
    mode: {
      control: 'radio',
      options: ['single', 'multi'],
      description:
        'Fitting mode: single (no wrapping, fits container on both axes) or multi (wraps, fits container on both axes)',
      table: {
        defaultValue: { summary: 'multi' },
        type: { summary: 'single | multi' },
      },
    },
    min: {
      control: { type: 'number', min: 1, max: 100 },
      description: 'Minimum font size (px)',
      table: {
        defaultValue: { summary: '1' },
        type: { summary: 'number' },
      },
    },
    max: {
      control: { type: 'number', min: 1, max: 100 },
      description: 'Maximum font size (px)',
      table: {
        defaultValue: { summary: '100' },
        type: { summary: 'number' },
      },
    },
    breakAll: {
      control: 'boolean',
      description: 'Break at any character (multi mode only)',
      table: {
        defaultValue: { summary: 'false' },
        type: { summary: 'boolean' },
      },
    },
    throttle: {
      control: { type: 'number', min: 0 },
      description: 'Throttle interval for resize events (ms)',
      table: {
        defaultValue: { summary: '50' },
        type: { summary: 'number' },
      },
    },
    children: {
      control: false,
      description: 'Text or elements to fit',
      table: {
        type: { summary: 'ReactNode' },
      },
    },
    containerClassName: {
      control: 'text',
      description:
        'Additional class name for the container element. Useful for applying styles directly to the container.',
      table: {
        type: { summary: 'string' },
      },
    },
    watchRef: {
      control: false,
      description:
        "Another element whose resizing also fits the text again. TextFit fits again when its own box resizes; use this when the space it has can change without its box resizing, such as when the window grows around a box that's only as wide as its text. Pass a ref to the element that does resize, such as `document.documentElement` for the window. Observing large or often-changing elements costs performance, so use it sparingly. For single-line text in a box that's as wide as its text, use `shrinkWrap` instead; this is for what it can't do, such as wrapping text, or `measureChildren`, in such a box.",
      table: {
        type: { summary: 'RefObject<HTMLElement | null>' },
      },
    },
    shrinkWrap: {
      control: 'boolean',
      description:
        "For a box that's as wide as its text, such as an `inline-flex` pill or a label beside a control. The box keeps the text's full-size width, only shrinking when its parent squeezes it, and the text grows back when there's room again. Without it, the box can spill out of its parent before the text shrinks, and once the text has shrunk the box stays that small. Single line only, and not with `measureChildren`: for those, use `watchRef`.",
      table: {
        defaultValue: { summary: 'false' },
        type: { summary: 'boolean' },
      },
    },
    measureChildren: {
      control: false,
      description:
        "Fits the size to this instead of `children`, which still renders. For text that changes while shown but mustn't change size, such as a count-up: pass its final, widest value. Only safe when `children` is never wider than it.",
      table: {
        type: { summary: 'ReactNode' },
      },
    },
    groupId: {
      control: false,
      description:
        "Joins a group in the nearest `TextFitGroupProvider`: every member renders at the group's smallest size, so a row of texts matches. Not with `widthOnly`.",
      table: {
        type: { summary: 'string' },
      },
    },
    widthOnly: {
      control: 'boolean',
      description:
        'When true, the container height grows to fit the text instead of constraining it. Font size is reduced only if the text exceeds the container width. Useful for headlines where vertical space is less constrained than horizontal.',
      table: {
        defaultValue: { summary: 'false' },
        type: { summary: 'boolean' },
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof TextFit>;

export const SingleLine: Story = {
  args: {
    mode: 'single',
    min: 4,
    max: 24,
    children: 'I am a piece of text that needs to fit within a constrained width.',
  },
  render: (args) => (
    <div style={{ width: '50%', border: '1px solid #fff', padding: 8, color: '#fff', background: '#000' }}>
      <TextFit {...args} />
    </div>
  ),
  name: 'Single Line (Long Text)',
};

export const MultiLine: Story = {
  args: {
    mode: 'multi',
    min: 10,
    max: 32,
    children:
      'This is a long sentence that should wrap and resize to fit inside the box. This is a long sentence that should wrap and resize to fit inside the box.',
  },
  argTypes: {
    watchRef: { table: { disable: true } },
    containerClassName: { table: { disable: true } },
  },
  render: (args) => (
    <div style={{ width: '50%', height: 60, border: '1px solid #fff', padding: 8, color: '#fff', background: '#000' }}>
      <TextFit {...args} />
    </div>
  ),
  name: 'Multi Line (Wrapping Text)',
};

export const Internationalization: Story = {
  args: {
    mode: 'single',
    min: 8,
    max: 32,
    children: '你好，世界！Привет, мир! مرحبا بالعالم!',
  },
  argTypes: {
    watchRef: { table: { disable: true } },
    containerClassName: { table: { disable: true } },
  },
  render: (args) => (
    <div style={{ width: '50%', border: '1px solid #fff', padding: 8, color: '#fff', background: '#000' }}>
      <TextFit {...args} />
    </div>
  ),
  name: 'Internationalization (Different Languages)',
};

export const BreakAll: Story = {
  args: {
    mode: 'multi',
    min: 12,
    max: 32,
    breakAll: true,
    children: 'supercalifragilisticexpialidocious',
  },
  argTypes: {
    watchRef: { table: { disable: true } },
    containerClassName: { table: { disable: true } },
  },
  render: (args) => (
    <div style={{ width: '25%', height: 60, border: '1px solid #fff', padding: 8, color: '#fff', background: '#000' }}>
      <TextFit {...args} />
    </div>
  ),
  name: 'Break All (Long Word)',
};

export const WidthOnly: Story = {
  args: {
    mode: 'multi',
    min: 10,
    max: 48,
    widthOnly: true,
    children: 'A headline that grows as tall as it needs to',
  },
  argTypes: {
    watchRef: { table: { disable: true } },
    containerClassName: { table: { disable: true } },
  },
  render: (args) => (
    <div style={{ width: '40%', border: '1px solid #fff', padding: 8, color: '#fff', background: '#000' }}>
      <TextFit {...args} />
    </div>
  ),
  name: 'Width Only (Auto Height)',
};

const WatchRefItem = ({ children, min, max }: { children: string; min: number; max: number }) => {
  const viewportRef = useRef<HTMLElement>(document.documentElement);
  return (
    <div
      style={{
        display: 'inline-flex',
        padding: '4px 12px',
        background: '#000',
        border: '1px solid #fff',
        color: '#fff',
        // Mirrors the real-world pattern: the notification shrink-wraps to its content
        // but is capped so it can't overflow the panel. Narrow the Storybook canvas to
        // see text shrink; widen it to see text grow back (made possible by watchRef).
        maxWidth: 'calc(100% - 40px)',
        minWidth: 0,
      }}>
      <TextFit mode='single' min={min} max={max} watchRef={viewportRef}>
        {children}
      </TextFit>
    </div>
  );
};

const WatchRefDemo = ({ min, max }: { min: number; max: number }) => (
  <div>
    <p style={{ marginBottom: 8, fontSize: 12, color: '#fff' }}>
      Both boxes below are <code>inline-flex</code> (shrink-wrap to their content). They each size independently to
      their text — notice the shorter value takes less space. Resize the Storybook canvas narrower to see text shrink,
      then wider to see it grow back via <code>watchRef</code>.
    </p>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 8 }}>
      <WatchRefItem min={min} max={max}>
        £100,000,000,000,000,000,000,000,000.00
      </WatchRefItem>
      <WatchRefItem min={min} max={max}>
        £999,999,999.00
      </WatchRefItem>
    </div>
  </div>
);

export const WatchRef: StoryObj<{ min: number; max: number }> = {
  args: { min: 3, max: 20 },
  parameters: { controls: { include: ['min', 'max'] } },
  render: ({ min, max }) => <WatchRefDemo min={min} max={max} />,
  name: 'Watch Ref (Shrink-Wrap Parent)',
};

const GroupDemo = ({ min, max, constrainingLabel }: { min: number; max: number; constrainingLabel: string }) => {
  const labels = ['£1', '£5', '£50', constrainingLabel];
  return (
    <div>
      <p style={{ marginBottom: 8, fontSize: 12, color: '#fff' }}>
        All buttons share <code>groupId=&quot;quick-stake&quot;</code> inside a <code>TextFitGroupProvider</code>. Every
        button adopts the smallest font size in the group (driven by the widest label), so the text stays visually
        aligned across the row.
      </p>
      <TextFitGroupProvider>
        <div style={{ display: 'flex', gap: 4 }}>
          {labels.map((label) => (
            <button
              key={label}
              type='button'
              style={{ width: 70, height: 32, padding: '0 4px', fontFamily: 'inherit' }}>
              <TextFit mode='single' min={min} max={max} groupId='quick-stake'>
                {label}
              </TextFit>
            </button>
          ))}
        </div>
      </TextFitGroupProvider>
      <p style={{ marginTop: 16, marginBottom: 8, fontSize: 12, color: '#fff' }}>
        Without <code>groupId</code> — each button sizes independently:
      </p>
      <div style={{ display: 'flex', gap: 4 }}>
        {labels.map((label) => (
          <button key={label} type='button' style={{ width: 70, height: 32, padding: '0 4px', fontFamily: 'inherit' }}>
            <TextFit mode='single' min={min} max={max}>
              {label}
            </TextFit>
          </button>
        ))}
      </div>
    </div>
  );
};

export const Group: StoryObj<{ min: number; max: number; constrainingLabel: string }> = {
  args: {
    min: 6,
    max: 20,
    constrainingLabel: '£100,000,000',
  },
  parameters: { controls: { include: ['min', 'max', 'constrainingLabel'] } },
  render: (args) => <GroupDemo {...args} />,
  name: 'Group (Shared Font Size)',
};

const ShrinkWrapPill = ({ shrinkWrap, children }: { shrinkWrap?: boolean; children: ReactNode }) => (
  <div
    style={{
      display: 'inline-flex',
      maxWidth: '100%',
      minWidth: 0,
      padding: '4px 12px',
      background: '#000',
      border: '1px solid #fff',
      borderRadius: 16,
      color: '#fff',
    }}>
    <TextFit mode='single' min={6} max={20} shrinkWrap={shrinkWrap}>
      {children}
    </TextFit>
  </div>
);

const ShrinkWrapDemo = ({ width, label }: { width: number; label: string }) => (
  <div style={{ color: '#fff', fontSize: 12 }}>
    <p style={{ marginBottom: 8 }}>
      Each pill is <code>inline-flex</code>, as wide as its text. Drag <code>width</code> down, then back up. With{' '}
      <code>shrinkWrap</code>, the text shrinks to fit at every width and grows back when there&apos;s room. Without it,
      the pill spills out of the box before its text starts shrinking, and once it has shrunk it stays small.
    </p>
    <div
      data-shrink-wrap-demo=''
      style={{
        width,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 8,
        padding: 8,
        border: '1px dashed #888',
      }}>
      <span>
        With <code>shrinkWrap</code>
      </span>
      <ShrinkWrapPill shrinkWrap>{label}</ShrinkWrapPill>
      <span>Without</span>
      <ShrinkWrapPill>{label}</ShrinkWrapPill>
    </div>
  </div>
);

export const ShrinkWrap: StoryObj<{ width: number; label: string }> = {
  args: { width: 360, label: '£1,250,000.00' },
  argTypes: { width: { control: { type: 'range', min: 100, max: 600 } } },
  parameters: { controls: { include: ['width', 'label'] } },
  render: (args) => <ShrinkWrapDemo {...args} />,
  name: 'Shrink Wrap (Box As Wide As Its Text)',
};

// Counts up to `to` over `duration` ms, starting again when `run` changes.
const useCountUp = (to: number, duration: number, run: number) => {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      setValue(to * progress);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [to, duration, run]);

  return value;
};

const formatAmount = (amount: number) =>
  `£${amount.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const countBox = {
  width: 120,
  height: 40,
  padding: '0 8px',
  background: '#000',
  border: '1px solid #fff',
  color: '#fff',
  // Every digit the same width, so no value on the way is wider than the final one.
  fontVariantNumeric: 'tabular-nums',
} as const;

const MeasureChildrenDemo = ({ to, duration }: { to: number; duration: number }) => {
  const [run, setRun] = useState(0);
  const value = formatAmount(useCountUp(to, duration, run));

  return (
    <div style={{ color: '#fff', fontSize: 12 }}>
      <p style={{ marginBottom: 8 }}>
        A win counting up. Without <code>measureChildren</code>, the text is fitted to each value, so it jumps smaller
        every time a digit appears. With it, the size is fitted to the final value from the start and holds steady.
      </p>
      <div style={{ display: 'flex', gap: 24, alignItems: 'flex-end' }}>
        <div>
          <p style={{ marginBottom: 4 }}>
            With <code>measureChildren</code>
          </p>
          <div style={countBox}>
            <TextFit mode='single' min={6} max={28} measureChildren={formatAmount(to)}>
              {value}
            </TextFit>
          </div>
        </div>
        <div>
          <p style={{ marginBottom: 4 }}>Without</p>
          <div style={countBox}>
            <TextFit mode='single' min={6} max={28}>
              {value}
            </TextFit>
          </div>
        </div>
        <button type='button' onClick={() => setRun((count) => count + 1)}>
          Replay
        </button>
      </div>
    </div>
  );
};

export const MeasureChildren: StoryObj<{ to: number; duration: number }> = {
  args: { to: 1234567.89, duration: 3000 },
  parameters: { controls: { include: ['to', 'duration'] } },
  render: (args) => <MeasureChildrenDemo {...args} />,
  name: 'Measure Children (Count-Up)',
};
