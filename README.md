# IndraStra OAI

OAI-PMH 2.0 metadata-harvesting reference implementation for IndraStra publishing content.

**Public production endpoint:** https://oai.indrastra.com/  
**Upstream source:** Blogger Atom feed — https://www.indrastra.com/feeds/posts/default?alt=atom  
**Protocol:** OAI-PMH 2.0  
**Metadata format:** `oai_dc` (Dublin Core)

> This repository contains a reconstructed reference implementation based on the project dossier. It is not a recovered copy of the production Worker source and is not intended to deploy, replace, or control the live service.

## Repository purpose

This repository is for source code, documentation, development, testing, and project history only. It is **not a deployment repository**. The production OAI endpoint and its infrastructure are separate and remain untouched.

## Features in the reference implementation

- OAI-PMH verbs: `Identify`, `ListMetadataFormats`, `ListSets`, `ListIdentifiers`, `ListRecords`, `GetRecord`
- Blogger Atom ingestion and parsing
- Dublin Core `oai_dc` metadata mapping
- Label-based sets
- Date filtering
- Resumption-token pagination
- Protocol errors in OAI-PMH XML
- CORS handling
- Unit tests and GitHub Actions CI

## Local development and tests

Requires Node.js 22 or later.

```bash
npm install
npm test
```

Optional local Worker runtime:

```bash
npm run dev
```

The local runtime is for experimentation only. No deployment command or deployment workflow is part of the project.

## OAI identifiers

The reference implementation uses:

```
oai:indrastra.com:<normalized-entry-id>
```

The public article permalink is exposed separately as `dc:identifier`.

## Important implementation notes

- The code has not been verified against the live production implementation.
- Blogger feed paging, cache behavior, date semantics, protocol edge cases, and interoperability require review.
- Source-feed dates are used as OAI datestamps in this reference implementation.
- Deletion tombstones are not persisted.
- The implementation is a development baseline, not a production replacement.

## Project documentation

- [Architecture](docs/architecture.md)
- [Metadata mapping](docs/metadata-mapping.md)
- [Compliance checklist](docs/compliance-checklist.md)
- [Operations and endpoint checks](docs/operations.md)
- [Production separation policy](docs/production-separation.md)

## License

MIT. See [LICENSE](LICENSE).
