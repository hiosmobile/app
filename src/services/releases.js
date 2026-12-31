// src/services/releases.js
import { compareVersions, isVersion } from "../utils/version";

export const RELEASES_PAGE = "https://github.com/hiosmobile/app/releases";
const RELEASES_API =
  "https://api.github.com/repos/hiosmobile/app/releases?per_page=30";

// GitHub's own "latest" address skips pre-releases, so pick from the full list
export function newestRelease(releases) {
  const [newest] = releases
    .filter((release) => !release.draft && isVersion(release.tag_name))
    .sort((a, b) => compareVersions(b.tag_name, a.tag_name));
  if (!newest) return null;
  return {
    version: newest.tag_name.replace(/^v/, ""),
    date: newest.published_at,
    url: newest.html_url,
  };
}

export async function fetchNewestRelease(signal) {
  const response = await fetch(RELEASES_API, { signal });
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
  return newestRelease(await response.json());
}
