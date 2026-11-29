import { xmlEscape } from "./utils.js";

export function metadataXml(record) {
  const elements = [
    ["title", record.title],
    ...record.authors.map((a) => ["creator", a]),
    ...record.labels.map((s) => ["subject", s]),
    ["description", record.description],
    ["publisher", record.publisher || "IndraStra Global"],
    ["date", record.published],
    ["type", record.type || "Text"],
    ["identifier", record.url],
    ["language", record.language || "en"],
    ["rights", record.rights]
  ].filter(([, value]) => value);
  const dc = elements.map(([name, value]) => `<dc:${name}>${xmlEscape(value)}</dc:${name}>`).join("");
  return `<metadata><oai_dc:dc xmlns:oai_dc="http://www.openarchives.org/OAI/2.0/oai_dc/" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.openarchives.org/OAI/2.0/oai_dc/ http://www.openarchives.org/OAI/2.0/oai_dc.xsd">${dc}</oai_dc:dc></metadata>`;
}

export function headerXml(record) {
  const sets = (record.sets || []).map((s) => `<setSpec>${xmlEscape(s.spec)}</setSpec>`).join("");
  return `<header><identifier>${xmlEscape(record.oaiIdentifier)}</identifier><datestamp>${xmlEscape(record.datestamp || record.published || "2000-01-01")}</datestamp>${sets}</header>`;
}
