import { Platform } from 'react-native';

/** Prevents a focused web control from being retained in a route React Navigation hides. */
export function blurWebFocus(): void {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return;
  const activeElement = document.activeElement;
  if (activeElement instanceof HTMLElement) activeElement.blur();
}
