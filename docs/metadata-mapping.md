# Metadata Mapping

The reference implementation maps Blogger Atom records into `oai_dc`.

| Source | OAI Dublin Core |
|---|---|
| Atom title | `dc:title` |
| Atom author | `dc:creator` |
| Blogger labels | `dc:subject` |
| Atom summary/content | `dc:description` |
| Publisher default | `dc:publisher` |
| Published/updated date | `dc:date` |
| Content type | `dc:type` |
| Canonical alternate link | `dc:identifier` |
| Language default | `dc:language` |
| Rights metadata, if available | `dc:rights` |

## Identifier distinction

OAI record identifier:

`oai:indrastra.com:<slug>`

Public article URL in Dublin Core `dc:identifier`:

`https://www.indrastra.com/...`

These serve different purposes and should not be conflated.

## Quality improvements

- Normalize author names and multiple contributors.
- Preserve publication and modification dates separately.
- Define a controlled subject taxonomy.
- Validate canonical URLs.
- Populate rights consistently.
- Derive language rather than defaulting blindly.
- Consider richer formats only after interoperability needs are established.
