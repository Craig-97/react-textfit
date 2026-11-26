interface FitFontSizeOptions {
  /** The text to size */
  text: HTMLElement;
  /** What it has to fit inside */
  container: HTMLElement;
  min: number;
  max: number;
  /** Fit the width only, letting the text grow taller than the container */
  widthOnly: boolean;
}

/**
 * The largest font size, from `max` down to `min` a pixel at a time, at which the text fits its
 * container: its width, and its height unless `widthOnly`. Sets each size on the text to measure
 * it, so the text is left at the size returned.
 */
export const fitFontSize = ({ text, container, min, max, widthOnly }: FitFontSizeOptions) => {
  const overflows = () =>
    text.scrollWidth > container.offsetWidth || (text.scrollHeight > container.offsetHeight && !widthOnly);
  let size = max;
  text.style.setProperty('font-size', `${size}px`);

  while (overflows() && size > min) {
    size -= 1;
    text.style.setProperty('font-size', `${size}px`);
  }

  return size;
};
