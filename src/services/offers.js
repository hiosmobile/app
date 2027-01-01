// src/services/offers.js
// Shared by the HiRewards page and the offers widget
const BLOG_ID = "8654667946288784337";
const API_KEY = import.meta.env.VITE_BLOGGER_API_KEY || "";

// Offers are written as "31/12/2026" or "31/12/2026 23:59". The browser would
// read those as American dates, so the UK ones are taken apart here.
// An offer with no time lasts until the end of that day.
export function parseOfferExpiryMs(expiryStr) {
  if (!expiryStr || typeof expiryStr !== "string") return null;
  const trimmed = expiryStr.trim();

  const uk = trimmed.match(
    /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})(?:[\s,]+(\d{1,2}):(\d{2}))?$/
  );
  const iso = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if (uk || iso) {
    const [day, month, year] = uk ? uk.slice(1, 4) : iso.slice(1, 4).reverse();
    const hours = uk?.[4] ?? 23;
    const mins = uk?.[5] ?? 59;
    return new Date(+year, +month - 1, +day, +hours, +mins, 59, 999).getTime();
  }

  const parsed = Date.parse(trimmed);
  if (!isNaN(parsed)) {
    const d = new Date(parsed);
    if (d.getHours() === 0 && d.getMinutes() === 0 && d.getSeconds() === 0) {
      d.setHours(23, 59, 59, 999);
    }
    return d.getTime();
  }

  return null;
}

export function hasOfferEnded(offer, nowMs = Date.now()) {
  const endsAt = parseOfferExpiryMs(offer.expiryInfo);
  return endsAt !== null && endsAt <= nowMs;
}

// "ends today", "ends in 3 days", "ends 14 february"
export function describeOfferEnd(offer, nowMs = Date.now()) {
  const endsAt = parseOfferExpiryMs(offer.expiryInfo);
  if (endsAt === null) return "no end date";

  const midnight = (ms) => new Date(ms).setHours(0, 0, 0, 0);
  const days = Math.round((midnight(endsAt) - midnight(nowMs)) / 86400000);
  if (days <= 0) return "ends today";
  if (days === 1) return "ends tomorrow";
  if (days < 7) return `ends in ${days} days`;

  const end = new Date(endsAt);
  return `ends ${end
    .toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year:
        end.getFullYear() === new Date(nowMs).getFullYear()
          ? undefined
          : "numeric",
    })
    .toLowerCase()}`;
}

function parseBloggerPost(post) {
  const rawContent = post.content || "";
  const textWithNewlines = rawContent
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/div>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n");

  const parsedDoc = new DOMParser().parseFromString(textWithNewlines, "text/html");
  const cleanText = parsedDoc.body.textContent || "";

  const parts = cleanText.split("===DETAILS===");
  const description = parts[0].trim();
  const detailsSection = parts.length > 1 ? parts[1].trim() : "";

  let expiryInfo = "No expiry information.";
  let points = null;
  const postedDate = post.published ? new Date(post.published) : null;

  if (detailsSection) {
    const lines = detailsSection.split("\n");
    lines.forEach((line) => {
      const cleanLine = line.trim().toLowerCase();
      if (cleanLine.startsWith("points:")) {
        const val = parseInt(line.substring(7).trim(), 10);
        if (!isNaN(val)) points = val;
      } else if (cleanLine.startsWith("expires:")) {
        expiryInfo = line.substring(8).trim();
      }
    });
  }

  return {
    id: post.id,
    title: post.title || "No Title",
    description,
    expiryInfo,
    points,
    postedDate,
  };
}

function sortOffersByDate(offers) {
  return [...offers].sort(
    (a, b) => (b.postedDate?.getTime() || 0) - (a.postedDate?.getTime() || 0)
  );
}

export async function fetchOffersByLabel(label) {
  if (!API_KEY) {
    throw new Error("Please configure your Blogger API Key in your .env file.");
  }

  const url = `https://www.googleapis.com/blogger/v3/blogs/${BLOG_ID}/posts?fetchBodies=true&labels=${label}&maxResults=500&key=${API_KEY}`;
  const response = await fetch(url);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      `Google API Error: ${errorData?.error?.message || response.statusText}`
    );
  }

  const data = await response.json();
  return sortOffersByDate((data.items || []).map(parseBloggerPost));
}
