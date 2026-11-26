/**
 * Calls `fn` at most once every `wait` ms. A call inside the wait isn't dropped: the last one runs
 * once the wait is over, so the final state is always handled.
 */
export const throttle = <Args extends unknown[]>(fn: (...args: Args) => void, wait: number) => {
  let lastCall = 0;
  let timeout: ReturnType<typeof setTimeout> | null = null;
  let lastArgs: Args;

  return (...args: Args) => {
    const now = Date.now();
    lastArgs = args;
    if (now - lastCall >= wait) {
      lastCall = now;
      fn(...args);
    } else if (!timeout) {
      timeout = setTimeout(
        () => {
          lastCall = Date.now();
          timeout = null;
          fn(...lastArgs);
        },
        wait - (now - lastCall),
      );
    }
  };
};
