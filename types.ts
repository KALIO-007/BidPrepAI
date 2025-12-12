export enum Priority {
  HIGH = 'High',
  MEDIUM = 'Medium',
  LOW = 'Low'
}

export enum TenderStatus {
  PLANNING = 'Planning',
  DRAFTING = 'Drafting',
  REVIEW = 'Review',
  SUBMITTED = 'Submitted'
}

export interface Tender {
  id: string;
  title: string;
  client: string;
  deadline: string;
  value: string;
  status: TenderStatus;
  progress: number;
  description?: string; // Raw tender text for AI analysis
}

export interface ChecklistItem {
  id: string;
  task: string;
  assignee: string;
  dueDate: string;
  completed: boolean;
  priority: Priority;
  category: string;
}

export interface EvaluationResult {
  score: number;
  complianceStatus: 'Compliant' | 'Non-Compliant' | 'Partial';
  strengths: string[];
  weaknesses: string[];
  missingEvidence: string[];
  recommendation: string;
}

export interface EvaluationCriteria {
  id: string;
  name: string;
  weight: number;
  description: string;
}
