import { describe, it, expect } from "vitest";
import { parseAtom } from "../src/atom.js";
import { metadataXml } from "../src/metadata.js";
import { normalizeSetSpec, encodeToken, decodeToken, isDateInRange } from "../src/utils.js";
import { handleOAI } from "../src/oai.js";

const sampleAtom = `<?xml version="1.0"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <entry>
    <id>tag:blogger.com,1999:blog-1.post-123</id>
    <title>Test Article</title>
    <published>2026-11-28T12:00:00Z</published>
    <updated>2026-11-29T12:00:00Z</updated>
    <author><name>Example Author</name></author>
    <category term="Technology"/>
    <summary>Example summary</summary>
    <content>Article content</content>
    <link rel="alternate" type="text/html" href="https://www.indrastra.com/2026/11/test-article.html"/>
  </entry>
</feed>`;

describe("Atom parsing", () => {
  it("parses entries and maps fields", () => {
    const [record] = parseAtom(sampleAtom);
    expect(record.title).toBe("Test Article");
    expect(record.authors).toEqual(["Example Author"]);
    expect(record.url).toContain("test-article.html");
    expect(record.labels).toContain("Technology");
  });
});

describe("utility helpers", () => {
  it("normalizes set labels", () => {
    expect(normalizeSetSpec("Energy & Minerals")).toBe("energy-minerals");
  });
  it("round trips tokens", () => {
    const value = { offset: 100, verb: "ListRecords" };
    expect(decodeToken(encodeToken(value))).toEqual(value);
  });
  it("filters dates inclusively", () => {
    expect(isDateInRange("2026-11-15", "2026-11-01", "2026-11-30")).toBe(true);
    expect(isDateInRange("2026-12-01", "2026-11-01", "2026-11-30")).toBe(false);
  });
});

describe("metadata", () => {
  it("emits oai_dc", () => {
    const [r] = parseAtom(sampleAtom);
    const xml = metadataXml(r);
    expect(xml).toContain("<dc:title>Test Article</dc:title>");
    expect(xml).toContain("<dc:identifier>https://www.indrastra.com/2026/11/test-article.html</dc:identifier>");
  });
});

describe("OAI protocol", () => {
  const record = {
    id: "sample",
    oaiIdentifier: "oai:indrastra.com:sample",
    title: "Sample",
    authors: ["Author"],
    description: "Description",
    url: "https://example.com/sample",
    published: "2026-11-01",
    datestamp: "2026-11-01",
    labels: ["Technology"],
    sets: [{ spec: "technology", name: "Technology" }],
    publisher: "IndraStra Global",
    language: "en",
    type: "Text"
  };
  const env = { BASE_URL: "https://oai.indrastra.com/", PAGE_SIZE: "1" };

  it("responds to Identify", async () => {
    const xml = await handleOAI(new URLSearchParams("verb=Identify"), [record], env);
    expect(xml).toContain("<protocolVersion>2.0</protocolVersion>");
  });
  it("responds to GetRecord", async () => {
    const params = new URLSearchParams("verb=GetRecord&metadataPrefix=oai_dc&identifier=oai%3Aindrastra.com%3Asample");
    const xml = await handleOAI(params, [record], env);
    expect(xml).toContain("<GetRecord>");
    expect(xml).toContain("<dc:title>Sample</dc:title>");
  });
  it("returns protocol error for invalid verb", async () => {
    const xml = await handleOAI(new URLSearchParams("verb=Wrong"), [record], env);
    expect(xml).toContain('code="badVerb"');
  });
});
