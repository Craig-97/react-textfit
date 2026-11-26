import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterEach } from 'vitest';

// `measureChildren` and `shrinkWrap` render a hidden copy of the text to size it. Leave it out of
// text queries, so the text is found once.
configure({ defaultIgnore: 'script, style, [data-textfit-measure]' });

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});
