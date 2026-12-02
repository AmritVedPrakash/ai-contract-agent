# ContractAI — AI Contract Agent (Frontend Demo)

A modern, responsive contract management dashboard built with **React + Vite + Tailwind CSS**. It uses the dark navy / gold visual language from the reference design and runs entirely in the browser with mock data.

> **Demo notice:** there is no backend, database or AI integration. AI contract reviews are generated from mock data and are clearly labelled as demo output. Nothing is uploaded to a server.

New to the codebase? Read **[WORKFLOW.md](./WORKFLOW.md)** for the startup sequence, data flow and page-by-page workflow.

## Features

- **Dashboard** — totals for all, draft, pending review and approved contracts, **total contract value**, recent contracts, quick actions, status overview and an **expiring-soon & renewals** panel.
- **Create / Edit Contract** — validated form with parties, dates, description, key terms, **optional contract logo upload** (PNG/JPG/WEBP/SVG/GIF, 1 MB), **contract value + currency**, and PDF/DOC/DOCX upload. Dates supported through **31 Dec 2030**. Save as draft or create for review.
- **Contract logo** — optional logo/image per contract, shown on the create form, details page, table and cards; stored locally; falls back to initials.
- **AI Contract Review** — upload a document (or review an existing contract), simulated analysis steps, and a mock report with overall risk level, key issues, missing clauses, important terms and suggested improvements. The report can be saved back to a contract and downloaded.
- **Manage Contracts** — full-text search, status/type filters, **sorting** (newest, oldest, expiry, title, value), view, edit, download and delete with confirmation.
- **Contract Details** — contract information, parties, value, dates, status, document preview placeholder, AI review summary and actions. Contracts under review can be **approved or rejected** from the status card; drafts can be submitted for review and rejected contracts can be reopened. **Duplicate** any contract as a draft. **Renew / extend expiry** with +6 months, +1 year, +2 years, +3 years or a custom date (up to 31 Dec 2030), keeping a **renewal history**; expired contracts return to review on renewal.
- **Notifications** — live notification bell in the navbar surfacing expired, expiring-soon, review-pending and AI-review items, plus dashboard renewal alerts.
- **Settings** — local profile, notification preferences, **export backup (JSON)**, **export contracts (CSV)**, **import backup (JSON)** and demo-data reset.
- **Persistence** — contracts and preferences are saved to `localStorage`; uploaded files and logos are stored as data URLs when they fit (2 MB document / 1 MB logo limits); storage-overflow falls back to metadata only.
- **Responsive** — collapsible sidebar drawer, mobile contract cards and fluid layouts.

## Tech stack

- React 18 (JSX)
- Vite 6
- Tailwind CSS 3
- React Router DOM 6
- Lucide React icons

## Getting started

### Windows — one-click

1. Extract the zip file.
2. Double-click **`START.bat`**.
3. The first run installs dependencies (about a minute), then the browser opens at `http://localhost:5173`.
4. To stop the app, press `Ctrl+C` in the black window.

> Requires Node.js 18 or newer — download it from https://nodejs.org if needed.

### Manual start (any OS)

```bash
npm install
npm run dev
```

Open the printed local URL (default `http://localhost:5173`).

### Production build

```bash
npm run build
npm run preview
```

## Project structure

```
src/
├── assets/
│   ├── icons/
│   └── images/
├── components/
│   ├── common/      Button, Input, Modal, StatusBadge, Loader
│   ├── layout/      Sidebar, Navbar, DashboardLayout
│   └── contracts/   ContractTable, ContractForm, ContractCard,
│                    ContractFilters, RiskIndicator
├── pages/           Dashboard, CreateContract, ReviewContract,
│                    ManageContracts, ContractDetails, Settings
├── data/            mockContracts.js
├── hooks/           useContracts.js (context + localStorage)
├── utils/           helpers.js
├── App.jsx
├── main.jsx
└── index.css
```

## Routes

| Route | Page |
| --- | --- |
| `/` | Dashboard |
| `/create` | Create contract |
| `/create/:id` | Edit contract |
| `/review` | AI contract review |
| `/review?contractId=:id` | Review an existing contract |
| `/contracts` | Manage contracts |
| `/contracts/:id` | Contract details |
| `/settings` | Settings |

## Design tokens

| Token | Value |
| --- | --- |
| Page background | `#020D18` |
| Card surface | `#03111F` |
| Raised surface | `#07111B` |
| Gold accent | `#D69A2B` |
| Gold highlight | `#F0C168` |
| Border tone | `#725021` |
| Primary text | `#F4F5F6` |
| Secondary text | `#E2E5E8` / `#9FB0BF` |

## Notes

- Uploaded documents are limited to **2 MB** so the demo remains within typical `localStorage` quotas. If storage is full, contract metadata is still preserved and downloads fall back to a mock text export.
- Delete and reset actions are irreversible for local demo data.
- AI review content is fictional sample content and must not be treated as legal advice.
