/**
 * Throttles a function to limit how often it can be called.
 * @param fn The function to throttle.
 * @param wait The number of milliseconds to wait between calls.
 * @returns A throttled version of the function.
 */
export const throttle = <T extends (...args: any[]) => void>(
  fn: T,
  wait: number
): T => {
  let lastCall = 0;
  let timeout: ReturnType<typeof setTimeout> | null = null;
  let lastArgs: Parameters<T>;

  const throttled = function throttled(this: any, ...args: Parameters<T>) {
    const now = Date.now();
    lastArgs = args;
    if (now - lastCall >= wait) {
      lastCall = now;
      fn.apply(this, args);
    } else if (!timeout) {
      timeout = setTimeout(() => {
        lastCall = Date.now();
        timeout = null;
        fn.apply(this, lastArgs);
      }, wait - (now - lastCall));
    }
  };
  return throttled as T;
};
