import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Archive,
  BarChart3,
  BookOpenCheck,
  Car,
  CheckCircle2,
  ChevronLeft,
  CloudUpload,
  Database,
  Download,
  Edit3,
  FileCheck2,
  FileCode2,
  FileJson,
  FileSearch,
  FileSpreadsheet,
  FileText,
  Flame,
  Gauge,
  HeartPulse,
  LayoutDashboard,
  LayoutTemplate,
  Loader2,
  LockKeyhole,
  Menu,
  Moon,
  Plus,
  RefreshCw,
  Save,
  Search,
  Send,
  Shield,
  Sparkles,
  Sun,
  Table2,
  Trash2,
  UploadCloud,
  Users,
  Workflow,
  X,
} from "lucide-react";

const STORAGE_KEYS = {
  documents: "insureocr.documents.v2",
  templates: "insureocr.templates.v2",
  registrations: "insureocr.registrationJobs.v2",
  theme: "insureocr.theme.v2",
};

const FORM_TYPES = [
  {
    id: "health",
    name: "Health",
    label: "Health Claim",
    icon: HeartPulse,
    accent: "#15803d",
    owner: "Health Claims",
    description: "Medical reimbursement, hospitalization, and clinical claim forms.",
  },
  {
    id: "life",
    name: "Life",
    label: "Life Claim",
    icon: Shield,
    accent: "#4f46e5",
    owner: "Life Claims",
    description: "Life policy claim forms, beneficiary records, and payout requests.",
  },
  {
    id: "motor",
    name: "Motor",
    label: "Motor Claim",
    icon: Car,
    accent: "#b45309",
    owner: "Motor Claims",
    description: "Vehicle accident, repair estimate, and motor policy claim forms.",
  },
  {
    id: "fire",
    name: "Fire",
    label: "Fire Claim",
    icon: Flame,
    accent: "#b91c1c",
    owner: "Fire Claims",
    description: "Fire, property damage, stock loss, and incident report forms.",
  },
];

const FIELD_LIBRARY = [
  { key: "policyNumber", label: "Policy Number", group: "Policy", type: "identifier", required: true },
  { key: "claimNumber", label: "Claim Number", group: "Policy", type: "identifier", required: true },
  { key: "formType", label: "Form Type", group: "Policy", type: "formType", required: true },
  { key: "claimantName", label: "Claimant Name", group: "Claimant", type: "name", required: true },
  { key: "insuredName", label: "Insured Name", group: "Claimant", type: "name", required: false },
  { key: "nrc", label: "National ID / NRC", group: "Claimant", type: "identifier", required: false },
  { key: "phone", label: "Phone", group: "Claimant", type: "phone", required: false },
  { key: "email", label: "Email", group: "Claimant", type: "email", required: false },
  { key: "address", label: "Address", group: "Claimant", type: "textarea", required: false },
  { key: "lossDate", label: "Loss Date", group: "Incident", type: "date", required: true },
  { key: "reportedDate", label: "Reported Date", group: "Incident", type: "date", required: false },
  { key: "claimCategory", label: "Claim Category", group: "Incident", type: "text", required: true },
  { key: "description", label: "Description", group: "Incident", type: "textarea", required: false },
  { key: "amountClaimed", label: "Amount Claimed", group: "Payment", type: "amount", required: true },
  { key: "currency", label: "Currency", group: "Payment", type: "currency", required: true },
  { key: "paymentMethod", label: "Payment Method", group: "Payment", type: "text", required: false },
  { key: "bankReference", label: "Bank Reference", group: "Payment", type: "identifier", required: false },
  { key: "assignedTeam", label: "Assigned Team", group: "Internal", type: "text", required: false },
  { key: "priority", label: "Priority", group: "Internal", type: "priority", required: false },
  { key: "reviewNotes", label: "Review Notes", group: "Internal", type: "textarea", required: false },
];

const FIELD_GROUPS = [
  { id: "Policy", icon: FileText },
  { id: "Claimant", icon: Users },
  { id: "Incident", icon: AlertCircle },
  { id: "Payment", icon: FileSpreadsheet },
  { id: "Internal", icon: LockKeyhole },
];

const DEFAULT_FIELD_KEYS = [
  "policyNumber",
  "claimNumber",
  "formType",
  "claimantName",
  "insuredName",
  "phone",
  "email",
  "address",
  "lossDate",
  "reportedDate",
  "claimCategory",
  "description",
  "amountClaimed",
  "currency",
  "paymentMethod",
  "bankReference",
  "assignedTeam",
  "priority",
];

const defaultTemplates = [
  createTemplateSeed("TPL-HEALTH-001", "Health Claim Template", "health", "1.2", "Active", 0.94, [
    "policyNumber",
    "claimNumber",
    "formType",
    "claimantName",
    "insuredName",
    "phone",
    "email",
    "lossDate",
    "reportedDate",
    "claimCategory",
    "description",
    "amountClaimed",
    "currency",
    "paymentMethod",
    "assignedTeam",
  ]),
  createTemplateSeed("TPL-LIFE-001", "Life Claim Template", "life", "1.0", "Active", 0.9, [
    "policyNumber",
    "claimNumber",
    "formType",
    "claimantName",
    "insuredName",
    "nrc",
    "phone",
    "address",
    "lossDate",
    "reportedDate",
    "claimCategory",
    "amountClaimed",
    "currency",
    "bankReference",
    "assignedTeam",
  ]),
  createTemplateSeed("TPL-MOTOR-001", "Motor Claim Template", "motor", "1.1", "Active", 0.88, [
    "policyNumber",
    "claimNumber",
    "formType",
    "claimantName",
    "phone",
    "address",
    "lossDate",
    "reportedDate",
    "claimCategory",
    "description",
    "amountClaimed",
    "currency",
    "assignedTeam",
    "priority",
  ]),
  createTemplateSeed("TPL-FIRE-001", "Fire Claim Template", "fire", "0.9", "Draft", 0.78, [
    "policyNumber",
    "claimNumber",
    "formType",
    "claimantName",
    "phone",
    "address",
    "lossDate",
    "reportedDate",
    "claimCategory",
    "description",
    "amountClaimed",
    "currency",
    "assignedTeam",
    "priority",
  ]),
];

const defaultRegistrationJobs = [
  {
    id: "REG-2026-0718",
    fileName: "fire-claim-blank-template.pdf",
    formTypeId: "fire",
    status: "Needs Approval",
    stage: 7,
    uploadedAt: "2026-07-18 14:20",
    qualityScore: 0.86,
    layoutScore: 0.78,
    detectedRegions: 38,
    fields: defaultTemplates[3].fields,
    detectedFields: defaultTemplates[3].fields,
    templateId: "TPL-FIRE-001",
  },
];

