# ContractAI — Workflow & Code Guide

Ye document explain karta hai ki app start se lekar contract create, review, manage aur delete tak kaise kaam karta hai. App **frontend-only** hai — koi backend, database ya real AI service nahi hai. Sab data browser ke `localStorage` me rehta hai.

---

## 1. App start hone ka flow

```
index.html
   │
   ▼
src/main.jsx
   │  BrowserRouter + React.StrictMode
   ▼
src/App.jsx
   │  <ContractsProvider>  ← global contract state
   │  <Routes>
   ▼
DashboardLayout
   ├── Sidebar        (navigation)
   ├── Navbar         (page title, search, notifications, profile)
   └── <Outlet />     (current page)
          │
          ├── Dashboard
          ├── CreateContract
          ├── ReviewContract
          ├── ManageContracts
          ├── ContractDetails
          └── Settings
```

**Step by step:**

1. `index.html` load hota hai aur `/src/main.jsx` call karta hai.
2. `main.jsx` React root banata hai aur poori app ko `BrowserRouter` me wrap karta hai.
3. `App.jsx` me `ContractsProvider` hai — yeh sab pages ko same contract data deta hai.
4. Andar `DashboardLayout` hai jo har page par Sidebar + Navbar dikhata hai.
5. URL ke hisaab se React Router sahi page render karta hai.

---

## 2. Data ka flow (sabse important part)

```
data/mockContracts.js
        │  (initial 8 sample contracts + review templates)
        ▼
hooks/useContracts.js  ──► React Context ──► Pages / Components
        │
        │  har change par
        ▼
localStorage  ("contractai.contracts.v1")
```

### Pehli baar app khulne par

1. `useContracts` localStorage check karta hai.
2. Agar data mil gaya → wahi use hota hai.
3. Agar nahi mila → `mockContracts` se 8 demo contracts load hote hain.
4. Har add / edit / delete / review-save ke baad updated list dobara localStorage me save hoti hai.
5. Browser refresh karne par bhi data bacha rehta hai.

### Agar localStorage full ho jaye

Uploaded file ka `fileData` aur contract logo `logoData` hata kar contract metadata save kar diya jata hai, taaki app kaam karta rahe. Download us case me mock text export banata hai.

### Contract object ka shape

```js
{
  id: "c-1004",
  title: "Strategic Partnership — Helios Group",
  type: "Partnership",
  firstParty: "Acme Systems Pvt. Ltd.",
  secondParty: "Helios Group Holdings",
  effectiveDate: "2026-09-01",
  expiryDate: "2029-08-31",   // contracts supported through 2030-12-31
  status: "Under Review",
  description: "...",
  keyTerms: "...",
  value: 250000,             // optional contract value (number) or null
  currency: "USD",           // USD / EUR / GBP / INR / AED / ... 
  logoData: null,            // optional contract logo image (data URL, <=1 MB)
  logoName: null,
  renewals: [],              // renewal history: [{ renewedAt, previousExpiry, newExpiry, note }]
  createdAt: "2026-11-21T10:50:00.000Z",
  updatedAt: "2026-11-26T15:10:00.000Z",
  fileName: "partnership-helios.pdf",
  fileSize: 312000,
  fileData: null,          // chhote files data URL ke roop me store hote hain
  review: {                // mock AI review ya null
    riskLevel: "High",
    score: 68,
    summary: "...",
    issues: [],
    missingClauses: [],
    importantTerms: [],
    improvements: [],
    reviewedAt: "..."
  }
}
```

---

## 3. Dashboard ka workflow

```
contracts (Context)
   │
   ├── total       = contracts.length
   ├── drafts      = status === "Draft"
   ├── pending     = status === "Under Review"
   ├── approved    = status === "Approved"
   ├── recent      = createdAt desc → top 5
   └── statusBars  = har status ka count + percentage
```

- 4 stat cards live counts dikhate hain.
- Recent Contracts table latest 5 contracts dikhati hai.
- Quick Actions seedha Create, Review aur Manage pages par le jaate hain.
- Status Overview me har status ka mini progress bar hai.

