import { forwardRef, HTMLAttributes, ReactNode, RefObject, useRef, useState } from 'react';

import { cx } from './internal/cx';

import { useMergedRefs } from './internal/useMergedRefs';
import { useFit, useFontSize, useRefit } from './TextFit.hooks';
import { TextFitGroupSync } from './TextFitGroup';

export type TextFitMode = 'single' | 'multi';

export interface TextFitProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Text or elements to fit within the container.
   */
  children: ReactNode;
  /**
   * When set, font size is calculated to fit this content instead of `children` —
   * `children` is still what's rendered, measured via a hidden node instead.
   * Useful for content that changes without the font size being allowed to
   * follow it, e.g. a count-up animation: passing the final (widest) value here
   * sizes the text up front and keeps it stable through every intermediate tick.
   * Only safe when `children` never exceeds `measureChildren`'s size — e.g. a
   * count-up that only grows towards its final value, with no ease overshoot.
   * Renders as a `[data-textfit-measure]`-marked, visually-hidden clone, so the text
   * is in the DOM twice: exclude it from text queries in tests, e.g. with Testing
   * Library's `configure({ defaultIgnore: 'script, style, [data-textfit-measure]' })`.
   */
  measureChildren?: ReactNode;
  /**
   * Minimum font size (in pixels) to use.
   */
  min?: number;
  /**
   * Maximum font size (in pixels) to use. When it changes, the text starts again from the new size
   * before it's fitted, so callers don't need to remount it. Default 100.
   */
  max?: number;
  /**
   * Controls text-wrapping behaviour. 'single' keeps text on one line (no wrapping); 'multi' allows text to wrap across lines.
   * Both modes constrain the font size so the text fits within the container on both axes. Default is 'multi'.
   */
  mode?: TextFitMode;
  /**
   * If true, breaks at any character instead of word boundaries. Only works in multi mode.
   */
  breakAll?: boolean;
  /**
   * Throttle interval for resize events (ms). Default is 50.
   */
  throttle?: number;
  /**
   * Additional class name for the container element if needed to override styles.
   */
  containerClassName?: string;
  /**
   * Another element whose resizing also fits the text again. TextFit fits again when its own box
   * resizes; use this when the space it has can change without its box resizing, such as when the
   * window grows around a box that's only as wide as its text. Pass a ref to the element that does
   * resize, such as `document.documentElement` for the window. Observing large or often-changing
   * elements costs performance, so use it sparingly. For single-line text in a box that's as wide as
   * its text, use `shrinkWrap` instead; this is for what it can't do, such as wrapping text, or
   * `measureChildren`, in such a box.
   */
  watchRef?: RefObject<HTMLElement | null>;
  /**
   * When true, the container height grows to fit the text instead of constraining it.
   * In this mode, the font size is reduced only if the text width exceeds the container width.
   * This is useful for things like headlines where vertical space is less constrained than horizontal.
   * Note that widthOnly mode does not guarantee the text will fit within the container height, since height is unconstrained.
   * Use with care to avoid overflow issues.
   * Do not combine with `groupId` — group synchronisation measures height-constrained sizes, which is meaningless in widthOnly mode.
   */
  widthOnly?: boolean;
  /**
   * When set, this instance joins a named group within the nearest `TextFitGroupProvider`.
   * All members of the group will render at the smallest font size calculated across the group,
   * keeping text visually consistent (e.g. a row of quick-stake buttons).
   * Requires a `TextFitGroupProvider` ancestor.
   * Do not combine with `widthOnly` — group synchronisation measures height-constrained sizes, which is meaningless in widthOnly mode.
   */
  groupId?: string;
  /**
   * Use when the TextFit sits in a box that's as wide as its text, such as an inline or `width: auto`
   * parent. The container takes the text's width at `max` and only shrinks when its parent squeezes
   * it, so fitting the text never changes the container's size. Without it, the container is only as
   * wide as the text's current size: shrinking the text shrinks the container, which TextFit sees as
   * a resize and fits again, and with `groupId` that can repeat until it settles.
   * Renders a hidden, `[data-textfit-measure]`-marked copy of `children` at `max` to set the width.
   * Single-line only (`mode='single'`); ignored otherwise. Don't combine with `measureChildren`.
   */
  shrinkWrap?: boolean;
}

export const TextFit = forwardRef<HTMLDivElement, TextFitProps>(
  (
    {
      children,
      measureChildren,
      min = 1,
      max = 100,
      className,
      containerClassName,
      mode = 'multi',
      breakAll = false,
      throttle = 50,
      watchRef,
      widthOnly = false,
      groupId,
      shrinkWrap = false,
      ...rest
    },
    forwardedRef,
  ) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const rootRef = useMergedRefs<HTMLDivElement>(containerRef, forwardedRef);
    const textRef = useRef<HTMLDivElement>(null);
    const measureRef = useRef<HTMLDivElement>(null);
    const hasMeasureChildren = measureChildren !== undefined;
    const isShrinkWrapped = shrinkWrap && mode === 'single';

    const [fontSize, setFontSize] = useFontSize(max);
    const [groupMin, setGroupMin] = useState<number | undefined>(undefined);
    const appliedFontSize = groupMin ?? fontSize;

    const fit = useFit({
      containerRef,
      // With measureChildren, the hidden copy of it sets the size, so children changing (such as a
      // count-up's ticks) never fits it again.
      textRef: hasMeasureChildren ? measureRef : textRef,
      min,
      max,
      widthOnly,
      groupId,
      appliedFontSize,
      setFontSize,
    });
    useRefit({ fit, containerRef, watchRef, throttle, content: measureChildren ?? children });

    // Shared by the text and its hidden copies.
    const textModifiers = {
      'rtf__text--single': mode === 'single',
      'rtf__text--break-all': mode === 'multi' && breakAll,
    };

    return (
      <div
        ref={rootRef}
        className={cx(
          'rtf',
          { 'rtf--width-only': widthOnly, 'rtf--shrink-wrap': isShrinkWrapped },
          containerClassName,
        )}>
        {groupId && <TextFitGroupSync groupId={groupId} setGroupMin={setGroupMin} />}
        {isShrinkWrapped && (
          // The text at full size, which sets the container's width whatever size the text renders at.
          <div
            aria-hidden
            data-textfit-measure=''
            className={cx('rtf__text', textModifiers, className, 'rtf__sizer')}
            style={{ fontSize: max }}>
            {children}
          </div>
        )}
        {hasMeasureChildren && (
          // In the flow, so it's what the container sizes to (a `width: auto` container has nothing
          // else to hug); the text is laid over it.
          <div
            ref={measureRef}
            aria-hidden
            data-textfit-measure=''
            className={cx('rtf__text', textModifiers, className, 'rtf__measure')}
            style={{ fontSize: appliedFontSize }}>
            {measureChildren}
          </div>
        )}
        <div
          {...rest}
          ref={textRef}
          className={cx('rtf__text', { ...textModifiers, 'rtf__text--overlay': hasMeasureChildren }, className)}
          style={{ fontSize: appliedFontSize }}>
          {children}
        </div>
      </div>
    );
  },
);

TextFit.displayName = 'TextFit';