const defaultDocuments = [
  createDocumentSeed("DOC-2026-0001", "health-claim-completed-001.pdf", "TPL-HEALTH-001", "health", "Needs Review", "Not Synced", 0.82, {
    policyNumber: "HLT-2026-01482",
    claimNumber: "CLM-2026-00125",
    formType: "Health Claim",
    claimantName: "Aung Min",
    insuredName: "Aung Min",
    phone: "09450012345",
    email: "claims@example.com",
    address: "No. 45, Central Road, Yangon",
    lossDate: "2026-07-15",
    reportedDate: "2026-07-16",
    claimCategory: "Medical reimbursement",
    description: "Hospital bill and prescription documents attached.",
    amountClaimed: "1250000",
    currency: "MMK",
    paymentMethod: "Bank Transfer",
    bankReference: "KBZ-00918",
    assignedTeam: "Health Claims",
    priority: "High",
    reviewNotes: "Check low-confidence claimant name before syncing.",
  }),
  createDocumentSeed("DOC-2026-0002", "motor-claim-completed-002.jpg", "TPL-MOTOR-001", "motor", "Ready to Sync", "Pending", 0.91, {
    policyNumber: "MTR-2025-77201",
    claimNumber: "CLM-2026-00256",
    formType: "Motor Claim",
    claimantName: "Hla Win",
    insuredName: "Hla Win",
    phone: "09254112233",
    email: "hla.win@example.com",
    address: "Bahan Township, Yangon",
    lossDate: "2026-07-14",
    reportedDate: "2026-07-15",
    claimCategory: "Vehicle accident",
    description: "Front bumper and side panel damage from collision.",
    amountClaimed: "3800000",
    currency: "MMK",
    paymentMethod: "Bank Transfer",
    bankReference: "AYA-12943",
    assignedTeam: "Motor Claims",
    priority: "Normal",
    reviewNotes: "Ready for supervisor approval.",
  }),
  createDocumentSeed("DOC-2026-0003", "life-claim-completed-003.png", "TPL-LIFE-001", "life", "Processing", "Not Synced", 0.64, {
    policyNumber: "LFE-2026-33194",
    claimNumber: "CLM-2026-00389",
    formType: "Life Claim",
    claimantName: "Mya Thida",
    insuredName: "Mya Thida",
    nrc: "12/LMN(N)123456",
    phone: "09761288440",
    email: "mya.thida@example.com",
    address: "Chanayethazan Township, Mandalay",
    lossDate: "2026-07-10",
    reportedDate: "2026-07-17",
    claimCategory: "Life payout",
    description: "Claim filed by beneficiary with supporting documents.",
    amountClaimed: "5500000",
    currency: "MMK",
    paymentMethod: "Mobile Wallet",
    bankReference: "WAL-45210",
    assignedTeam: "Life Claims",
    priority: "High",
    reviewNotes: "OCR still processing one supporting page.",
  }),
];

function createTemplateSeed(id, name, formTypeId, version, status, confidenceScore, fields) {
  const formType = getFormType(formTypeId);
  return {
    id,
    name,
    formTypeId,
    formTypeLabel: formType.label,
    version,
    status,
    confidenceScore,
    owner: formType.owner,
    updatedAt: "2026-07-20",
    fields,
    sourceFile: `${formTypeId}-blank-template.pdf`,
  };
}

function createDocumentSeed(id, fileName, templateId, formTypeId, status, syncStatus, confidence, extracted) {
  return {
    id,
    fileName,
    templateId,
    formTypeId,
    uploadTime: "2026-07-20 09:12",
    source: "Completed Form Upload",
    status,
    syncStatus,
    confidence,
    pages: fileName.endsWith(".pdf") ? 2 : 1,
    processingTime: status === "Processing" ? "Running" : "2.4s",
    pipelineStage: status === "Processing" ? 4 : 7,
    extracted,
    confidenceByField: {
      claimantName: Math.min(confidence, 0.76),
      address: Math.min(confidence, 0.72),
      description: Math.min(confidence, 0.68),
      amountClaimed: Math.max(confidence, 0.86),
    },
    auditTrail: [
      { at: "2026-07-20 09:12", action: "Uploaded completed form" },
      { at: "2026-07-20 09:13", action: "OCR extraction completed" },
    ],
  };
}

function getFormType(id) {
  return FORM_TYPES.find((item) => item.id === id) ?? FORM_TYPES[0];
}

function getRegistrationFields(job) {
  if (Array.isArray(job?.fields)) return job.fields;
  if (Array.isArray(job?.detectedFields)) return job.detectedFields;
  return DEFAULT_FIELD_KEYS;
}

function toPercent(value) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? Math.round(numeric * 100) : 0;
}

function fieldByKey(key) {
  return FIELD_LIBRARY.find((field) => field.key === key);
}

function loadStored(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveStored(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // The UI still works if browser storage is unavailable.
  }
}

function createId(prefix) {
  return `${prefix}-${Date.now().toString().slice(-6)}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

function nowText() {
  return new Date().toLocaleString("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).replace(",", "");
}

function normalizeAmount(value) {
  return String(value ?? "").replace(/[^\d.]/g, "");
}

function formatAmount(value, currency = "") {
  const amount = Number(normalizeAmount(value));
  if (!Number.isFinite(amount) || !normalizeAmount(value)) return value || "-";
  return `${amount.toLocaleString("en-US")}${currency ? ` ${currency}` : ""}`;
}

function confidenceTone(value) {
  const numeric = Number(value);
  if (numeric >= 0.9) return "good";
  if (numeric >= 0.75) return "warn";
  return "bad";
}

function statusSlug(value) {
  return String(value).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function validateDocument(document, template) {
  const issues = {};
  const keys = template?.fields?.length ? template.fields : DEFAULT_FIELD_KEYS;

  keys.forEach((key) => {
    const field = fieldByKey(key);
    if (!field) return;

    const value = String(document.extracted?.[key] ?? "").trim();
    const score = document.confidenceByField?.[key] ?? document.confidence;
    const fieldIssues = [];

    if (field.required && !value) fieldIssues.push("Required field is missing");
    if (value && field.type === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)) fieldIssues.push("Invalid email format");
    if (value && field.type === "phone" && !/^\+?\d{6,15}$/.test(value.replace(/\s/g, ""))) fieldIssues.push("Invalid phone number");
    if (value && field.type === "date" && Number.isNaN(Date.parse(value))) fieldIssues.push("Invalid date");
    if (value && field.type === "amount" && !normalizeAmount(value)) fieldIssues.push("Amount must be numeric");
    if (score < 0.75) fieldIssues.push("Low OCR confidence");

    if (fieldIssues.length) issues[key] = fieldIssues;
  });

  return issues;
}

function downloadFile(fileName, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function escapeCsv(value) {
  const text = String(value ?? "");
  if (/[",\n\r]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

function exportCsv(documents, templates) {
  const headers = [
    "document_id",
    "file_name",
    "form_type",
    "template",
    "status",
    "sync_status",
    "confidence",
    ...FIELD_LIBRARY.map((field) => field.key),
  ];
  const rows = documents.map((document) => {
    const template = templates.find((item) => item.id === document.templateId);
    return [
      document.id,
      document.fileName,
      getFormType(document.formTypeId).label,
      template?.name ?? "",
      document.status,
      document.syncStatus,
      Math.round(document.confidence * 100),
      ...FIELD_LIBRARY.map((field) => document.extracted?.[field.key] ?? ""),
    ];
  });

  const csv = [headers, ...rows].map((row) => row.map(escapeCsv).join(",")).join("\n");
  downloadFile(`insurance-ocr-records-${new Date().toISOString().slice(0, 10)}.csv`, `\uFEFF${csv}`, "text/csv;charset=utf-8");
}

function exportJson(documents, templates, registrations) {
  const payload = {
    exportedAt: new Date().toISOString(),
    templates,
    templateRegistrationJobs: registrations,
    documents,
  };
  downloadFile(`insurance-ocr-payload-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(payload, null, 2), "application/json;charset=utf-8");
}

