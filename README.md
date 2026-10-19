# 🛡️ Compilance Automation

> A reusable, consent-driven digital identity and compliance platform for KYC, AML, risk assessment, and auditable data sharing.

[![TypeScript](https://img.shields.io/badge/TypeScript-94.8%25-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=20232A)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![License](https://img.shields.io/badge/License-To%20be%20defined-lightgrey)](#license)

## 📖 Overview

Compilance Automation is designed to help businesses reuse trusted identity verification while keeping customers in control of their data. A customer verifies their identity once, then authorizes businesses to access only the verified attributes required for a specific onboarding or compliance workflow.

The platform is intended to support the complete customer compliance lifecycle—from identity collection and KYC verification to consent, risk assessment, transaction monitoring, alerting, and auditability.

## 🎯 Product Goals

- 🔐 Verify a customer once through trusted verification providers.
- 🪪 Maintain a unified identity with verified attributes, documents, and evidence.
- 🤝 Let businesses request only the information they need.
- ✅ Give customers explicit control over granting, rejecting, and revoking consent.
- ⚖️ Assess compliance risk using configurable rules and signals.
- 🚨 Detect suspicious activity through AML and transaction monitoring.
- 📚 Preserve an auditable history of verification, consent, risk, and compliance events.

## ✨ Core Capabilities

### 👤 Customer Identity Management

- Register and maintain customer profiles.
- Store identity attributes, documents, verification records, and compliance profiles.
- Maintain a unified view of the customer's current identity and compliance status.

### 🪪 KYC & Identity Verification

- Collect identity information and supporting documents.
- Integrate with external KYC and identity verification providers.
- Record provider responses, verification evidence, and timestamps.
- Track document-level and overall verification status.

### 📊 Risk Engine

- Aggregate signals from KYC, AML screening, customer attributes, and activity.
- Apply configurable risk rules.
- Calculate risk scores and risk levels.
- Trigger enhanced review when configurable thresholds are reached.

### 🤝 Consent & Data Sharing

- Allow businesses to request specific identity attributes or compliance information.
- Present requests to customers for approval.
- Record granted, rejected, expired, and revoked consent.
- Share only the information authorized by the customer.

### 🏢 Tenant Management

- Register and manage businesses using the platform.
- Configure tenant-specific KYC, AML, risk, and data-sharing requirements.
- Manage API credentials and access permissions.
- Support business-initiated verification and information requests.

### 🔎 Identity Activity & Event Monitoring

- Track identity changes, verification events, consent actions, and compliance updates.
- Detect events that require re-verification or risk reassessment.
- Trigger notifications and automated workflows for significant events.

### 💸 Transaction & AML Monitoring

- Receive and monitor customer transaction data.
- Apply configurable AML detection rules.
- Identify suspicious transaction patterns and generate alerts.
- Feed relevant AML findings into the customer's risk profile.

### 🧾 Compliance Records & Auditability

- Maintain verification, consent, risk, AML, and activity history.
- Record decisions, sources, timestamps, and event context.
- Provide an auditable record of customer compliance activity.

## 🏗️ Architecture

The repository is organized as a full-stack TypeScript application:

```text
Compilance_Automation/
├── client/                  # React + Vite frontend
├── server/                  # Express + TypeScript backend
├── event_driven_arch.png    # Event-driven architecture diagram
└── README.md
```

![Event-driven architecture](./event_driven_arch.png)

### Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, React Router, Vite, TypeScript |
| Backend | Node.js, Express, TypeScript |
| Data layer | PostgreSQL, Drizzle ORM, `pg` |
| Validation & security | Zod, bcryptjs, JSON Web Tokens |
| Background processing | BullMQ, Redis-compatible queue infrastructure |
| Testing | Jest, ts-jest |
| Quality | ESLint, Prettier |

## 🚀 Getting Started

### Prerequisites

Install the following before running the project:

- [Node.js](https://nodejs.org/) 20 or newer recommended
- [pnpm](https://pnpm.io/)
- PostgreSQL
- Redis-compatible infrastructure for background jobs, where required by the enabled features

### 1. Clone the repository

```bash
git clone https://github.com/tusharpatil03/Compilance_Automation.git
cd Compilance_Automation
```

### 2. Install dependencies

Install dependencies in both workspaces:

```bash
cd client
pnpm install

cd ../server
pnpm install
```

### 3. Configure environment variables

Create environment files according to the configuration expected by the application. Do not commit secrets, private keys, database credentials, provider credentials, or production tokens.

Typical configuration areas include:

- Database connection details
- JWT and application security secrets
- Redis or queue connection details
- External KYC and AML provider credentials
- CORS and frontend origin settings
- Application port and runtime environment

> ℹ️ Check the server configuration and initialization scripts for the exact variable names required by the current implementation.

### 4. Prepare the database

From the `server` directory:

```bash
pnpm db:generate
pnpm db:migrate
```

For development-only schema synchronization, you can use:

```bash
pnpm db:push
```

### 5. Run the application

Start the backend in development mode:

```bash
cd server
pnpm dev
```

In a second terminal, start the frontend:

```bash
cd client
pnpm dev
```

The Vite development server will display the local frontend URL in the terminal.

## 🧰 Useful Commands

### Client

Run these commands from `client/`:

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the Vite development server |
| `pnpm build` | Type-check and build the frontend |
| `pnpm lint` | Run ESLint |
| `pnpm lint:fix` | Automatically fix lint issues where possible |
| `pnpm format` | Format frontend files with Prettier |
| `pnpm format:check` | Verify formatting |
| `pnpm preview` | Preview the production build locally |

### Server

Run these commands from `server/`:

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the backend with file watching |
| `pnpm build` | Type-check and bundle the backend |
| `pnpm start` | Start the production build |
| `pnpm type-check` | Run the TypeScript compiler without emitting files |
| `pnpm test` | Run the Jest test suite |
| `pnpm test:watch` | Run tests in watch mode |
| `pnpm lint` | Run ESLint |
| `pnpm lint:fix` | Automatically fix lint issues where possible |
| `pnpm format` | Format server files with Prettier |
| `pnpm format:check` | Verify formatting |
| `pnpm db:generate` | Generate database migrations |
| `pnpm db:migrate` | Apply development migrations |
| `pnpm db:migrate:prod` | Apply production migrations |
| `pnpm db:generate-dbml` | Generate a DBML representation of the schema |
| `pnpm init` | Run server initialization tasks |

## 🧪 Testing

The server test suite includes unit tests for security utilities, authentication services, controllers, repositories, and test helpers.

```bash
cd server
pnpm test
pnpm test:watch
```

Before opening a pull request, also run:

```bash
pnpm type-check
pnpm lint
pnpm format:check
```

When adding or changing compliance functionality, include tests for:

- ✅ Successful workflows
- ❌ Validation and authorization failures
- 🔁 Consent lifecycle transitions
- 🧩 Provider and queue failure scenarios
- 🔒 Sensitive-data handling and access boundaries
- 🧾 Audit event creation and immutability expectations
- ⚖️ Risk-rule edge cases and threshold behavior

## 🔒 Security & Privacy Principles

Because this platform handles sensitive identity and compliance information:

- Apply least-privilege access to tenants, operators, services, and customers.
- Never log passwords, tokens, identity documents, or unnecessary personal data.
- Encrypt sensitive data in transit and at rest where appropriate.
- Store only the minimum information required for a defined compliance purpose.
- Validate all external input at API boundaries.
- Make consent scope, purpose, expiry, and revocation explicit.
- Preserve immutable or tamper-evident audit records where required.
- Rotate credentials and use separate secrets for development, staging, and production.
- Treat provider responses and AML findings as sensitive compliance data.

> ⚠️ This project is not, by itself, a statement of regulatory compliance. Deployments must be reviewed against applicable laws, regulations, contractual obligations, retention requirements, and security standards.

## 🧭 Domain Glossary

| Term | Meaning |
| --- | --- |
| **KYC** | Know Your Customer; the process of verifying a customer's identity. |
| **AML** | Anti-Money Laundering; controls for detecting and preventing financial crime. |
| **Tenant** | A business or organization using the platform. |
| **Consent** | A customer's authorization for a defined business, purpose, scope, and duration. |
| **Risk Profile** | A customer's current risk score, level, and contributing factors. |
| **Verification Provider** | An external service that verifies identity information or documents. |
| **Identity Activity** | An action or change involving identity, verification, consent, or compliance. |
| **Transaction Monitoring** | Analysis of transactions to identify potentially suspicious activity. |

## 🤝 Contributing

Contributions are welcome and should preserve the platform's security, privacy, and auditability goals.

### Contribution workflow

1. Fork the repository.
2. Create a focused branch:

   ```bash
   git checkout -b feat/consent-expiration
   ```

3. Make the smallest complete change that solves the problem.
4. Add or update tests for behavior and edge cases.
5. Run type checks, linting, formatting checks, and relevant tests.
6. Update documentation when APIs, workflows, configuration, or domain behavior changes.
7. Open a pull request with a clear summary, testing notes, and security/privacy considerations.

### Pull request checklist

- [ ] The change has a clear scope and description.
- [ ] Tests were added or updated where appropriate.
- [ ] `pnpm type-check` passes.
- [ ] `pnpm lint` passes.
- [ ] `pnpm format:check` passes.
- [ ] No secrets or sensitive customer data are included.
- [ ] API, database, migration, and environment changes are documented.
- [ ] Consent, authorization, audit, and data-minimization behavior has been considered.
- [ ] Breaking changes are clearly identified.

### Commit guidance

Use concise, descriptive commit messages, for example:

```text
feat(consent): support consent expiration
fix(risk): handle missing AML signal
 docs: clarify local database setup
```

## 🗺️ Roadmap Areas

Potential areas for continued development include:

- 🔌 Additional KYC, sanctions, PEP, and adverse-media provider integrations
- 🧠 Configurable risk-rule management and explainable risk decisions
- 🪪 Document versioning, evidence retention, and re-verification workflows
- 🤝 Consent dashboards with scope, purpose, expiry, and revocation controls
- 📡 Event-driven workflow orchestration and notifications
- 💸 Transaction monitoring scenarios and case management
- 📈 Operational dashboards for tenant and compliance teams
- 🔍 Stronger observability, audit integrity, and deployment automation

## 📄 License

A project license has not yet been specified. Until a license is added to this repository, please contact the maintainers before redistributing or using the software in production.

## 📬 Contact

For questions, ideas, or security concerns, open a GitHub issue in this repository. Please do not include real identity documents, production credentials, personal data, or confidential compliance information in issues or pull requests.

---

Built with ❤️ for safer, more transparent, and customer-controlled compliance workflows.
