export function xmlEscape(value = "") {
  return String(value).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;"
  }[c]));
}

export function encodeToken(payload) {
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/=+$/, "");
}

export function decodeToken(token) {
  try {
    const normalized = token.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(normalized);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

export function normalizeSetSpec(label) {
  return String(label || "")
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function dateOnly(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

export function isDateInRange(date, from, until) {
  const d = dateOnly(date);
  if (!d) return false;
  if (from && d < from) return false;
  if (until && d > until) return false;
  return true;
}

export function xmlResponse(body, status = 200) {
  return new Response(body, {
    status,
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "access-control-allow-origin": "*",
      "cache-control": "public, max-age=60"
    }
  });
}

export function protocolError(baseUrl, code, message, requestAttrs = "") {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<OAI-PMH xmlns="http://www.openarchives.org/OAI/2.0/">\n<responseDate>${new Date().toISOString()}</responseDate>\n<request${requestAttrs}>${xmlEscape(baseUrl)}</request>\n<error code="${xmlEscape(code)}">${xmlEscape(message)}</error>\n</OAI-PMH>`;
}
