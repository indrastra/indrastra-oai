# Architecture

## Known production baseline

```text
IndraStra.com (Blogger)
  └─ Atom feed
      └─ Separate production infrastructure
          └─ OAI-PMH endpoint: https://oai.indrastra.com/
              └─ External harvesters / libraries / aggregators
```

Known project baseline: Blogger Atom is the source; the production service exposes OAI-PMH and `oai_dc`. Label-based sets, date filtering, and pagination are part of the reported production implementation. Details are historical/project context and not verified against the production source in this repository.

## Reference implementation

```text
HTTP request
  └─ Worker-style fetch handler (local development)
      └─ cached records
          └─ Blogger Atom fetch / parse
              └─ OAI verb router
                  ├─ Identify
                  ├─ ListMetadataFormats
                  ├─ ListSets
                  ├─ ListIdentifiers
                  ├─ ListRecords
                  └─ GetRecord
```

This reference implementation is not production code and is not connected to the live endpoint.

## Future architecture

A metadata registry may become the master source of normalized records:

```text
Blogger ─┐
OJS ─────┼─ connectors ──> Article Registry ──> OAI-PMH
RSS ─────┤                              ├──────> REST API
Other ───┘                              └──────> RSS/Atom
```

The public production endpoint should remain stable during any future source/registry migration.
