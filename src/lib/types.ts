export type TaskCategory = "medication" | "appointment" | "household";
export type TaskStatus = "open" | "completed";

export interface CheckIn {
  id: string;
  parentName: string;
  city?: string;
  message: string;
  urgent: boolean;
  urgentMatches: string[];
  detectedCategories: TaskCategory[];
  createdAt: string;
}

export interface CareTask {
  id: string;
  checkInId: string;
  parentName: string;
  category: TaskCategory;
  title: string;
  description: string;
  matchedRule: string;
  status: TaskStatus;
  assignee: string | null;
  urgent: boolean;
  createdAt: string;
  completedAt: string | null;
}

export interface DashboardCounts {
  open: number;
  completed: number;
  urgent: number;
  totalCheckIns: number;
}

export interface DashboardResponse {
  checkIns: CheckIn[];
  tasks: CareTask[];
  counts: DashboardCounts;
}

export interface ExtractionPreview {
  urgent: boolean;
  urgentMatches: string[];
  categories: {
    category: TaskCategory;
    matchedPhrase: string;
    proposedTitle: string;
    proposedDescription: string;
  }[];
  highlights: {
    text: string;
    type: "urgent" | TaskCategory | "normal";
  }[];
}

export interface FamilyMember {
  name: string;
  relation: string;
  city: string;
  initials: string;
  color: string;
}
