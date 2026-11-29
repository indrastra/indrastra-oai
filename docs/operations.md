# Operations and Endpoint Checks

## Public endpoint smoke tests

The following checks target the public service only for observation. They do not modify it.

```bash
curl -s 'https://oai.indrastra.com/?verb=Identify'
curl -s 'https://oai.indrastra.com/?verb=ListMetadataFormats'
curl -s 'https://oai.indrastra.com/?verb=ListSets'
curl -s 'https://oai.indrastra.com/?verb=ListIdentifiers&metadataPrefix=oai_dc'
curl -s 'https://oai.indrastra.com/?verb=ListRecords&metadataPrefix=oai_dc'
```

## Monitoring recommendations

- Endpoint availability and response time.
- Successful XML parsing.
- Source Atom feed health.
- OAI verb smoke tests.
- Pagination behavior.
- Metadata record count.
- Error rate and upstream fetch failures.

## Suggested cadence

- Daily: endpoint availability.
- Weekly: sample protocol responses and feed.
- Monthly: metadata quality review.
- Quarterly: compliance/interoperability audit.
- Every code change: repository regression suite.
