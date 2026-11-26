type ClassValue = string | false | null | undefined | Record<string, boolean | undefined>;

/**
 * Joins class names, keeping strings that are set and the keys of an object whose values are true.
 * Just what TextFit needs, so the package has no dependencies.
 */
export const cx = (...values: ClassValue[]) =>
  values
    .flatMap((value) => {
      if (!value) return [];
      if (typeof value === 'string') return [value];

      return Object.keys(value).filter((key) => value[key]);
    })
    .join(' ');
