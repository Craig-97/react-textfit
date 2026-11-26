// The scenes in the README's screenshots, rendered with the real TextFit from src. Each `[data-shot]`
// section becomes docs/images/<name>.png; see run.mjs.
import { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';

import { TextFit, TextFitGroupProvider } from '../../src';

/** A caption run.mjs fills in with the font size the TextFit in the same cell was fitted at. */
const Size = () => <span className='size' />;

const Shot = ({ name, title, children }: { name: string; title: string; children: ReactNode }) => (
  <section className='shot' data-shot={name}>
    <h2>{title}</h2>
    {children}
  </section>
);

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className='row'>
    <div className='label'>{label}</div>
    <div className='cells'>{children}</div>
  </div>
);

const Cell = ({ caption, children }: { caption?: ReactNode; children: ReactNode }) => (
  <div className='cell'>
    {children}
    <div className='caption'>{caption ?? <Size />}</div>
  </div>
);

const Resizing = () => (
  <Shot name='resizing' title='The same balance in three box widths'>
    <Row label='Plain CSS, 40px'>
      {[360, 240, 150].map((width) => (
        <Cell key={width} caption={`${width}px wide · 40px`}>
          <div className='box balance plain' style={{ width }}>
            £1,250,000.00
          </div>
        </Cell>
      ))}
    </Row>
    <Row label='TextFit'>
      {[360, 240, 150].map((width) => (
        <Cell key={width}>
          <div className='box balance' style={{ width }}>
            <TextFit mode='single' min={8} max={40}>
              £1,250,000.00
            </TextFit>
          </div>
        </Cell>
      ))}
    </Row>
  </Shot>
);

const translations = [
  ['English', 'Place bet'],
  ['German', 'Wette platzieren'],
  ['Portuguese', 'Fazer a sua aposta'],
  ['Greek', 'Τοποθέτηση στοιχήματος'],
];

const Localisation = () => (
  <Shot name='localisation' title='One button, four languages'>
    <Row label='Plain CSS, 22px'>
      {translations.map(([language, text]) => (
        <Cell key={language} caption={language}>
          <div className='box button plain'>{text}</div>
        </Cell>
      ))}
    </Row>
    <Row label='TextFit'>
      {translations.map(([language, text]) => (
        <Cell key={language}>
          <div className='box button'>
            <TextFit min={8} max={22}>
              {text}
            </TextFit>
          </div>
        </Cell>
      ))}
    </Row>
  </Shot>
);

const stakes = ['1', '5', '25', '100', '1,000'];

const StakeButtons = ({ groupId }: { groupId?: string }) =>
  stakes.map((stake) => (
    <Cell key={stake}>
      <div className='box stake'>
        <TextFit mode='single' min={8} max={30} groupId={groupId}>
          {stake}
        </TextFit>
      </div>
    </Cell>
  ));

const Group = () => (
  <Shot name='group' title='A row of quick-stake buttons'>
    <TextFitGroupProvider>
      <Row label='Each on its own'>
        <StakeButtons />
      </Row>
      <Row label='groupId'>
        <StakeButtons groupId='stakes' />
      </Row>
    </TextFitGroupProvider>
  </Shot>
);

// Frames of a count-up, each a TextFit of its own showing the value at that point.
const frames = ['£0.00', '£842.10', '£12,500.00'];

const CountUp = () => (
  <Shot name='count-up' title='Frames of a count-up to £12,500.00'>
    <Row label='Fitted to each frame'>
      {frames.map((frame) => (
        <Cell key={frame}>
          <div className='box win'>
            <TextFit mode='single' min={8} max={48}>
              {frame}
            </TextFit>
          </div>
        </Cell>
      ))}
    </Row>
    <Row label='measureChildren'>
      {frames.map((frame) => (
        <Cell key={frame}>
          <div className='box win'>
            <TextFit mode='single' min={8} max={48} measureChildren='£12,500.00'>
              {frame}
            </TextFit>
          </div>
        </Cell>
      ))}
    </Row>
  </Shot>
);

const sentence = 'Stop autoplay if a bonus feature is triggered';

const Modes = () => (
  <Shot name='modes' title='The same box, fitted in each mode'>
    <Row label='One sentence'>
      <Cell caption={<code>mode=&apos;single&apos;</code>}>
        <div className='box mode'>
          <TextFit mode='single' min={6} max={28}>
            {sentence}
          </TextFit>
        </div>
      </Cell>
      <Cell caption={<code>mode=&apos;multi&apos;</code>}>
        <div className='box mode'>
          <TextFit min={6} max={28}>
            {sentence}
          </TextFit>
        </div>
      </Cell>
      <Cell caption={<code>widthOnly</code>}>
        <div className='box mode auto'>
          <TextFit min={6} max={28} widthOnly>
            {sentence}
          </TextFit>
        </div>
      </Cell>
    </Row>
  </Shot>
);

createRoot(document.getElementById('root')!).render(
  <>
    <Resizing />
    <Localisation />
    <Group />
    <CountUp />
    <Modes />
  </>,
);
