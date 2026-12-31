// src/services/offers.js
// Shared by the HiRewards page and the offers widget
const BLOG_ID = "8654667946288784337";
const API_KEY = import.meta.env.VITE_BLOGGER_API_KEY || "";

export function parseOfferExpiryMs(expiryStr) {
  if (!expiryStr || typeof expiryStr !== "string") return null;
  const trimmed = expiryStr.trim();

  const ukMatch = trimmed.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (ukMatch) {
    const [, day, month, year] = ukMatch;
    const d = new Date(Number(year), Number(month) - 1, Number(day), 23, 59, 59, 999);
    return isNaN(d.getTime()) ? null : d.getTime();
  }

  const isoDateOnly = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoDateOnly) {
    const [, year, month, day] = isoDateOnly;
    const d = new Date(Number(year), Number(month) - 1, Number(day), 23, 59, 59, 999);
    return isNaN(d.getTime()) ? null : d.getTime();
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