---

## 4. Create Contract ka workflow

```
User form fill karta hai
        │
        ▼
ContractForm (validation)
        │
        ├── required fields missing → red errors + first invalid field focus
        ├── expiry <= effective date → error
        └── file galat type / 2MB se bada → error
        │
        ▼
Submit button
        │
        ├── "Save as Draft"  → status = Draft
        └── "Create Contract" → status = Under Review
        │
        ▼
File ko FileReader se data URL me convert kiya jata hai
        │
        ▼
useContracts.addContract()
        │
        ├── naya id + createdAt + updatedAt
        ├── React state update
        ├── localStorage save
        └── navigate("/contracts/:id")
```

### Edit flow

```
Manage / Details → Edit
        │
        ▼
/create/:id  (wahi ContractForm)
        │
        ├── existing values prefill
        ├── naya file upload optional
        ├── "Remove document" se file hata sakte hain
        └── Save Changes → updateContract() → Details page
```

**Files involved:** `pages/CreateContract.jsx`, `components/contracts/ContractForm.jsx`, `hooks/useContracts.js`, `utils/helpers.js`

---

## 5. AI Contract Review ka workflow

> Yeh real AI nahi hai. Review content `mockContracts.js` ke templates se generate hota hai aur UI par "Mock AI" / "Demo output" likha hota hai.

Do entry points hain:

```
(A) Sidebar → Review Contract → /review
        │  user PDF/DOCX upload karta hai + contract type select karta hai

(B) Contract Details → "Review with AI" → /review?contractId=c-1004
        │  existing contract ka document + type preload ho jata hai
```

### Review process

```
"Review Contract" button click
        │
        ▼
analyzing = true
        │
        ├── progress bar 0 → 100 (approx 2.4 sec)
        ├── Step 1: Parsing document structure
        ├── Step 2: Checking clause coverage
        ├── Step 3: Scoring risk exposure
        └── Step 4: Preparing recommendations
        │
        ▼
Mock review select hota hai:
   linked contract ka saved review
   ya createMockReview(type) se naya template
        │
        ▼
Result UI:
   ├── Overall risk (Low / Medium / High) + score /100
   ├── Key issues + severity badges
   ├── Missing clauses
   ├── Important terms
   └── Suggested improvements
        │
        ├── Download review → .txt file
        ├── Save to contract → attachReview()
        │        └── agar Draft tha to Under Review ho jata hai
        └── Review another → reset
```

**Files involved:** `pages/ReviewContract.jsx`, `components/contracts/RiskIndicator.jsx`, `data/mockContracts.js`, `hooks/useContracts.js`

---

## 6. Manage Contracts ka workflow

```
contracts (Context)
        │
        ▼
search + status + type filters (local state)
        │
        ▼
useMemo → filtered list (title / parties / type match + status + type)
        │
        ▼
ContractTable
   ├── Desktop → table rows
   └── Mobile  → ContractCard list
        │
        ├── View     → /contracts/:id
        ├── Edit     → /create/:id
        ├── Download → fileData ho to original file, warna mock .txt export
        └── Delete   → confirmation modal → deleteContract() → list update
```

Search navbar se bhi aa sakta hai: Navbar search → `/contracts?q=...` → page URL se query padhta hai.

**Files involved:** `pages/ManageContracts.jsx`, `components/contracts/ContractFilters.jsx`, `ContractTable.jsx`, `ContractCard.jsx`

---

## 7. Contract Details ka workflow

```
URL: /contracts/:id
        │
        ▼
getContract(id)
        │
        ├── mil gaya → poora record render
        └── nahi mila → "Contract not found" state
        │
        ▼
Sections:
   ├── Header: title, status, type, parties
   ├── Contract information + key terms
   ├── Parties
   ├── Document preview (UI placeholder)
   ├── AI review summary (saved review ho to)
   └── Right column: dates, expiry countdown, status
        │
        ▼
Actions:
   ├── Edit            → /create/:id
   ├── Review with AI  → /review?contractId=:id
   ├── Download        → file ya mock export
   └── Delete          → modal → delete → /contracts + success notice
```

