import { beforeEach, describe, expect, it, vi } from "vitest";
import { recover } from "./lazyPage";

describe("recover", () => {
  beforeEach(() => sessionStorage.clear());

  it("restarts the app once, then shows a message", () => {
    const reload = vi.fn();
    expect(recover(100000, reload)).toBeInstanceOf(Promise);
    expect(recover(101000, reload)).toHaveProperty("default");
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("restarts again for a later update", () => {
    const reload = vi.fn();
    recover(100000, reload);
    recover(200000, reload);
    expect(reload).toHaveBeenCalledTimes(2);
  });

  it("doesn't restart while offline", () => {
    const online = vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    const reload = vi.fn();
    expect(recover(100000, reload)).toHaveProperty("default");
    expect(reload).not.toHaveBeenCalled();
    online.mockRestore();
  });
});
