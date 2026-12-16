import '@testing-library/jest-dom/vitest';
import { beforeEach } from 'vitest';

if (typeof window !== 'undefined') {
  window.scrollTo = () => {};
}

beforeEach(() => {
  window.localStorage.clear();
});