### Approve / Reject workflow

Contract Details page ke right side **"Contract status"** card se decision liya jata hai:

```
Draft
  └── "Submit for review"  →  Under Review

Under Review
  ├── "Approve"  →  Approved
  └── "Reject"   →  Rejected

Rejected
  └── "Reopen review"  →  Under Review
```

- Approve / Reject par confirmation modal aata hai.
- Decision `updateContract()` se save hota hai, isliye status turant badge, Dashboard counts aur Manage table me update ho jata hai.
- Approved / Rejected / Expired contracts ke liye koi decision button nahi dikhta.
- Status change localStorage me persist hota hai, refresh ke baad bhi same rehta hai.

Expiry logic:

```
daysUntil(expiryDate)
   < 0        → Expired
   = 0        → Expires today
   1–60       → Expiring soon
   > 60       → Active
```

**Files involved:** `pages/ContractDetails.jsx`, `utils/helpers.js`

---

## 8. Settings ka workflow

```
Settings page
   │
   ├── Profile form → validation → localStorage
   │      └── window event "contractai:settings"
   │             └── Navbar turant naya naam/role dikhata hai
   │
   ├── Notification toggles → turant localStorage save
   │
   └── Reset demo data → confirm modal
          ├── resetContracts()  → wapas 8 mock contracts
          ├── settings remove
          └── Navbar default profile par
```

**localStorage keys:**

| Key | Kya store hota hai |
| --- | --- |
| `contractai.contracts.v1` | Saare contracts + uploaded file data + reviews |
| `contractai.settings.v1` | Profile + notification preferences |

---

## 9. Route map

| Route | Page | Kya hota hai |
| --- | --- | --- |
| `/` | Dashboard | Overview + recent contracts |
| `/create` | CreateContract | Naya contract form |
| `/create/:id` | CreateContract | Existing contract edit |
| `/review` | ReviewContract | Naya document upload + mock review |
| `/review?contractId=:id` | ReviewContract | Saved contract ka review |
| `/contracts` | ManageContracts | Search, filter, actions |
| `/contracts/:id` | ContractDetails | Full record |
| `/settings` | Settings | Profile, notifications, reset |

---

## 10. File responsibilities

| File | Kaam |
| --- | --- |
| `src/main.jsx` | React root + BrowserRouter |
| `src/App.jsx` | Provider + routes |
| `src/components/layout/DashboardLayout.jsx` | Sidebar + Navbar + page outlet |
| `src/components/layout/Sidebar.jsx` | Navigation + mobile drawer |
| `src/components/layout/Navbar.jsx` | Page title, search, notifications, profile |
| `src/hooks/useContracts.js` | Global state + localStorage + CRUD |
| `src/data/mockContracts.js` | Sample contracts, statuses, types, review templates |
| `src/components/contracts/ContractForm.jsx` | Form + validation + file upload |
| `src/components/contracts/ContractTable.jsx` | Desktop table + mobile cards |
| `src/components/contracts/ContractFilters.jsx` | Search + status/type filters |
| `src/components/contracts/RiskIndicator.jsx` | Low/Medium/High risk badges |
| `src/pages/ReviewContract.jsx` | Upload + simulated analysis + results |
| `src/pages/ContractDetails.jsx` | Full contract record + actions |
| `src/utils/helpers.js` | Dates, file size, download, validation, export |

---

## 11. Demo limitations (important)

- Koi backend / database nahi hai.
- Koi real AI model call nahi hota — review templates mock data se aate hain.
- Uploaded files server par nahi jaate; browser localStorage me rehte hain.
- Maximum file size 2 MB hai.
- Data sirf usi browser me milega jahan create hua tha.
- Reset demo data karne par sab kuch original sample state par chala jata hai.
- AI review legal advice nahi hai.
