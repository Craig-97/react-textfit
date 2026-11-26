import { fitFontSize } from './TextFit.utils';

// Text whose width and height grow with its font size, in a container of a set size.
const fixture = ({ widthPerPx, heightPerPx, width, height }: Record<string, number>) => {
  const text = document.createElement('div');
  const size = () => parseFloat(text.style.fontSize);
  Object.defineProperty(text, 'scrollWidth', { get: () => size() * widthPerPx });
  Object.defineProperty(text, 'scrollHeight', { get: () => size() * heightPerPx });
  const container = document.createElement('div');
  Object.defineProperty(container, 'offsetWidth', { value: width });
  Object.defineProperty(container, 'offsetHeight', { value: height });

  return { text, container };
};

describe('fitFontSize', () => {
  test('is the largest size that fits the width and height, and leaves the text at it', () => {
    // Fits the width at 20px or less, and the height at 16px or less.
    const { text, container } = fixture({ widthPerPx: 5, heightPerPx: 2, width: 100, height: 32 });

    expect(fitFontSize({ text, container, min: 1, max: 30, widthOnly: false })).toBe(16);
    expect(text.style.fontSize).toBe('16px');
  });

  test('with widthOnly, only the width counts', () => {
    const { text, container } = fixture({ widthPerPx: 5, heightPerPx: 2, width: 100, height: 32 });

    expect(fitFontSize({ text, container, min: 1, max: 30, widthOnly: true })).toBe(20);
  });

  test('is max when the text fits at it', () => {
    const { text, container } = fixture({ widthPerPx: 1, heightPerPx: 1, width: 100, height: 100 });

    expect(fitFontSize({ text, container, min: 1, max: 30, widthOnly: false })).toBe(30);
  });

  test('stops at min, even if the text still overflows', () => {
    const { text, container } = fixture({ widthPerPx: 50, heightPerPx: 1, width: 100, height: 100 });

    expect(fitFontSize({ text, container, min: 8, max: 30, widthOnly: false })).toBe(8);
    expect(text.style.fontSize).toBe('8px');
  });
});
