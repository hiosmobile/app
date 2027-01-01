// True if the device, or Ease of access, asks for less movement
export const reducedMotion = () =>
  document.body.classList.contains("reduce-motion") ||
  Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
