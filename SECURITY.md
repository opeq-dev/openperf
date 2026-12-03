# Security policy

## Report a vulnerability

Report security problems privately, never in a public issue or pull request:

- [Open a private advisory](https://github.com/opeq-dev/openperf/security/advisories/new) on GitHub, or
- email [dev@opeq.dev](mailto:dev@opeq.dev).

Include the affected component (a service, `@openperf/sdk` or the docs site), the version, the steps to reproduce and the impact you expect. A proof of concept helps.

## What happens next

- We confirm the report within 3 business days.
- We tell you whether we accept it and how we plan to fix it within 10 business days.
- We fix it in a release, publish a GitHub security advisory and credit you unless you ask us not to.

Please give us time to release a fix before you disclose the problem.

## Supported versions

Fixes go into the latest minor release of each component:

| Component               | Supported          |
| ----------------------- | ------------------ |
| OpenPerf (the services) | Latest `0.x` minor |
| `@openperf/sdk`         | Latest `0.x` minor |

Upgrade to the latest release before reporting, when you can.

## Scope

In scope: the services in `apps/`, the packages in `packages/`, the published images and `@openperf/sdk`.

Out of scope: problems that need a compromised host, findings from automated scanners without a working exploit, and denial of service by sending a large volume of traffic.
