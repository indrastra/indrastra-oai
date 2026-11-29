# OAI-PMH Compliance and Interoperability Checklist

This is a review checklist, not a declaration of complete protocol compliance.

## Verbs

- [ ] Identify
- [ ] ListMetadataFormats
- [ ] ListSets
- [ ] ListIdentifiers
- [ ] ListRecords
- [ ] GetRecord

## Protocol behavior

- [ ] Correct response root and namespace
- [ ] Correct request echo
- [ ] responseDate
- [ ] Error codes and conditions
- [ ] badVerb
- [ ] badArgument
- [ ] cannotDisseminateFormat
- [ ] noRecordsMatch
- [ ] noMetadataFormats
- [ ] idDoesNotExist
- [ ] badResumptionToken
- [ ] noSetHierarchy
- [ ] Resumption-token parameter restrictions
- [ ] Token expiration/validity policy documented
- [ ] from/until inclusive semantics and granularity
- [ ] Set filtering
- [ ] XML well-formedness
- [ ] OAI-PMH schema validation

## Metadata

- [ ] oai_dc namespace/schema
- [ ] Required title/identifier policy
- [ ] Valid date values
- [ ] Stable OAI identifiers
- [ ] Canonical article URL
- [ ] Author names
- [ ] Subject values
- [ ] Language
- [ ] Rights
- [ ] Duplicate records
- [ ] Deleted-record policy

## Interoperability

- [ ] Test harvester client
- [ ] Test repository import
- [ ] Test pagination at page boundary
- [ ] Test source feed larger than configured page size
- [ ] Test source feed outage
- [ ] Test malformed source record
- [ ] Test feed update/modified record
- [ ] Test empty date-range result
