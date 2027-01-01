// The home page layout someone has picked: "compact-tiles" (live tiles) or
// "comfortable" (cards). It's only saved once they choose, so null means
// they haven't been asked yet.
import { MODE_STORAGE_KEY } from "./tileRegistry";

const MODES = ["compact-tiles", "comfortable"];
export const DEFAULT_MODE = "compact-tiles";
export const isMode = (mode) => MODES.includes(mode);

export function pickedMode() {
  try {
    const saved = localStorage.getItem(MODE_STORAGE_KEY);
    return isMode(saved) ? saved : null;
  } catch {
    return null;
  }
}