function exportExcel(documents, templates) {
  const rows = documents.map((document) => {
    const template = templates.find((item) => item.id === document.templateId);
    return `
      <tr>
        <td>${document.id}</td>
        <td>${document.fileName}</td>
        <td>${getFormType(document.formTypeId).label}</td>
        <td>${template?.name ?? ""}</td>
        <td>${document.status}</td>
        <td>${document.extracted?.policyNumber ?? ""}</td>
        <td>${document.extracted?.claimantName ?? ""}</td>
        <td>${document.extracted?.amountClaimed ?? ""}</td>
        <td>${document.extracted?.currency ?? ""}</td>
      </tr>`;
  }).join("");

  const html = `
    <html>
      <head><meta charset="utf-8" /></head>
      <body>
        <table>
          <thead>
            <tr>
              <th>Document ID</th><th>File</th><th>Form Type</th><th>Template</th><th>Status</th>
              <th>Policy</th><th>Claimant</th><th>Amount</th><th>Currency</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </body>
    </html>`;

  downloadFile(`insurance-ocr-records-${new Date().toISOString().slice(0, 10)}.xls`, html, "application/vnd.ms-excel;charset=utf-8");
}

function buildMockExtracted(formTypeId) {
  const formType = getFormType(formTypeId);
  const random = Math.floor(10000 + Math.random() * 89999);
  return {
    policyNumber: `${formTypeId.toUpperCase()}-2026-${random}`,
    claimNumber: `CLM-2026-${random}`,
    formType: formType.label,
    claimantName: "Pending Review",
    insuredName: "",
    nrc: "",
    phone: "",
    email: "",
    address: "",
    lossDate: new Date().toISOString().slice(0, 10),
    reportedDate: new Date().toISOString().slice(0, 10),
    claimCategory: formType.name,
    description: "",
    amountClaimed: "",
    currency: "MMK",
    paymentMethod: "",
    bankReference: "",
    assignedTeam: formType.owner,
    priority: "Normal",
    reviewNotes: "OCR result is waiting for human review.",
  };
}

