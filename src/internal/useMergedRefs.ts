import { MutableRefObject, Ref, RefCallback, useRef } from 'react';

/**
 * Combines multiple refs into a single, stable ref callback that assigns to
 * all of them — for when one DOM node needs to satisfy both an internal ref
 * and an externally forwarded one, which a JSX element only ever accepts one
 * `ref` prop for. The returned callback keeps the same identity across
 * renders regardless of how `refs` changes, so callers don't need to
 * memoise it themselves.
 */
export const useMergedRefs = <T>(...refs: Array<Ref<T> | undefined | null>): RefCallback<T> => {
  const refsRef = useRef(refs);
  refsRef.current = refs;

  const mergedRef = useRef<RefCallback<T> | undefined>(undefined);
  if (!mergedRef.current) {
    mergedRef.current = (node) => {
      refsRef.current.forEach((ref) => {
        if (!ref) return;
        if (typeof ref === 'function') {
          ref(node);
          return;
        }
        const target = ref as MutableRefObject<T | null>;
        target.current = node;
      });
    };
  }

  return mergedRef.current;
};
