import { useLayoutEffect, useRef } from 'react';

import { act, render, screen } from '@testing-library/react';

import { TextFit } from './TextFit';

describe('TextFit', () => {
  test('renders its text in a container, at the max size to start', () => {
    const { container } = render(
      <TextFit mode='single' max={18} data-testid='Text'>
        Place bet
      </TextFit>,
    );

    expect(container.firstChild).toHaveClass('rtf');
    expect(screen.getByTestId('Text')).toHaveTextContent('Place bet');
    expect(screen.getByTestId('Text')).toHaveStyle({ fontSize: '18px' });
  });

  test('starts again from a new max, in the render it changes in', () => {
    // Reads the text's size as each render is committed, before TextFit fits it after the paint.
    const committed: string[] = [];
    const Probe = () => {
      const ref = useRef<HTMLSpanElement>(null);
      useLayoutEffect(() => {
        committed.push(ref.current?.parentElement?.style.fontSize ?? '');
      });

      return <span ref={ref} />;
    };
    const { rerender } = render(
      <TextFit mode='single' max={18}>
        <Probe />
      </TextFit>,
    );
    committed.length = 0;
    rerender(
      <TextFit mode='single' max={24}>
        <Probe />
      </TextFit>,
    );

    expect(committed[0]).toBe('24px');
  });

  describe('shrinkWrap', () => {
    test('adds a hidden copy of the text at the max size, which sets the width', () => {
      const { container } = render(
        <TextFit mode='single' shrinkWrap min={8} max={18} className='label'>
          $125,000.00
        </TextFit>,
      );
      const sizer = container.querySelector('.rtf__sizer');

      expect(container.firstChild).toHaveClass('rtf--shrink-wrap');
      expect(sizer).toHaveTextContent('$125,000.00');
      expect(sizer).toHaveStyle({ fontSize: '18px' });
      expect(sizer).toHaveClass('rtf__text', 'rtf__text--single', 'label');
      expect(sizer).toHaveAttribute('aria-hidden', 'true');
      expect(sizer).toHaveAttribute('data-textfit-measure', '');
    });

    test('leaves the copy out of text queries, so the text is found once', () => {
      render(
        <TextFit mode='single' shrinkWrap>
          Free Bets:
        </TextFit>,
      );
      expect(screen.getAllByText('Free Bets:')).toHaveLength(1);
    });

    test('is single-line only, so multi-line text gets no copy', () => {
      const { container } = render(<TextFit shrinkWrap>Stop if a special feature is triggered</TextFit>);

      expect(container.firstChild).not.toHaveClass('rtf--shrink-wrap');
      expect(container.querySelector('.rtf__sizer')).toBeNull();
    });

    test('is off by default', () => {
      const { container } = render(<TextFit mode='single'>Tutorial</TextFit>);
      expect(container.querySelector('.rtf__sizer')).toBeNull();
    });
  });

  describe('web fonts', () => {
    const fonts = new EventTarget();
    beforeEach(() => {
      Object.defineProperty(document, 'fonts', { value: fonts, configurable: true });
    });
    afterEach(() => {
      Reflect.deleteProperty(document, 'fonts');
    });

    test('fits again when a font finishes loading', () => {
      render(
        <TextFit mode='single' min={8} max={18} data-testid='Text'>
          Place bet
        </TextFit>,
      );
      const text = screen.getByTestId('Text');
      // Stands in for a font swapping in: the text is now wider than its (empty) container.
      Object.defineProperty(text, 'scrollWidth', { configurable: true, get: () => 100 });

      act(() => {
        fonts.dispatchEvent(new Event('loadingdone'));
      });
      expect(text).toHaveStyle({ fontSize: '8px' });
    });

    test('stops listening when it unmounts', () => {
      const remove = vi.spyOn(fonts, 'removeEventListener');
      const { unmount } = render(<TextFit mode='single'>Place bet</TextFit>);

      unmount();
      expect(remove).toHaveBeenCalledWith('loadingdone', expect.any(Function));
    });
  });
});