function App() {
  const [documents, setDocuments] = useState(() => loadStored(STORAGE_KEYS.documents, defaultDocuments));
  const [templates, setTemplates] = useState(() => loadStored(STORAGE_KEYS.templates, defaultTemplates));
  const [registrations, setRegistrations] = useState(() => loadStored(STORAGE_KEYS.registrations, defaultRegistrationJobs));
  const [activePage, setActivePage] = useState("command");
  const [selectedDocumentId, setSelectedDocumentId] = useState(() => defaultDocuments[0]?.id ?? "");
  const [selectedRegistrationId, setSelectedRegistrationId] = useState(() => defaultRegistrationJobs[0]?.id ?? "");
  const [activeFieldGroup, setActiveFieldGroup] = useState("Policy");
  const [recordSearch, setRecordSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(() => loadStored(STORAGE_KEYS.theme, "light") === "dark");

  useEffect(() => saveStored(STORAGE_KEYS.documents, documents), [documents]);
  useEffect(() => saveStored(STORAGE_KEYS.templates, templates), [templates]);
  useEffect(() => saveStored(STORAGE_KEYS.registrations, registrations), [registrations]);
  useEffect(() => {
    saveStored(STORAGE_KEYS.theme, darkMode ? "dark" : "light");
    document.documentElement.setAttribute("data-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  const selectedDocument = documents.find((item) => item.id === selectedDocumentId) ?? documents[0] ?? null;
  const selectedRegistration = registrations.find((item) => item.id === selectedRegistrationId) ?? registrations[0] ?? null;

  const stats = useMemo(() => {
    const activeTemplates = templates.filter((template) => template.status === "Active").length;
    const pendingTemplates = registrations.filter((job) => job.status !== "Registered").length;
    const needsReview = documents.filter((document) => document.status === "Needs Review").length;
    const ready = documents.filter((document) => document.status === "Ready to Sync").length;
    const synced = documents.filter((document) => document.syncStatus === "Synced").length;
    const processing = documents.filter((document) => document.status === "Processing").length;
    const averageConfidence = documents.length
      ? documents.reduce((sum, document) => sum + document.confidence, 0) / documents.length
      : 0;
    return { activeTemplates, pendingTemplates, needsReview, ready, synced, processing, averageConfidence };
  }, [documents, templates, registrations]);

  const filteredDocuments = useMemo(() => {
    const query = recordSearch.trim().toLowerCase();
    if (!query) return documents;

    return documents.filter((document) => {
      const template = templates.find((item) => item.id === document.templateId);
      const values = [
        document.id,
        document.fileName,
        document.status,
        document.syncStatus,
        template?.name,
        getFormType(document.formTypeId).label,
        ...Object.values(document.extracted ?? {}),
      ];
      return values.join(" ").toLowerCase().includes(query);
    });
  }, [documents, recordSearch, templates]);

  const navItems = [
    { id: "command", label: "Command Center", icon: LayoutDashboard },
    { id: "formTypes", label: "Form Types", icon: BookOpenCheck },
    { id: "register", label: "Template Registration", icon: LayoutTemplate, count: stats.pendingTemplates },
    { id: "process", label: "Completed Forms", icon: Workflow, count: stats.needsReview },
    { id: "records", label: "Records", icon: Database },
    { id: "export", label: "Export Hub", icon: Download },
  ];

  function resetDemoData() {
    setDocuments(defaultDocuments);
    setTemplates(defaultTemplates);
    setRegistrations(defaultRegistrationJobs);
    setSelectedDocumentId(defaultDocuments[0]?.id ?? "");
    setSelectedRegistrationId(defaultRegistrationJobs[0]?.id ?? "");
  }

  function updateDocumentField(key, value) {
    if (!selectedDocument) return;
    setDocuments((current) =>
      current.map((document) =>
        document.id === selectedDocument.id
          ? {
              ...document,
              status: document.syncStatus === "Synced" ? document.status : "Needs Review",
              extracted: { ...document.extracted, [key]: value },
              auditTrail: [
                ...(document.auditTrail ?? []),
                { at: nowText(), action: `Updated ${fieldByKey(key)?.label ?? key}` },
              ],
            }
          : document,
      ),
    );
  }

  function setDocumentStatus(status) {
    if (!selectedDocument) return;
    setDocuments((current) =>
      current.map((document) =>
        document.id === selectedDocument.id
          ? {
              ...document,
              status,
              confidence: status === "Ready to Sync" ? Math.max(document.confidence, 0.9) : document.confidence,
              auditTrail: [...(document.auditTrail ?? []), { at: nowText(), action: `Status changed to ${status}` }],
            }
          : document,
      ),
    );
  }

  function syncSelectedDocument() {
    if (!selectedDocument) return;
    setDocuments((current) =>
      current.map((document) =>
        document.id === selectedDocument.id
          ? {
              ...document,
              status: "Synced",
              syncStatus: "Synced",
              confidence: Math.max(document.confidence, 0.95),
              auditTrail: [...(document.auditTrail ?? []), { at: nowText(), action: "Synced to claims system" }],
            }
          : document,
      ),
    );
  }

  function deleteDocument(id) {
    setDocuments((current) => {
      const next = current.filter((document) => document.id !== id);
      if (selectedDocumentId === id) setSelectedDocumentId(next[0]?.id ?? "");
      return next;
    });
  }

  function approveRegistration(jobId) {
    const job = registrations.find((item) => item.id === jobId);
    if (!job) return;

    setRegistrations((current) =>
      current.map((item) =>
        item.id === jobId ? { ...item, status: "Registered", stage: 9, approvedAt: nowText() } : item,
      ),
    );

    setTemplates((current) =>
      current.map((template) =>
        template.id === job.templateId
          ? {
              ...template,
              status: "Active",
              confidenceScore: Math.max(template.confidenceScore, job.layoutScore),
              updatedAt: new Date().toISOString().slice(0, 10),
              fields: job.fields,
            }
          : template,
      ),
    );
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? "open" : "closed"}`}>
        <div className="sidebar-header">
          <div className="brand">
            <span className="brand-mark">IO</span>
            {sidebarOpen && (
              <div>
                <strong>InsureOCR</strong>
                <span>Template-driven OCR</span>
              </div>
            )}
          </div>
          <button className="icon-button" type="button" onClick={() => setSidebarOpen((value) => !value)} aria-label="Toggle sidebar">
            {sidebarOpen ? <ChevronLeft size={18} /> : <Menu size={18} />}
          </button>
        </div>

        <nav className="side-nav" aria-label="Primary navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={activePage === item.id ? "active" : ""}
                type="button"
                title={item.label}
                onClick={() => setActivePage(item.id)}
              >
                <Icon size={18} />
                {sidebarOpen && <span>{item.label}</span>}
                {sidebarOpen && item.count > 0 && <em>{item.count}</em>}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          {sidebarOpen && (
            <div className="operator-card">
              <span>Operations Manager</span>
              <strong>Claims Review Desk</strong>
              <small>Template registry and OCR review</small>
            </div>
          )}
          <button className="theme-button" type="button" onClick={() => setDarkMode((value) => !value)}>
            {darkMode ? <Sun size={17} /> : <Moon size={17} />}
            {sidebarOpen && <span>{darkMode ? "Light mode" : "Dark mode"}</span>}
          </button>
        </div>
      </aside>

      <main className={`workspace ${sidebarOpen ? "expanded" : "collapsed"}`}>
        {activePage === "command" && (
          <CommandCenter
            stats={stats}
            templates={templates}
            registrations={registrations}
            documents={documents}
            onReset={resetDemoData}
            setActivePage={setActivePage}
          />
        )}
        {activePage === "formTypes" && (
          <FormTypesPage templates={templates} documents={documents} setActivePage={setActivePage} />
        )}
        {activePage === "register" && (
          <TemplateRegistrationPage
            templates={templates}
            setTemplates={setTemplates}
            registrations={registrations}
            setRegistrations={setRegistrations}
            selectedRegistration={selectedRegistration}
            selectedRegistrationId={selectedRegistrationId}
            setSelectedRegistrationId={setSelectedRegistrationId}
            approveRegistration={approveRegistration}
          />
        )}
        {activePage === "process" && (
          <CompletedFormsPage
            documents={documents}
            setDocuments={setDocuments}
            templates={templates}
            selectedDocument={selectedDocument}
            selectedDocumentId={selectedDocumentId}
            setSelectedDocumentId={setSelectedDocumentId}
            activeFieldGroup={activeFieldGroup}
            setActiveFieldGroup={setActiveFieldGroup}
            updateDocumentField={updateDocumentField}
            setDocumentStatus={setDocumentStatus}
            syncSelectedDocument={syncSelectedDocument}
            deleteDocument={deleteDocument}
          />
        )}
        {activePage === "records" && (
          <RecordsPage
            documents={filteredDocuments}
            templates={templates}
            recordSearch={recordSearch}
            setRecordSearch={setRecordSearch}
            selectedDocumentId={selectedDocumentId}
            setSelectedDocumentId={setSelectedDocumentId}
            setActivePage={setActivePage}
          />
        )}
        {activePage === "export" && (
          <ExportHub documents={documents} templates={templates} registrations={registrations} />
        )}
      </main>
    </div>
  );
}

function CommandCenter({ stats, templates, registrations, documents, onReset, setActivePage }) {
  const latestDocuments = documents.slice(0, 4);
  const pendingRegistration = registrations.find((job) => job.status !== "Registered");

  return (
    <div className="page">
      <PageHeader
        eyebrow="Command center"
        title="Insurance OCR operations console"
        description="Template registration and completed-form processing are separated so approved templates can be reused across future uploads."
      >
        <button className="button secondary" type="button" onClick={onReset}>
          <RefreshCw size={16} /> Reset demo
        </button>
      </PageHeader>

      <section className="command-grid">
        <div className="command-hero">
          <div>
            <span className="section-label">Current scope</span>
            <h2>Health, Life, Motor, and Fire claim forms</h2>
            <p>Register form layouts first, approve the generated template, then upload completed forms for OCR extraction and human review.</p>
          </div>
          <div className="hero-actions">
            <button className="button primary" type="button" onClick={() => setActivePage("register")}>
              <CloudUpload size={16} /> Register new form
            </button>
            <button className="button secondary" type="button" onClick={() => setActivePage("process")}>
              <UploadCloud size={16} /> Upload completed forms
            </button>
          </div>
        </div>

        <div className="ops-status-card">
          <span className="section-label">System readiness</span>
          <strong>{stats.activeTemplates}/4 form types active</strong>
          <div className="readiness-bar">
            <span style={{ width: `${Math.min((stats.activeTemplates / 4) * 100, 100)}%` }} />
          </div>
          <small>{pendingRegistration ? `${pendingRegistration.fileName} is waiting for approval` : "All pending templates are registered"}</small>
        </div>
      </section>

      <section className="metrics-grid">
        <MetricCard icon={<LayoutTemplate />} label="Active Templates" value={stats.activeTemplates} />
        <MetricCard icon={<AlertTriangle />} label="Template Approvals" value={stats.pendingTemplates} tone="warn" />
        <MetricCard icon={<Users />} label="Human Review" value={stats.needsReview} tone="warn" />
        <MetricCard icon={<Gauge />} label="Avg Confidence" value={`${Math.round(stats.averageConfidence * 100)}%`} tone="good" />
      </section>

      <div className="dashboard-grid">
        <section className="panel">
          <PanelTitle eyebrow="Template registry" title="Registered templates" />
          <div className="template-health">
            {templates.map((template) => (
              <div className="template-health-item" key={template.id}>
                <span className="type-chip" style={{ "--accent": getFormType(template.formTypeId).accent }}>
                  {getFormType(template.formTypeId).name}
                </span>
                <div>
                  <strong>{template.name}</strong>
                  <small>{template.id} | v{template.version}</small>
                </div>
                <StatusBadge status={template.status} />
              </div>
            ))}
          </div>
        </section>

        <section className="panel">
          <PanelTitle eyebrow="Processing queue" title="Latest completed forms" />
          <div className="activity-list">
            {latestDocuments.map((document) => (
              <div className="activity-item" key={document.id}>
                <span className="activity-icon">
                  {document.status === "Processing" ? <Loader2 size={16} /> : <FileCheck2 size={16} />}
                </span>
                <div>
                  <strong>{document.fileName}</strong>
                  <small>{document.id} | {getFormType(document.formTypeId).label}</small>
                </div>
                <StatusBadge status={document.status} />
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function FormTypesPage({ templates, documents, setActivePage }) {
  return (
    <div className="page">
      <PageHeader
        eyebrow="Form type registry"
        title="Supported claim form types"
        description="The current MVP supports four form types. Each form type can hold reusable templates for completed-form processing."
      >
        <button className="button primary" type="button" onClick={() => setActivePage("register")}>
          <Plus size={16} /> Register template
        </button>
      </PageHeader>

      <div className="form-type-grid">
        {FORM_TYPES.map((type) => {
          const Icon = type.icon;
          const formTemplates = templates.filter((template) => template.formTypeId === type.id);
          const formDocuments = documents.filter((document) => document.formTypeId === type.id);
          const activeTemplate = formTemplates.find((template) => template.status === "Active");

          return (
            <section className="form-type-card" style={{ "--accent": type.accent }} key={type.id}>
              <div className="form-type-head">
                <span><Icon size={24} /></span>
                <div>
                  <strong>{type.label}</strong>
                  <small>{type.owner}</small>
                </div>
              </div>
              <p>{type.description}</p>
              <div className="form-type-stats">
                <span><strong>{formTemplates.length}</strong> templates</span>
                <span><strong>{formDocuments.length}</strong> uploads</span>
                <span><strong>{activeTemplate ? "Ready" : "Draft"}</strong> status</span>
              </div>
              <button className="button secondary" type="button" onClick={() => setActivePage("register")}>
                <LayoutTemplate size={16} /> Manage template
              </button>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function TemplateRegistrationPage({
  templates,
  setTemplates,
  registrations,
  setRegistrations,
  selectedRegistration,
  selectedRegistrationId,
  setSelectedRegistrationId,
  approveRegistration,
}) {
  const [formTypeId, setFormTypeId] = useState("health");
  const [uploadError, setUploadError] = useState("");
  const selectedTemplate = selectedRegistration
    ? templates.find((template) => template.id === selectedRegistration.templateId)
    : null;

  function uploadTemplateFiles(event) {
    const files = Array.from(event.target.files ?? []);
    setUploadError("");

    const accepted = files.filter((file) => isSupportedUpload(file));
    if (files.length && accepted.length !== files.length) {
      setUploadError("Some files were skipped. Accepted formats: PDF, PNG, JPG, TIFF up to 15 MB.");
    }

    if (!accepted.length) {
      event.target.value = "";
      return;
    }

    const createdJobs = accepted.map((file) => {
      const type = getFormType(formTypeId);
      const templateId = createId(`TPL-${formTypeId.toUpperCase()}`);
      const template = {
        id: templateId,
        name: `${type.label} Template Draft`,
        formTypeId,
        formTypeLabel: type.label,
        version: "0.1",
        status: "Draft",
        owner: type.owner,
        updatedAt: new Date().toISOString().slice(0, 10),
        confidenceScore: 0.74,
        fields: DEFAULT_FIELD_KEYS,
        sourceFile: file.name,
      };

      setTemplates((current) => [template, ...current]);

      return {
        id: createId("REG"),
        fileName: file.name,
        formTypeId,
        status: "Needs Approval",
        stage: 7,
        uploadedAt: nowText(),
        qualityScore: 0.86,
        layoutScore: 0.74,
        detectedRegions: 34,
        fields: DEFAULT_FIELD_KEYS,
        detectedFields: DEFAULT_FIELD_KEYS,
        templateId,
      };
    });

    setRegistrations((current) => [...createdJobs, ...current]);
    setSelectedRegistrationId(createdJobs[0].id);

    window.setTimeout(() => {
      setRegistrations((current) =>
        current.map((job) =>
          createdJobs.some((created) => created.id === job.id)
            ? { ...job, stage: 8, layoutScore: 0.82, qualityScore: 0.9 }
            : job,
        ),
      );
    }, 700);

    event.target.value = "";
  }

  function updateRegistrationFields(nextFields) {
    if (!selectedRegistration) return;
    setRegistrations((current) =>
      current.map((job) =>
        job.id === selectedRegistration.id ? { ...job, fields: nextFields, detectedFields: nextFields } : job,
      ),
    );
    setTemplates((current) =>
      current.map((template) =>
        template.id === selectedRegistration.templateId ? { ...template, fields: nextFields } : template,
      ),
    );
  }

  return (
    <div className="page">
      <PageHeader
        eyebrow="Template registration"
        title="Upload new blank forms and approve reusable templates"
        description="Upload a blank claim form, review the generated field map, and approve it as a reusable template."
      />

      <div className="register-layout">
        <aside className="register-left">
          <section className="panel">
            <PanelTitle eyebrow="New form intake" title="Upload blank form" />
            <div className="upload-box template-upload">
              <FormTypeSelector value={formTypeId} onChange={setFormTypeId} />
              <label>
                <CloudUpload size={30} />
                <strong>Upload blank claim form</strong>
                <span>Used only for template registration</span>
                <input type="file" multiple accept="image/*,.pdf,.tif,.tiff" onChange={uploadTemplateFiles} />
              </label>
              {uploadError && <p className="form-error">{uploadError}</p>}
            </div>
          </section>

          <section className="panel">
            <PanelTitle eyebrow="Registration jobs" title="Template drafts" />
            <div className="job-list">
              {registrations.map((job) => (
                <button
                  type="button"
                  className={`job-item ${job.id === selectedRegistrationId ? "active" : ""}`}
                  key={job.id}
                  onClick={() => setSelectedRegistrationId(job.id)}
                >
                  <span className="type-chip" style={{ "--accent": getFormType(job.formTypeId).accent }}>
                    {getFormType(job.formTypeId).name}
                  </span>
                  <div>
                    <strong>{job.fileName}</strong>
                    <small>{job.id} | {getRegistrationFields(job).length} fields detected</small>
                  </div>
                  <StatusBadge status={job.status} />
                </button>
              ))}
            </div>
          </section>
        </aside>

        <section className="panel registration-review">
          {!selectedRegistration ? (
            <EmptyState icon={<LayoutTemplate />} title="No registration selected" text="Upload a blank form to generate a template draft." />
          ) : (
            <>
              <div className="panel-heading">
                <div>
                  <span className="section-label">Automatic template draft</span>
                  <h2>{selectedRegistration.fileName}</h2>
                  <p>{getFormType(selectedRegistration.formTypeId).label} | {selectedRegistration.id}</p>
                </div>
                <div className="review-meta">
                  <StatusBadge status={selectedRegistration.status} />
                  <ConfidenceBadge value={selectedRegistration.layoutScore} />
                </div>
              </div>

              <div className="registration-body">
                <div className="draft-grid">
                  <div className="draft-preview">
                    <DocumentShell
                      title={getFormType(selectedRegistration.formTypeId).label}
                      subtitle="Blank form template"
                      tags={[
                        `${selectedRegistration.detectedRegions ?? 0} regions`,
                        `${toPercent(selectedRegistration.qualityScore)}% quality`,
                        `${toPercent(selectedRegistration.layoutScore)}% layout`,
                      ]}
                    />
                  </div>

                  <div className="draft-fields">
                    <div className="section-row">
                      <div>
                        <span className="section-label">Detected field map</span>
                        <h3>Review generated key names</h3>
                      </div>
                      <button
                        className="button secondary"
                        type="button"
                        onClick={() => updateRegistrationFields(DEFAULT_FIELD_KEYS)}
                      >
                        <RefreshCw size={15} /> Restore default
                      </button>
                    </div>
                    <FieldSelector selected={getRegistrationFields(selectedRegistration)} onChange={updateRegistrationFields} />
                  </div>
                </div>

                <div className="registration-actions">
                  <TemplateSummary template={selectedTemplate} />
                  <button
                    className="button primary"
                    type="button"
                    disabled={selectedRegistration.status === "Registered"}
                    onClick={() => approveRegistration(selectedRegistration.id)}
                  >
                    <CheckCircle2 size={16} /> Approve and register template
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

function CompletedFormsPage({
  documents,
  setDocuments,
  templates,
  selectedDocument,
  selectedDocumentId,
  setSelectedDocumentId,
  activeFieldGroup,
  setActiveFieldGroup,
  updateDocumentField,
  setDocumentStatus,
  syncSelectedDocument,
  deleteDocument,
}) {
  const activeTemplates = templates.filter((template) => template.status === "Active");
  const [templateId, setTemplateId] = useState(activeTemplates[0]?.id ?? "");
  const [uploadError, setUploadError] = useState("");
  const selectedTemplate = selectedDocument ? templates.find((template) => template.id === selectedDocument.templateId) : null;
  const issues = selectedDocument ? validateDocument(selectedDocument, selectedTemplate) : {};
  const issueCount = Object.keys(issues).length;

  function uploadCompletedForms(event) {
    const files = Array.from(event.target.files ?? []);
    setUploadError("");
    const accepted = files.filter((file) => isSupportedUpload(file));

    if (files.length && accepted.length !== files.length) {
      setUploadError("Some files were skipped. Accepted formats: PDF, PNG, JPG, TIFF up to 15 MB.");
    }
    if (!accepted.length) {
      event.target.value = "";
      return;
    }

    const template = templates.find((item) => item.id === templateId) ?? activeTemplates[0];
    if (!template) {
      setUploadError("No active template is available. Register and approve a template first.");
      event.target.value = "";
      return;
    }

    const created = accepted.map((file) => {
      const id = createId("DOC");
      return {
        id,
        fileName: file.name,
        templateId: template.id,
        formTypeId: template.formTypeId,
        uploadTime: nowText(),
        source: "Completed Form Upload",
        status: "Processing",
        syncStatus: "Not Synced",
        confidence: 0.56,
        pages: file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf") ? 2 : 1,
        processingTime: "Running",
        pipelineStage: 4,
        extracted: buildMockExtracted(template.formTypeId),
        confidenceByField: {
          claimantName: 0.58,
          description: 0.55,
          amountClaimed: 0.66,
        },
        auditTrail: [{ at: nowText(), action: "Uploaded completed form" }],
      };
    });

    setDocuments((current) => [...created, ...current]);
    setSelectedDocumentId(created[0].id);

    window.setTimeout(() => {
      setDocuments((current) =>
        current.map((document) =>
          created.some((item) => item.id === document.id)
            ? {
                ...document,
                status: "Needs Review",
                confidence: 0.73,
                processingTime: "2.1s",
                pipelineStage: 7,
                auditTrail: [...(document.auditTrail ?? []), { at: nowText(), action: "Extraction completed with review flags" }],
              }
            : document,
        ),
      );
    }, 900);

    event.target.value = "";
  }

  return (
    <div className="page">
      <PageHeader
        eyebrow="Completed form processing"
        title="Upload filled forms and review extracted data"
        description="Completed forms reuse approved templates, then move through quality checks, template matching, extraction, validation, and human review."
      />

      <div className="processing-layout">
        <aside className="processing-sidebar">
          <section className="panel">
            <PanelTitle eyebrow="Completed form intake" title="Upload filled data forms" />
            <div className="upload-box">
              <select value={templateId} onChange={(event) => setTemplateId(event.target.value)}>
                {activeTemplates.map((template) => (
                  <option value={template.id} key={template.id}>
                    {template.name}
                  </option>
                ))}
              </select>
              <label>
                <UploadCloud size={30} />
                <strong>Upload completed forms</strong>
                <span>Forms already filled by customers or staff</span>
                <input type="file" multiple accept="image/*,.pdf,.tif,.tiff" onChange={uploadCompletedForms} />
              </label>
              {uploadError && <p className="form-error">{uploadError}</p>}
            </div>
          </section>

          <section className="panel queue-panel">
            <PanelTitle eyebrow="Work queue" title="Processing and review" />
            <div className="queue-list">
              {documents.map((document) => (
                <button
                  type="button"
                  className={`queue-item ${document.id === selectedDocumentId ? "active" : ""}`}
                  key={document.id}
                  onClick={() => setSelectedDocumentId(document.id)}
                >
                  <span className="type-chip" style={{ "--accent": getFormType(document.formTypeId).accent }}>
                    {getFormType(document.formTypeId).name}
                  </span>
                  <div>
                    <strong>{document.fileName}</strong>
                    <small>{document.id}</small>
                  </div>
                  <StatusBadge status={document.status} />
                </button>
              ))}
            </div>
          </section>
        </aside>

        <section className="panel review-panel">
          {!selectedDocument ? (
            <EmptyState icon={<FileSearch />} title="No document selected" text="Upload a completed form or select a queued document." />
          ) : (
            <>
              <div className="panel-heading">
                <div>
                  <span className="section-label">Review workspace</span>
                  <h2>{selectedDocument.fileName}</h2>
                  <p>{selectedTemplate?.name ?? "Unknown template"} | {selectedDocument.id}</p>
                </div>
                <div className="review-meta">
                  <StatusBadge status={selectedDocument.status} />
                  <ConfidenceBadge value={selectedDocument.confidence} />
                </div>
              </div>

              <div className="review-body">
                <div className="document-review-left">
                  <DocumentShell
                    title={selectedDocument.extracted.formType}
                    subtitle={`${selectedDocument.pages} page${selectedDocument.pages === 1 ? "" : "s"} | ${selectedDocument.processingTime}`}
                    tags={[
                      selectedDocument.status,
                      `${issueCount} validation groups`,
                      `${Math.round(selectedDocument.confidence * 100)}% confidence`,
                    ]}
                  />
                  <AuditTrail items={selectedDocument.auditTrail ?? []} />
                </div>

                <div className="extraction-card">
                  <div className="tabs">
                    {FIELD_GROUPS.map((group) => {
                      const Icon = group.icon;
                      return (
                        <button
                          type="button"
                          className={activeFieldGroup === group.id ? "active" : ""}
                          key={group.id}
                          onClick={() => setActiveFieldGroup(group.id)}
                        >
                          <Icon size={15} /> {group.id}
                        </button>
                      );
                    })}
                  </div>

                  <div className="field-grid">
                    {FIELD_LIBRARY.filter((field) => field.group === activeFieldGroup).map((field) => {
                      const value = selectedDocument.extracted?.[field.key] ?? "";
                      const score = selectedDocument.confidenceByField?.[field.key] ?? selectedDocument.confidence;
                      const fieldIssues = issues[field.key] ?? [];
                      return (
                        <div className={`field-control ${fieldIssues.length ? "has-error" : ""}`} key={field.key}>
                          <label>
                            <span>{field.label}{field.required && <em>*</em>}</span>
                            <ConfidenceBadge value={score} />
                          </label>
                          <FieldInput field={field} value={value} onChange={(next) => updateDocumentField(field.key, next)} />
                          {fieldIssues.map((issue) => (
                            <small className="field-warning" key={issue}>
                              <AlertCircle size={12} /> {issue}
                            </small>
                          ))}
                        </div>
                      );
                    })}
                  </div>

                  <div className="review-actions">
                    <button className="button secondary" type="button" onClick={() => setDocumentStatus("Needs Review")}>
                      <Save size={16} /> Save correction
                    </button>
                    <button className="button secondary" type="button" onClick={() => setDocumentStatus("Ready to Sync")}>
                      <CheckCircle2 size={16} /> Mark ready
                    </button>
                    <button className="button primary" type="button" onClick={syncSelectedDocument}>
                      <Send size={16} /> Sync to system
                    </button>
                    <button className="button ghost danger-text" type="button" onClick={() => deleteDocument(selectedDocument.id)}>
                      <Trash2 size={16} /> Delete
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

function RecordsPage({ documents, templates, recordSearch, setRecordSearch, selectedDocumentId, setSelectedDocumentId, setActivePage }) {
  return (
    <div className="page">
      <PageHeader
        eyebrow="Records"
        title="Extracted claim data"
        description="Search processed records and open any item in the review workspace."
      />

      <section className="panel records-panel">
        <div className="toolbar">
          <label className="search-control">
            <Search size={16} />
            <input value={recordSearch} onChange={(event) => setRecordSearch(event.target.value)} placeholder="Search document, policy, claimant, form type" />
            {recordSearch && (
              <button type="button" aria-label="Clear search" onClick={() => setRecordSearch("")}>
                <X size={15} />
              </button>
            )}
          </label>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Document</th>
                <th>Form Type</th>
                <th>Template</th>
                <th>Policy</th>
                <th>Claimant</th>
                <th>Amount</th>
                <th>Confidence</th>
                <th>Status</th>
                <th>Sync</th>
              </tr>
            </thead>
            <tbody>
              {documents.map((document) => {
                const template = templates.find((item) => item.id === document.templateId);
                return (
                  <tr
                    key={document.id}
                    className={document.id === selectedDocumentId ? "selected" : ""}
                    onClick={() => {
                      setSelectedDocumentId(document.id);
                      setActivePage("process");
                    }}
                  >
                    <td>
                      <strong>{document.id}</strong>
                      <small>{document.fileName}</small>
                    </td>
                    <td>
                      <span className="type-chip" style={{ "--accent": getFormType(document.formTypeId).accent }}>
                        {getFormType(document.formTypeId).name}
                      </span>
                    </td>
                    <td>{template?.name ?? "Unknown"}</td>
                    <td>{document.extracted?.policyNumber || "-"}</td>
                    <td>{document.extracted?.claimantName || "-"}</td>
                    <td>{formatAmount(document.extracted?.amountClaimed, document.extracted?.currency)}</td>
                    <td><ConfidenceBadge value={document.confidence} /></td>
                    <td><StatusBadge status={document.status} /></td>
                    <td>{document.syncStatus}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function ExportHub({ documents, templates, registrations }) {
  const ready = documents.filter((document) => document.status === "Ready to Sync" || document.status === "Synced");

  return (
    <div className="page">
      <PageHeader
        eyebrow="Output hub"
        title="Export and integration handoff"
        description="Export reviewed records for operations teams, downstream systems, and integration handoff."
      />

      <div className="export-grid">
        <ExportCard
          icon={<FileJson />}
          title="JSON"
          text="Structured OCR output with templates, registrations, confidence, and field values."
          meta={`${documents.length} records`}
          actionLabel="Download JSON"
          onClick={() => exportJson(documents, templates, registrations)}
        />
        <ExportCard
          icon={<FileSpreadsheet />}
          title="CSV"
          text="Flat table for spreadsheet review, reconciliation, and manual import tasks."
          meta={`${documents.length} rows`}
          actionLabel="Download CSV"
          onClick={() => exportCsv(documents, templates)}
        />
        <ExportCard
          icon={<Table2 />}
          title="Excel"
          text="Excel-compatible export for operations teams that work outside the claims system."
          meta="XLS compatible"
          actionLabel="Download Excel"
          onClick={() => exportExcel(documents, templates)}
        />
        <ExportCard
          icon={<Database />}
          title="Database"
          text="Ready-record package shaped for later backend persistence into PostgreSQL."
          meta={`${ready.length} ready records`}
          actionLabel="Download handoff"
          onClick={() => exportJson(ready, templates, registrations)}
        />
        <ExportCard
          icon={<FileCode2 />}
          title="API"
          text="API-style JSON payload for FastAPI integration and downstream claims services."
          meta="Frontend payload"
          actionLabel="Download API payload"
          onClick={() => exportJson(ready, templates, registrations)}
        />
        <ExportCard
          icon={<Archive />}
          title="Correction data"
          text="Human corrections and review events prepared for future model improvement."
          meta="Audit included"
          actionLabel="Download corrections"
          onClick={() => exportJson(documents.map((document) => ({ id: document.id, auditTrail: document.auditTrail, extracted: document.extracted })), [], [])}
        />
      </div>
    </div>
  );
}

function FieldSelector({ selected, onChange }) {
  const selectedSet = new Set(selected);

  function toggle(key) {
    const next = new Set(selectedSet);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    onChange(Array.from(next));
  }

  return (
    <div className="field-selector">
      {FIELD_LIBRARY.map((field) => (
        <label key={field.key}>
          <input type="checkbox" checked={selectedSet.has(field.key)} onChange={() => toggle(field.key)} />
          <span>{field.label}</span>
          <small>{field.type}</small>
          {field.required && <em>Required</em>}
        </label>
      ))}
    </div>
  );
}

function FieldInput({ field, value, onChange }) {
  if (field.type === "textarea") {
    return <textarea value={value} onChange={(event) => onChange(event.target.value)} />;
  }

  if (field.type === "formType") {
    return (
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {FORM_TYPES.map((type) => (
          <option key={type.id}>{type.label}</option>
        ))}
      </select>
    );
  }

  if (field.type === "currency") {
    return (
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option>MMK</option>
        <option>USD</option>
        <option>EUR</option>
      </select>
    );
  }

  if (field.type === "priority") {
    return (
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option>High</option>
        <option>Normal</option>
        <option>Low</option>
      </select>
    );
  }

  return (
    <input
      type={field.type === "date" ? "date" : field.type === "email" ? "email" : "text"}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

function FormTypeSelector({ value, onChange }) {
  return (
    <div className="form-type-selector" role="radiogroup" aria-label="Form type">
      {FORM_TYPES.map((type) => {
        const Icon = type.icon;
        return (
          <button
            key={type.id}
            type="button"
            className={value === type.id ? "active" : ""}
            style={{ "--accent": type.accent }}
            onClick={() => onChange(type.id)}
          >
            <Icon size={16} />
            <span>{type.name}</span>
          </button>
        );
      })}
    </div>
  );
}

function DocumentShell({ title, subtitle, tags }) {
  return (
    <div className="document-shell">
      <div className="document-shell-header">
        <FileText size={24} />
        <div>
          <strong>{title}</strong>
          <span>{subtitle}</span>
        </div>
      </div>
      <div className="mock-lines">
        <span className="wide" />
        <span />
        <span className="short" />
        <span className="wide" />
      </div>
      <div className="mock-fields">
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>
      <div className="document-tags">
        {tags.map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
      </div>
    </div>
  );
}

function TemplateSummary({ template }) {
  if (!template) return null;
  const fieldCount = Array.isArray(template.fields) ? template.fields.length : DEFAULT_FIELD_KEYS.length;
  return (
    <div className="template-summary">
      <span className="section-label">Registry target</span>
      <strong>{template.name}</strong>
      <small>{template.id} | {getFormType(template.formTypeId).label} | {fieldCount} fields</small>
    </div>
  );
}

function AuditTrail({ items }) {
  return (
    <section className="audit-card">
      <span className="section-label">Correction history</span>
      <div>
        {items.slice(-4).map((item) => (
          <p key={`${item.at}-${item.action}`}>
            <strong>{item.at}</strong>
            <span>{item.action}</span>
          </p>
        ))}
      </div>
    </section>
  );
}

function ExportCard({ icon, title, text, meta, actionLabel, onClick }) {
  return (
    <section className="export-card">
      <span>{icon}</span>
      <strong>{title}</strong>
      <p>{text}</p>
      <small>{meta}</small>
      <button className="button primary" type="button" onClick={onClick}>
        <Download size={16} /> {actionLabel}
      </button>
    </section>
  );
}

function PageHeader({ eyebrow, title, description, children }) {
  return (
    <header className="page-header">
      <div>
        <span className="section-label">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children && <div className="page-actions">{children}</div>}
    </header>
  );
}

function PanelTitle({ eyebrow, title }) {
  return (
    <div className="panel-heading">
      <div>
        <span className="section-label">{eyebrow}</span>
        <h2>{title}</h2>
      </div>
    </div>
  );
}

function MetricCard({ icon, label, value, tone = "default" }) {
  return (
    <div className={`metric-card ${tone}`}>
      <span>{icon}</span>
      <div>
        <strong>{value}</strong>
        <small>{label}</small>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  return <span className={`status-badge ${statusSlug(status)}`}>{status}</span>;
}

function ConfidenceBadge({ value }) {
  return <span className={`confidence-badge ${confidenceTone(value)}`}>{toPercent(value)}%</span>;
}

function EmptyState({ icon, title, text }) {
  return (
    <div className="empty-state">
      <span>{icon}</span>
      <strong>{title}</strong>
      <p>{text}</p>
    </div>
  );
}

function isSupportedUpload(file) {
  const validType = file.type.startsWith("image/") || file.type === "application/pdf" || /\.(pdf|png|jpg|jpeg|tif|tiff)$/i.test(file.name);
  const validSize = file.size <= 15 * 1024 * 1024;
  return validType && validSize;
}

export default App;
