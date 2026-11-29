import { metadataXml, headerXml } from "./metadata.js";
import { dateOnly, encodeToken, decodeToken, xmlEscape, protocolError } from "./utils.js";

const OAI_NS = "http://www.openarchives.org/OAI/2.0/";
const DC_NS = "http://www.openarchives.org/OAI/2.0/oai_dc/";
const DC_SCHEMA = "http://www.openarchives.org/OAI/2.0/oai_dc.xsd";

function requestXml(base, params) {
  const attrs = [...params.entries()].map(([k, v]) => ` ${k}="${xmlEscape(v)}`).join("");
  return `<request${attrs}>${xmlEscape(base)}</request>`;
}

function wrap(base, params, body) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<OAI-PMH xmlns="${OAI_NS}"><responseDate>${new Date().toISOString()}</responseDate>${requestXml(base, params)}${body}</OAI-PMH>`;
}

function err(base, params, code, message) {
  return wrap(base, params, `<error code="${xmlEscape(code)}">${xmlEscape(message)}</error>`);
}

function validDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
}

function setList(records) {
  const map = new Map();
  for (const r of records) for (const s of r.sets || []) {
    if (s.spec && s.name) map.set(s.spec, s.name);
  }
  return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
}

function filterRecords(records, params) {
  const from = params.get("from") || "";
  const until = params.get("until") || "";
  const set = params.get("set") || "";
  return records.filter((r) => {
    const d = dateOnly(r.datestamp || r.published);
    if (from && d < from) return false;
    if (until && d > until) return false;
    if (set && !(r.sets || []).some((s) => s.spec === set)) return false;
    return true;
  });
}

function checkDates(params) {
  const from = params.get("from");
  const until = params.get("until");
  if (from && !validDate(from)) return ["badArgument", "Invalid from date. Use YYYY-MM-DD."];
  if (until && !validDate(until)) return ["badArgument", "Invalid until date. Use YYYY-MM-DD."];
  if (from && until && from > until) return ["badArgument", "The from date is later than the until date."];
  return null;
}

function tokenPage(records, pageSize, base, params, tokenPayload = null) {
  const offset = tokenPayload?.offset || 0;
  const page = records.slice(offset, offset + pageSize);
  const next = offset + pageSize < records.length
    ? `<resumptionToken>${xmlEscape(encodeToken({ offset: offset + pageSize, verb: params.get("verb"), metadataPrefix: params.get("metadataPrefix"), from: params.get("from"), until: params.get("until"), set: params.get("set") }))}</resumptionToken>`
    : `<resumptionToken/>`;
  return { page, next };
}

export async function handleOAI(params, records, env) {
  const base = env.BASE_URL || "https://oai.indrastra.com/";
  const verb = params.get("verb");
  const allowed = ["Identify", "ListMetadataFormats", "ListSets", "ListIdentifiers", "ListRecords", "GetRecord"];
  if (!verb) return err(base, params, "badVerb", "Missing verb parameter.");
  if (!allowed.includes(verb)) return err(base, params, "badVerb", "Illegal OAI-PMH verb.");
  const token = params.get("resumptionToken");
  if (token && (params.size !== 2 || params.get("verb") !== verb)) return err(base, params, "badArgument", "A resumptionToken cannot be combined with other arguments.");
  const dateErr = checkDates(params);
  if (dateErr && ["ListRecords", "ListIdentifiers"].includes(verb)) return err(base, params, ...dateErr);

  if (verb === "Identify") {
    if (params.size !== 1) return err(base, params, "badArgument", "Identify accepts no arguments other than verb.");
    const body = `<Identify><repositoryName>${xmlEscape(env.REPOSITORY_NAME || "IndraStra Global")}</repositoryName><baseURL>${xmlEscape(base)}</baseURL><protocolVersion>2.0</protocolVersion><adminEmail>${xmlEscape(env.ADMIN_EMAIL || "info@indrastra.com")}</adminEmail><earliestDatestamp>2000-01-01</earliestDatestamp><deletedRecord>no</deletedRecord><granularity>YYYY-MM-DD</granularity></Identify>`;
    return wrap(base, params, body);
  }

  if (verb === "ListMetadataFormats") {
    const id = params.get("identifier");
    if (params.size > 2 || (id && !records.some((r) => r.oaiIdentifier === id))) {
      if (id) return err(base, params, "idDoesNotExist", "The identifier does not exist.");
      return err(base, params, "badArgument", "Unexpected arguments.");
    }
    return wrap(base, params, `<ListMetadataFormats><metadataFormat><metadataPrefix>oai_dc</metadataPrefix><schema>${DC_SCHEMA}</schema><metadataNamespace>http://purl.org/dc/elements/1.1/</metadataNamespace></metadataFormat></ListMetadataFormats>`);
  }

  if (verb === "ListSets") {
    if (params.size !== 1) return err(base, params, "badArgument", "ListSets accepts no arguments other than verb.");
    const sets = setList(records);
    const body = sets.length ? sets.map(([spec, name]) => `<set><setSpec>${xmlEscape(spec)}</setSpec><setName>${xmlEscape(name)}</setName></set>`).join("") : `<error code="noSetHierarchy">The repository does not support sets.</error>`;
    return wrap(base, params, `<ListSets>${body}</ListSets>`);
  }

  if (verb === "GetRecord") {
    if (params.size !== 3 || !params.has("metadataPrefix") || !params.has("identifier")) return err(base, params, "badArgument", "GetRecord requires identifier and metadataPrefix.");
    if (params.get("metadataPrefix") !== "oai_dc") return err(base, params, "cannotDisseminateFormat", "Unsupported metadataPrefix.");
    const record = records.find((r) => r.oaiIdentifier === params.get("identifier"));
    if (!record) return err(base, params, "idDoesNotExist", "The identifier does not exist.");
    return wrap(base, params, `<GetRecord>${headerXml(record)}${metadataXml(record)}</GetRecord>`);
  }

  if (["ListRecords", "ListIdentifiers"].includes(verb)) {
    if (token) {
      const decoded = decodeToken(token);
      if (!decoded || decoded.verb !== verb) return err(base, params, "badResumptionToken", "Invalid resumption token.");
      const tokenParams = new URLSearchParams({ verb, metadataPrefix: decoded.metadataPrefix || "oai_dc" });
      if (decoded.from) tokenParams.set("from", decoded.from);
      if (decoded.until) tokenParams.set("until", decoded.until);
      if (decoded.set) tokenParams.set("set", decoded.set);
      const filtered = filterRecords(records, tokenParams);
      const pageSize = Number(env.PAGE_SIZE || 100);
      const page = filtered.slice(decoded.offset, decoded.offset + pageSize);
      const more = decoded.offset + pageSize < filtered.length;
      const nextToken = more ? encodeToken({ ...decoded, offset: decoded.offset + pageSize }) : "";
      const items = page.map((r) => verb === "ListIdentifiers" ? headerXml(r) : `${headerXml(r)}${metadataXml(r)}`).join("");
      return wrap(base, params, `<${verb}>${items}${nextToken ? `<resumptionToken>${xmlEscape(nextToken)}</resumptionToken>` : `<resumptionToken/>`}</${verb}>`);
    }
    const allowedParams = ["verb", "metadataPrefix", "from", "until", "set"];
    if ([...params.keys()].some((k) => !allowedParams.includes(k))) return err(base, params, "badArgument", "Unexpected argument.");
    if (params.get("metadataPrefix") !== "oai_dc") return err(base, params, "cannotDisseminateFormat", "Unsupported or missing metadataPrefix.");
    const filtered = filterRecords(records, params);
    if (!filtered.length) return err(base, params, "noRecordsMatch", "No records match the request.");
    const pageSize = Number(env.PAGE_SIZE || 100);
    const page = filtered.slice(0, pageSize);
    const more = pageSize < filtered.length;
    const nextToken = more ? encodeToken({ offset: pageSize, verb, metadataPrefix: "oai_dc", from: params.get("from"), until: params.get("until"), set: params.get("set") }) : "";
    const items = page.map((r) => verb === "ListIdentifiers" ? headerXml(r) : `${headerXml(r)}${metadataXml(r)}`).join("");
    return wrap(base, params, `<${verb}>${items}${nextToken ? `<resumptionToken>${xmlEscape(nextToken)}</resumptionToken>` : `<resumptionToken/>`}</${verb}>`);
  }
  return err(base, params, "badVerb", "Unsupported verb.");
}
