// The Ease of access settings: what they are, and how the page shows them
const KEY = "hiosAccessibility";

export const TEXT_SIZES = [
  { value: "normal", label: "normal text", scale: 1 },
  { value: "large", label: "large text", scale: 1.15 },
  { value: "largest", label: "extra large text", scale: 1.3 },
];

const DEFAULTS = {
  highContrast: false,
  textSize: "normal",
  boldText: false,
  underlineLinks: false,
  reduceMotion: false,
};

export function loadAccess() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved) return { ...DEFAULTS, ...saved };
  } catch {
    // Start again from the defaults
  }
  // Before the other settings, high contrast was kept on its own
  return {
    ...DEFAULTS,
    highContrast: localStorage.getItem("hiosHighContrastEnabled") === "true",
  };
}

export const saveAccess = (access) =>
  localStorage.setItem(KEY, JSON.stringify(access));

export const textScale = (size) =>
  TEXT_SIZES.find((option) => option.value === size)?.scale || 1;

export function showAccess(access) {
  const { classList } = document.body;
  classList.toggle("high-contrast", access.highContrast);
  classList.toggle("bold-text", access.boldText);
  classList.toggle("underline-links", access.underlineLinks);
  classList.toggle("reduce-motion", access.reduceMotion);
  // Every text size is in rem, so this scales them all together
  const scale = textScale(access.textSize);
  document.documentElement.style.fontSize = scale === 1 ? "" : `${scale * 100}%`;
}
