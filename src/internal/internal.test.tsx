import { createRef, useState } from 'react';

import { act, render } from '@testing-library/react';

import { cx } from './cx';
import { throttle } from './throttle';
import { useMergedRefs } from './useMergedRefs';

describe('cx', () => {
  test('joins the strings that are set and the keys whose values are true', () => {
    expect(cx('a', undefined, false, { b: true, c: false, d: undefined }, null, 'e')).toBe('a b e');
  });
});

describe('throttle', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  test('calls straight away, then runs the last call inside the wait once it is over', () => {
    const fn = vi.fn();
    const throttled = throttle(fn, 50);

    throttled(1);
    throttled(2);
    throttled(3);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenLastCalledWith(1);

    vi.advanceTimersByTime(50);
    expect(fn).toHaveBeenCalledTimes(2);
    expect(fn).toHaveBeenLastCalledWith(3);
  });
});

describe('useMergedRefs', () => {
  test('sets every ref, and keeps the same callback across renders', () => {
    const objectRef = createRef<HTMLDivElement>();
    const callbackRef = vi.fn();
    const merged: unknown[] = [];
    let rerender = () => {};
    const Probe = () => {
      const [, setCount] = useState(0);
      rerender = () => setCount((count) => count + 1);
      const ref = useMergedRefs<HTMLDivElement>(objectRef, callbackRef, null);
      merged.push(ref);

      return <div ref={ref} />;
    };

    render(<Probe />);
    act(() => rerender());

    expect(objectRef.current).toBeInstanceOf(HTMLDivElement);
    expect(callbackRef).toHaveBeenCalledWith(objectRef.current);
    expect(merged[0]).toBe(merged[1]);
  });
});
