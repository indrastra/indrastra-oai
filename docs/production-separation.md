# Production Separation Policy

## Purpose of this repository

The GitHub repository `indrastra/indrastra-oai` is a source-code, documentation, testing, and development repository. It is not a deployment repository and does not control the production service.

## Production service

The public service remains separate:

- Endpoint: https://oai.indrastra.com/
- Source feed: Blogger Atom
- Production infrastructure and configuration are not managed from this repository.

## Safety

- No automated deployment workflow.
- No deployment credentials or production secrets stored here.
- CI may run tests and code validation only.
- Local development configuration is not a production deployment instruction.
- Never treat reconstructed source in this repository as a replacement for production without a separately approved project decision.

## Local development

The Wrangler configuration is retained only to support local development/testing of the Worker-style reference implementation. No deploy workflow or deployment script is provided.
