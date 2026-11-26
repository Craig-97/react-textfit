import { ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { throttle as throttleFunc } from "./throttle";

import "./TextFit.css";

type TextFitMode = "single" | "multi";

export interface TextFitProps {
  /**
   * Text or elements to fit within the container.
   */
  children: ReactNode;
  /**
   * Minimum font size (in pixels) to use.
   * @default 1
   */
  min?: number;
  /**
   * Maximum font size (in pixels) to use.
   * @default 100
   */
  max?: number;
  /**
   * Mode to use for fitting text.
   * - 'single': Only fits horizontally (single line)
   * - 'multi': Fits both horizontally and vertically (multiple lines)
   * @default 'multi'
   */
  mode?: TextFitMode;
  /**
   * If true, breaks at any character instead of word boundaries.
   * Only works in multi mode.
   * @default false
   */
  breakAll?: boolean;
  /**
   * Throttle interval for resize events (in milliseconds).
   * @default 50
   */
  throttle?: number;
}

export const TextFit = ({
  children,
  min = 1,
  max = 100,
  mode = "multi",
  breakAll = false,
  throttle = 50,
}: TextFitProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const [fontSize, setFontSize] = useState(max);

  // Helper to resize text
  const resizeText = useCallback(() => {
    const container = containerRef.current;
    const text = textRef.current;
    if (!container || !text) return;

    let currentSize = max;
    text.style.fontSize = `${currentSize}px`;

    if (mode === "single") {
      // Only check horizontal overflow for single mode
      while (text.scrollWidth > container.offsetWidth && currentSize > min) {
        currentSize -= 1;
        text.style.fontSize = `${currentSize}px`;
      }
    } else {
      // multi mode: check both horizontal and vertical overflow
      while (
        (text.scrollWidth > container.offsetWidth || text.scrollHeight > container.offsetHeight) &&
        currentSize > min
      ) {
        currentSize -= 1;
        text.style.fontSize = `${currentSize}px`;
      }
    }
    setFontSize(currentSize);
  }, [min, max, mode]);

  /* Resize text on window resize */
  useLayoutEffect(() => {
    const throttledResize = throttleFunc(resizeText, throttle);
    window.addEventListener("resize", throttledResize);
    return () => window.removeEventListener("resize", throttledResize);
  }, [resizeText, throttle]);

  /* Resize text when children change */
  useEffect(() => {
    resizeText();
  }, [children, resizeText]);

  const textClasses = [
    "rtf-text",
    mode === "single" && "rtf-text--single",
    mode === "multi" && (breakAll ? "rtf-text--break-all" : "rtf-text--multi"),
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div ref={containerRef} className="rtf-container">
      <div ref={textRef} className={textClasses} style={{ fontSize }}>
        {children}
      </div>
    </div>
  );
};

TextFit.displayName = "TextFit";
