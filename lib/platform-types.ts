export type UserRole = "admin" | "employee" | "client";

export type OfficeSection =
  | "dashboard"
  | "clients"
  | "employees"
  | "returns"
  | "documents"
  | "tasks"
  | "messages"
  | "payments"
  | "settings";

export type ClientPortalSection =
  | "my-information"
  | "tax-documents"
  | "my-tax-return"
  | "messages";

// Section 4 of Approved Outline: 5-Step Tax Return Process
export type ReturnStageNumber = 1 | 2 | 3 | 4 | 5;

export interface ReturnStageMeta {
  step: ReturnStageNumber;
  label: string;
  description: string;
}

// Section 5 of Approved Outline: Tax Return Statuses
export type ReturnStatus =
  | "Not Started"
  | "In Progress"
  | "Waiting for Client"
  | "Under Review"
  | "Completed";

export type StaffPermission =
  | "manage_clients"
  | "prepare_returns"
  | "review_documents"
  | "manage_tasks"
  | "client_messaging"
  | "manage_payments";

export interface StaffMember {
  id: string;
  name: string;
  initials: string;
  roleTitle: string;
  email: string;
  phone: string;
  status: "Active" | "Invited" | "Inactive";
  permissions: StaffPermission[];
  joinedDate: string;
  specialty: string;
}

export interface PriorReturnSummary {
  taxYear: string;
  formType: string;
  outcome: string;
  status: "Filed" | "Imported";
}

export interface ClientRecord {
  id: string;
  reference: string;
  fullName: string;
  initials: string;
  email: string;
  phone: string;
  address: string;
  ssnMasked: string;
  dateOfBirth: string;
  filingStatus:
    | "Single"
    | "Married Filing Jointly"
    | "Married Filing Separately"
    | "Head of Household";
  dependents: number;
  occupation: string;
  assignedStaffId: string;
  createdDate: string;
  notes: string;
  priorReturns: PriorReturnSummary[];
}

export interface TaxReturnRecord {
  id: string;
  clientId: string;
  taxYear: string;
  returnType: string;
  assignedStaffId: string;
  stage: ReturnStageNumber;
  status: ReturnStatus;
  w2Count: number;
  form1099Count: number;
  wagesTotal: number;
  otherIncomeTotal: number;
  deductionsSummary: string;
  estimatedOutcome: string;
  clientActionRequested: string;
  filingOutcome: string;
  paymentStatus: "Pending" | "Complete";
  lastUpdated: string;
}

export type DocumentCategory =
  | "W-2"
  | "1099"
  | "Identification"
  | "Deductions & Receipts"
  | "Return Draft / Approval"
  | "Prior Year Return";

export type DocumentStatus =
  | "Received"
  | "Verified"
  | "Needs Attention"
  | "Requested";

export interface ClientDocument {
  id: string;
  clientId: string;
  name: string;
  category: DocumentCategory;
  taxYear: string;
  uploadedAt: string;
  uploadedBy: "Client" | "Office";
  size: string;
  status: DocumentStatus;
  notes?: string;
}

export type TaskCategory =
  | "Missing Information"
  | "Document Request"
  | "Return Review"
  | "Client Follow-Up";

export interface FollowUpTask {
  id: string;
  clientId: string;
  assignedStaffId: string;
  title: string;
  category: TaskCategory;
  priority: "High" | "Normal" | "Low";
  dueDate: string;
  completed: boolean;
}

export interface ClientMessage {
  id: string;
  clientId: string;
  senderType: "office" | "client";
  senderName: string;
  senderRole: string;
  body: string;
  timestamp: string;
  unreadByOffice?: boolean;
}

export interface InvoicePayment {
  id: string;
  invoiceNumber: string;
  clientId: string;
  taxYear: string;
  serviceDescription: string;
  amount: number;
  issuedDate: string;
  dueDate: string;
  status: "Pending" | "Complete";
  paymentMethod?: string;
}

export interface ReturnUpdateLog {
  id: string;
  clientId: string;
  actorName: string;
  summary: string;
  timestamp: string;
}

export interface FirmSettings {
  businessName: string;
  officeAddress: string;
  phone: string;
  email: string;
  operatingHours: string;
  defaultTaxYear: string;
  portalWelcomeNote: string;
}
