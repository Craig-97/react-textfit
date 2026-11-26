import { ReactNode, RefObject, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

import { throttle as throttleFunc } from './internal/throttle';
import { fitFontSize } from './TextFit.utils';
import { useTextFitGroup } from './TextFitGroup';

/**
 * The text's own fitted size, starting at `max`. A new `max` starts it again from there in the
 * render it changes in, rather than after the old size has been shown (React's
 * adjust-state-on-prop-change pattern), so callers don't need to remount TextFit.
 */
export const useFontSize = (max: number) => {
  const [fontSize, setFontSize] = useState(max);
  const [sizedFrom, setSizedFrom] = useState(max);
  if (sizedFrom !== max) {
    setSizedFrom(max);
    setFontSize(max);
  }

  return [fontSize, setFontSize] as const;
};

interface FitOptions {
  containerRef: RefObject<HTMLElement | null>;
  /** The node measured: the text, or with `measureChildren` its hidden measure copy */
  textRef: RefObject<HTMLElement | null>;
  min: number;
  max: number;
  widthOnly: boolean;
  groupId?: string;
  /** The size the text renders at: its own, or its group's smallest */
  appliedFontSize: number;
  setFontSize: (size: number) => void;
}

/**
 * Returns `fit`, which measures the largest size the text fits at. Ungrouped, that becomes its
 * size; grouped, it's reported to the group, whose smallest size every member renders at.
 */
export const useFit = ({
  containerRef,
  textRef,
  min,
  max,
  widthOnly,
  groupId,
  appliedFontSize,
  setFontSize,
}: FitOptions) => {
  const { reportSize } = useTextFitGroup(groupId);
  // Read by `fit` without being among its dependencies, so the size changing doesn't recreate it
  // (and with it the ResizeObserver).
  const latest = useRef({ appliedFontSize, reportSize });
  latest.current = { appliedFontSize, reportSize };

  return useCallback(() => {
    const container = containerRef.current;
    const text = textRef.current;
    if (!container || !text) return;

    const size = fitFontSize({ text, container, min, max, widthOnly });
    // A grouped TextFit re-renders from the group's update instead.
    if (!groupId) setFontSize(size);
    latest.current.reportSize(size);
    // Measuring left the text at its own size. Grouped, put back the group's: if the group's
    // smallest didn't change, nothing re-renders to do it, and the text would keep the wrong size
    // (on a measure copy, the height an auto-height container hugs would be wrong).
    if (groupId) text.style.fontSize = `${latest.current.appliedFontSize}px`;
  }, [containerRef, textRef, min, max, widthOnly, groupId, setFontSize]);
};

interface RefitOptions {
  fit: () => void;
  containerRef: RefObject<HTMLElement | null>;
  /** Another element whose resizing should fit the text again */
  watchRef?: RefObject<HTMLElement | null>;
  /** How often a resize fits it again, in ms */
  throttle: number;
  /** What the size is fitted to: a change fits it again */
  content: ReactNode;
}

/**
 * Fits the text again when the container (or `watchRef`'s element) resizes, when the content
 * changes, and when a web font finishes loading: text fitted in the fallback font is a different
 * width once the real one swaps in, and nothing else would change to fit it again.
 */
export const useRefit = ({ fit, containerRef, watchRef, throttle, content }: RefitOptions) => {
  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(throttleFunc(fit, throttle));
    observer.observe(container);
    const watched = watchRef?.current;
    if (watched) observer.observe(watched);

    return () => observer.disconnect();
  }, [fit, containerRef, throttle, watchRef]);

  useEffect(() => {
    fit();
  }, [content, fit]);

  useEffect(() => {
    const fonts = typeof document !== 'undefined' ? document.fonts : undefined;
    if (!fonts) return undefined;
    fonts.addEventListener('loadingdone', fit);

    return () => fonts.removeEventListener('loadingdone', fit);
  }, [fit]);
};
