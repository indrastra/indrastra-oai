import { XMLParser } from "fast-xml-parser";
import { dateOnly, normalizeSetSpec } from "./utils.js";

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  textNodeName: "#text",
  trimValues: true,
  parseTagValue: false,
  parseAttributeValue: false,
  isArray: (name) => ["entry", "category", "author"].includes(name)
});

function text(v) {
  if (v == null) return "";
  if (typeof v === "string") return v;
  if (typeof v === "number") return String(v);
  if (typeof v === "object") return v["#text"] || "";
  return "";
}

function htmlToText(value) {
  return String(value || "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function permalink(entry) {
  const links = Array.isArray(entry.link) ? entry.link : entry.link ? [entry.link] : [];
  const link = links.find((l) => l["@_rel"] === "alternate" && l["@_type"]?.includes("html"))
    || links.find((l) => l["@_rel"] === "alternate")
    || links.find((l) => l["@_href"]);
  return link?.["@_href"] || "";
}

function entryId(entry, url) {
  const raw = text(entry.id) || url || text(entry.title);
  try {
    const u = new URL(url || raw);
    const slug = u.pathname.split("/").filter(Boolean).pop() || raw;
    return slug.replace(/\.html?$/i, "");
  } catch {
    return raw.replace(/[^a-zA-Z0-9._-]+/g, "-").slice(0, 180);
  }
}

export function parseAtom(xml) {
  const parsed = parser.parse(xml);
  const feed = parsed.feed || parsed["atom:feed"] || {};
  const entries = Array.isArray(feed.entry) ? feed.entry : feed.entry ? [feed.entry] : [];
  return entries.map((e) => {
    const url = permalink(e);
    const authors = Array.isArray(e.author) ? e.author : e.author ? [e.author] : [];
    const cats = Array.isArray(e.category) ? e.category : e.category ? [e.category] : [];
    const labels = cats.map((c) => c["@_term"] || text(c)).filter(Boolean);
    const date = text(e.published) || text(e.updated);
    const content = text(e.content) || text(e.summary);
    return {
      id: entryId(e, url),
      oaiIdentifier: "",
      title: text(e.title),
      authors: authors.map((a) => text(a.name) || text(a)).filter(Boolean),
      description: htmlToText(text(e.summary) || content).slice(0, 5000),
      content: htmlToText(content),
      url,
      published: dateOnly(date),
      datestamp: dateOnly(text(e.updated) || text(e.published)),
      labels,
      sets: labels.map((label) => ({ spec: normalizeSetSpec(label), name: label })),
      language: "en",
      type: "Text",
      publisher: "IndraStra Global",
      rights: "",
      rawId: text(e.id)
    };
  });
}

export async function fetchAtomRecords(env, requestUrl, cache) {
  const feedUrl = env.SOURCE_FEED_URL || "https://www.indrastra.com/feeds/posts/default?alt=atom";
  const pageSize = Number(env.SOURCE_PAGE_SIZE || 500);
  const maxPages = Number(env.MAX_SOURCE_PAGES || 10);
  const all = [];
  for (let page = 0; page < maxPages; page++) {
    const url = new URL(feedUrl);
    url.searchParams.set("max-results", String(pageSize));
    url.searchParams.set("start-index", String(page * pageSize + 1));
    const response = await fetch(url.toString(), {
      headers: { "accept": "application/atom+xml, application/xml, text/xml" }
    });
    if (!response.ok) throw new Error(`Source feed returned HTTP ${response.status}`);
    const records = parseAtom(await response.text());
    all.push(...records);
    if (records.length < pageSize) break;
  }
  const namespace = env.REPOSITORY_IDENTIFIER || "indrastra.com";
  for (const r of all) r.oaiIdentifier = `oai:${namespace}:${r.id}`;
  return all;
}
