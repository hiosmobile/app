import { describe, expect, it } from "vitest";
import { newestRelease } from "./releases";

const release = (tag_name, extra) => ({
  tag_name,
  published_at: "2026-05-29T13:18:03Z",
  html_url: `https://github.com/x/${tag_name}`,
  ...extra,
});

describe("newest release", () => {
  it("counts pre-releases, but not drafts or odd tags", () => {
    const found = newestRelease([
      release("v1.0.0-beta.5"),
      release("v1.0.0-beta.6", { prerelease: true }),
      release("v9.0.0", { draft: true }),
      release("nightly"),
    ]);
    expect(found.version).toBe("1.0.0-beta.6");
    expect(found.url).toBe("https://github.com/x/v1.0.0-beta.6");
  });

  it("copes with none", () => {
    expect(newestRelease([])).toBeNull();
  });
});
