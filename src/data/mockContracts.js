export const CONTRACT_TYPES = [
  "NDA",
  "Employment",
  "Service Agreement",
  "Partnership",
  "Other",
];

export const CONTRACT_STATUSES = [
  "Draft",
  "Under Review",
  "Approved",
  "Rejected",
  "Expired",
];

export const RISK_LEVELS = ["Low", "Medium", "High"];

export const CURRENCIES = [
  "USD",
  "EUR",
  "GBP",
  "INR",
  "AED",
  "AUD",
  "CAD",
  "SGD",
  "JPY",
  "CNY",
];

const reviewTemplates = {
  NDA: {
    riskLevel: "Medium",
    score: 38,
    summary:
      "The confidentiality framework is broadly sound, but the obligations lean heavily toward one party and several enforcement details are left open. Clarify the confidentiality period, return-of-materials window and governing jurisdiction before signature.",
    issues: [
      {
        title: "One-sided confidentiality obligations",
        severity: "High",
        detail:
          "Only the receiving party carries confidentiality duties. A mutual NDA should apply equivalent obligations to both sides.",
      },
      {
        title: "No return or destruction window",
        severity: "Medium",
        detail:
          "The agreement does not specify when confidential materials must be returned or destroyed after termination.",
      },
      {
        title: "Carve-outs are too broad",
        severity: "Medium",
        detail:
          "The publicly available information carve-out could let the receiving party disclose material that only later becomes public.",
      },
      {
        title: "Governing law left blank",
        severity: "Low",
        detail:
          "No jurisdiction or venue is selected, which creates uncertainty if a dispute arises.",
      },
    ],
    missingClauses: [
      {
        clause: "Governing law & jurisdiction",
        why: "Needed to determine which courts and laws apply to a dispute.",
      },
      {
        clause: "Term of confidentiality",
        why: "The NDA has no stated survival period for confidentiality duties.",
      },
      {
        clause: "Remedies for breach",
        why: "Injunctive relief and indemnity are not addressed.",
      },
    ],
    importantTerms: [
      { label: "Confidentiality period", value: "Not specified" },
      { label: "Governing law", value: "Not specified" },
      { label: "Permitted disclosures", value: "Legal / regulatory only" },
      { label: "Breach remedy", value: "Not addressed" },
    ],
    improvements: [
      "Convert to a mutual NDA with mirrored obligations.",
      "Add a 3-year confidentiality survival period with a clear return-of-materials clause.",
      "Insert a governing law and exclusive venue section.",
      "Define permitted disclosures and require prior written notice where legally allowed.",
    ],
  },
  Employment: {
    riskLevel: "Medium",
    score: 46,
    summary:
      "The employment terms cover the core engagement details, but restrictive covenants and intellectual property ownership need tightening. The non-compete is broader than typical enforceability standards and the IP assignment omits pre-existing work.",
    issues: [
      {
        title: "Overly broad non-compete",
        severity: "High",
        detail:
          "A 24-month, worldwide restriction is unlikely to be enforceable and may discourage candidates.",
      },
      {
        title: "IP assignment excludes pre-existing work",
        severity: "Medium",
        detail:
          "The clause does not address background IP or inventions created outside working hours.",
      },
      {
        title: "Notice period differs by party",
        severity: "Medium",
        detail:
          "The employer must give 90 days notice while the employee must give 30 days.",
      },
      {
        title: "Bonus terms referenced but undefined",
        severity: "Low",
        detail:
          "The agreement refers to a discretionary bonus policy that is not attached.",
      },
    ],
    missingClauses: [
      {
        clause: "Equity / bonus schedule",
        why: "Compensation references a plan that is not included in the document.",
      },
      {
        clause: "Dispute resolution",
        why: "No arbitration or escalation process is defined.",
      },
      {
        clause: "Data protection obligations",
        why: "Employee handling of personal data is not addressed.",
      },
    ],
    importantTerms: [
      { label: "Compensation", value: "Annual salary per Schedule A" },
      { label: "Notice period", value: "30 days (employee) / 90 days (employer)" },
      { label: "IP assignment", value: "Work product only" },
      { label: "Non-compete", value: "24 months, worldwide" },
    ],
    improvements: [
      "Narrow the non-compete to 12 months and a defined geography.",
      "Add a schedule covering salary, bonus and equity.",
      "Include a mutual notice period of 60 days.",
      "Add a background IP schedule and a standard data protection clause.",
    ],
  },
  "Service Agreement": {
    riskLevel: "High",
    score: 74,
    summary:
      "Several commercial terms create material exposure for the client, including auto-renewal, uncapped liability and extended payment windows. The agreement should not be signed until liability, termination and service levels are renegotiated.",
    issues: [
      {
        title: "Auto-renewal without notice",
        severity: "High",
        detail:
          "The term renews automatically for 12 months unless cancelled 90 days in advance.",
      },
      {
        title: "Uncapped vendor liability",
        severity: "High",
        detail:
          "There is no limitation of liability, leaving exposure open-ended for both parties.",
      },
      {
        title: "Payment terms of net 90",
        severity: "Medium",
        detail:
          "Extended payment windows create cash-flow pressure and are above market standard.",
      },
      {
        title: "Unilateral fee increases",
        severity: "Medium",
        detail:
          "The supplier may raise fees by up to 15% annually without approval.",
      },
    ],
    missingClauses: [
      {
        clause: "Service level agreement (SLA)",
        why: "No uptime commitments, credits or remedies are defined.",
      },
      {
        clause: "Data protection addendum",
        why: "Personal data processing and breach notification are not covered.",
      },
      {
        clause: "Force majeure",
        why: "No relief or notice process exists for extraordinary events.",
      },
    ],
    importantTerms: [
      { label: "Payment terms", value: "Net 90 from invoice" },
      { label: "Term & renewal", value: "12 months, auto-renew" },
      { label: "Liability", value: "Uncapped" },
      { label: "Termination", value: "For convenience, 90 days notice" },
    ],
    improvements: [
      "Cap liability at fees paid in the preceding 12 months.",
      "Replace auto-renewal with a manual renewal or 30-day notice window.",
      "Negotiate payment terms to net 30 and add late-payment interest.",
      "Attach an SLA and data protection addendum before signature.",
    ],
  },
  Partnership: {
    riskLevel: "High",
    score: 68,
    summary:
      "The partnership structure is commercially promising but under-documented. Revenue sharing, exclusivity and exit mechanics are ambiguous, which is a significant risk for a multi-year arrangement.",
    issues: [
      {
        title: "Revenue split is undefined",
        severity: "High",
        detail:
          "The agreement refers to a 'fair split' without a formula, calculation base or payment cadence.",
      },
      {
        title: "No exit or termination mechanics",
        severity: "High",
        detail:
          "Neither party can exit cleanly; there is no buy-out, wind-down or transition process.",
      },
      {
        title: "Exclusivity is too broad",
        severity: "Medium",
        detail:
          "Category exclusivity applies globally for the full term with no performance thresholds.",
      },
      {
        title: "Decision-making is unclear",
        severity: "Medium",
        detail:
          "No governance body or tie-breaking mechanism is defined for major decisions.",
      },
    ],
    missingClauses: [
      {
        clause: "Dispute resolution",
        why: "Escalation and arbitration steps are not specified.",
      },
      {
        clause: "Intellectual property ownership",
        why: "Jointly developed materials have no ownership or licensing rules.",
      },
      {
        clause: "Confidentiality",
        why: "Commercial information shared during the partnership is unprotected.",
      },
    ],
    importantTerms: [
      { label: "Revenue split", value: "Not defined" },
      { label: "Exclusivity", value: "Global, full term" },
      { label: "Term", value: "3 years, manual renewal" },
      { label: "Governance", value: "Not defined" },
    ],
    improvements: [
      "Define the revenue split with a worked calculation example.",
      "Add a 6-month performance review and exclusivity sunset.",
      "Include exit, buy-out and wind-down provisions.",
      "Establish a joint steering committee with a tie-break process.",
    ],
  },
  Other: {
    riskLevel: "Medium",
    score: 42,
    summary:
      "The document covers the basic commercial relationship but leaves several standard protections unspecified. A focused revision of term, liability and dispute clauses would materially reduce risk.",
    issues: [
      {
        title: "Liability is not allocated",
        severity: "Medium",
        detail:
          "No cap, exclusion or indemnity framework is defined for either party.",
      },
      {
        title: "Termination process is vague",
        severity: "Medium",
        detail:
          "Notice requirements and outstanding obligations on termination are unclear.",
      },
      {
        title: "No change-control process",
        severity: "Low",
        detail:
          "Scope changes can be requested without a written approval process.",
      },
    ],
    missingClauses: [
      {
        clause: "Governing law",
        why: "No jurisdiction is selected for dispute resolution.",
      },
      {
        clause: "Confidentiality",
        why: "Sensitive commercial information is not protected.",
      },
      {
        clause: "Force majeure",
        why: "No relief mechanism exists for events outside either party's control.",
      },
    ],
    importantTerms: [
      { label: "Payment terms", value: "Not specified" },
      { label: "Term", value: "Not specified" },
      { label: "Liability", value: "Not allocated" },
      { label: "Termination", value: "Not specified" },
    ],
    improvements: [
      "Add a mutual liability cap and indemnity section.",
      "Define payment terms, invoicing and late-payment consequences.",
      "Include confidentiality and governing law clauses.",
      "Add a written change-control process for scope adjustments.",
    ],
  },
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function createMockReview(type, overrides = {}) {
  const template = reviewTemplates[type] || reviewTemplates.Other;
  return {
    ...clone(template),
    ...overrides,
    reviewedAt: overrides.reviewedAt || new Date().toISOString(),
  };
}

const contracts = [
  {
    id: "c-1001",
    title: "Master Service Agreement — Northwind",
    type: "Service Agreement",
    firstParty: "Acme Systems Pvt. Ltd.",
    secondParty: "Northwind Traders LLC",
    effectiveDate: "2026-01-15",
    expiryDate: "2027-01-14",
    status: "Approved",
    createdAt: "2026-11-18T09:40:00.000Z",
    updatedAt: "2026-11-19T11:20:00.000Z",
    description:
      "Master agreement covering implementation, support and maintenance services delivered to Northwind Traders across the US and EU regions.",
    keyTerms:
      "Services billed monthly in arrears. Support response within 4 business hours. Liability capped at 12 months of fees. Renewal by mutual written agreement.",
    fileName: "msa-northwind-2026.pdf",
    fileSize: 248000,
    review: createMockReview("Service Agreement", {
      riskLevel: "Low",
      score: 22,
      reviewedAt: "2026-11-19T10:24:00.000Z",
      summary:
        "The agreement is well balanced after the second revision. Liability, payment and termination terms are within policy. Only minor clarifications around notice periods remain.",
      issues: [
        {
          title: "Notice period inconsistency",
          severity: "Low",
          detail:
            "The renewal section states 30 days while the termination section states 45 days.",
        },
        {
          title: "Invoice dispute window is short",
          severity: "Low",
          detail:
            "Invoices must be disputed within 5 days, which may be tight for finance review.",
        },
      ],
      missingClauses: [
        {
          clause: "Annual benchmarking",
          why: "Optional price benchmarking is not included for multi-year renewals.",
        },
      ],
      improvements: [
        "Align the renewal and termination notice periods to 45 days.",
        "Extend the invoice dispute window to 15 days.",
      ],
    }),
  },
  {
    id: "c-1002",
    title: "Mutual NDA — Vertex Labs",
    type: "NDA",
    firstParty: "Acme Systems Pvt. Ltd.",
    secondParty: "Vertex Labs Inc.",
    effectiveDate: "2026-10-01",
    expiryDate: "2028-09-30",
    status: "Under Review",
    createdAt: "2026-11-24T13:05:00.000Z",
    updatedAt: "2026-11-24T13:05:00.000Z",
    description:
      "Mutual non-disclosure agreement supporting a potential data platform integration between Acme Systems and Vertex Labs.",
    keyTerms:
      "Confidential information defined broadly. Obligations survive for 3 years after termination. No reverse engineering. Delaware governing law.",
    fileName: "mutual-nda-vertex.pdf",
    fileSize: 184000,
    review: createMockReview("NDA", {
      riskLevel: "Medium",
      score: 38,
      reviewedAt: "2026-11-25T08:15:00.000Z",
    }),
  },
  {
    id: "c-1003",
    title: "Senior Frontend Engineer — Employment Agreement",
    type: "Employment",
    firstParty: "Acme Systems Pvt. Ltd.",
    secondParty: "Rahul Mehta",
    effectiveDate: "2026-12-01",
    expiryDate: "2027-11-30",
    status: "Draft",
    createdAt: "2026-11-27T07:25:00.000Z",
    updatedAt: "2026-11-27T07:25:00.000Z",
    description:
      "Full-time employment agreement for a senior frontend engineer joining the product engineering team in Bengaluru.",
    keyTerms:
      "Annual salary per Schedule A. 60-day notice during probation. Hybrid working, 3 days in office. Standard IP assignment and confidentiality.",
    fileName: "employment-rahul-mehta.docx",
    fileSize: 96000,
    review: null,
  },
  {
    id: "c-1004",
    title: "Strategic Partnership — Helios Group",
    type: "Partnership",
    firstParty: "Acme Systems Pvt. Ltd.",
    secondParty: "Helios Group Holdings",
    effectiveDate: "2026-09-01",
    expiryDate: "2029-08-31",
    status: "Under Review",
    createdAt: "2026-11-21T10:50:00.000Z",
    updatedAt: "2026-11-26T15:10:00.000Z",
    description:
      "Three-year strategic partnership to co-sell compliance tooling into the Middle East and North Africa region.",
    keyTerms:
      "Revenue share to be agreed per deal. Global category exclusivity. Joint go-to-market plan reviewed annually. 3-year initial term.",
    fileName: "partnership-helios.pdf",
    fileSize: 312000,
    review: createMockReview("Partnership", {
      riskLevel: "High",
      score: 68,
      reviewedAt: "2026-11-26T14:40:00.000Z",
    }),
  },
  {
    id: "c-1005",
    title: "Vendor NDA — Brightline Studio",
    type: "NDA",
    firstParty: "Acme Systems Pvt. Ltd.",
    secondParty: "Brightline Studio LLP",
    effectiveDate: "2026-03-10",
    expiryDate: "2028-03-09",
    status: "Approved",
    createdAt: "2026-10-12T08:30:00.000Z",
    updatedAt: "2026-10-14T09:00:00.000Z",
    description:
      "Non-disclosure agreement covering brand assets and unreleased product designs shared with the design vendor.",
    keyTerms:
      "Two-year confidentiality period. Written approval required before disclosure. Return of materials on request. Governing law: England and Wales.",
    fileName: "nda-brightline.pdf",
    fileSize: 152000,
    review: createMockReview("NDA", {
      riskLevel: "Low",
      score: 18,
      reviewedAt: "2026-10-13T12:10:00.000Z",
      summary:
        "The NDA is concise and enforceable. Confidentiality, return of materials and governing law are all clearly defined, with only minor drafting notes.",
      issues: [
        {
          title: "Residual knowledge clause is broad",
          severity: "Low",
          detail:
            "Retained general knowledge is permitted without a documented internal policy.",
        },
      ],
      missingClauses: [
        {
          clause: "Breach notification",
          why: "There is no requirement to notify the discloser of an actual or suspected breach.",
        },
      ],
      improvements: [
        "Add a 5-business-day breach notification requirement.",
        "Reference the internal residual knowledge policy in an annex.",
      ],
    }),
  },
  {
    id: "c-1006",
    title: "Cloud Hosting Agreement — Cirrus Cloud",
    type: "Service Agreement",
    firstParty: "Acme Systems Pvt. Ltd.",
    secondParty: "Cirrus Cloud Inc.",
    effectiveDate: "2026-05-01",
    expiryDate: "2027-04-30",
    status: "Rejected",
    createdAt: "2026-10-05T06:45:00.000Z",
    updatedAt: "2026-10-20T16:05:00.000Z",
    description:
      "Hosting and managed infrastructure agreement for production workloads across two regions.",
    keyTerms:
      "Annual commitment with auto-renewal. Net 90 invoicing. Uncapped liability. Supplier may adjust fees annually.",
    fileName: "cloud-hosting-cirrus.pdf",
    fileSize: 420000,
    review: createMockReview("Service Agreement", {
      riskLevel: "High",
      score: 81,
      reviewedAt: "2026-10-20T15:30:00.000Z",
      summary:
        "The agreement was rejected by legal due to uncapped liability, auto-renewal and the absence of a data protection addendum. A revised draft is required before reconsideration.",
    }),
  },
  {
    id: "c-1007",
    title: "Marketing Retainer — Lumen Media",
    type: "Service Agreement",
    firstParty: "Acme Systems Pvt. Ltd.",
    secondParty: "Lumen Media Agency",
    effectiveDate: "2025-12-01",
    expiryDate: "2026-06-30",
    status: "Expired",
    createdAt: "2026-08-19T11:15:00.000Z",
    updatedAt: "2026-08-19T11:15:00.000Z",
    description:
      "Six-month marketing retainer covering campaign strategy, content production and paid media management.",
    keyTerms:
      "Monthly retainer of $12,000. Deliverables per quarterly plan. 30-day termination for convenience. Expenses pre-approved.",
    fileName: "marketing-retainer-lumen.pdf",
    fileSize: 205000,
    review: createMockReview("Service Agreement", {
      riskLevel: "Medium",
      score: 44,
      reviewedAt: "2026-08-20T09:05:00.000Z",
      summary:
        "A standard retainer with acceptable commercial terms. The main gap is the lack of defined deliverables and performance metrics, which made renewal discussions difficult.",
      issues: [
        {
          title: "Deliverables are not measurable",
          severity: "Medium",
          detail:
            "The retainer references quarterly plans but sets no acceptance criteria or KPIs.",
        },
        {
          title: "Expenses lack a cap",
          severity: "Low",
          detail:
            "Pre-approval is required, but there is no overall monthly expense ceiling.",
        },
      ],
      missingClauses: [
        {
          clause: "Performance metrics",
          why: "No KPIs or reporting cadence are defined for the retainer.",
        },
        {
          clause: "Asset ownership on exit",
          why: "Ownership of campaign assets after termination is unclear.",
        },
      ],
      improvements: [
        "Attach a deliverable schedule with acceptance criteria.",
        "Add a monthly expense cap and reporting template.",
        "Clarify that all campaign assets transfer to the client on exit.",
      ],
    }),
  },
  {
    id: "c-1008",
    title: "Reseller Partnership — Orbit Retail",
    type: "Partnership",
    firstParty: "Acme Systems Pvt. Ltd.",
    secondParty: "Orbit Retail Distribution",
    effectiveDate: "2027-01-01",
    expiryDate: "2028-12-31",
    status: "Draft",
    createdAt: "2026-11-28T12:00:00.000Z",
    updatedAt: "2026-11-28T12:00:00.000Z",
    description:
      "Draft reseller partnership for distributing Acme compliance products through Orbit's retail network in Southeast Asia.",
    keyTerms:
      "Tiered reseller discount. Annual minimum purchase commitment. 2-year term. Territory: Singapore, Malaysia, Thailand.",
    fileName: "reseller-orbit-draft.docx",
    fileSize: 88000,
    review: null,
  },
];

export const mockContracts = contracts;

export const defaultSettings = {
  fullName: "Aarav Sharma",
  email: "aarav@acmesystems.com",
  company: "Acme Systems Pvt. Ltd.",
  role: "Legal Operations Lead",
  notifications: {
    reviewComplete: true,
    expiryReminder: true,
    weeklyDigest: false,
    productUpdates: false,
  },
};
