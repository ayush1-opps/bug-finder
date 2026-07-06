export interface User {
  id: string;
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'admin' | 'developer' | 'tester' | 'manager';
  avatar: string;
  bio: string;
  phone: string;
  company: string;
  isVerified: boolean;
  isActive: boolean;
  lastLogin: string | null;
  preferences: { theme: 'light' | 'dark'; notifications: boolean; emailNotifications: boolean; language: string };
  createdAt: string;
  updatedAt: string;
  fullName: string;
}

export interface Project {
  id: string;
  _id: string;
  name: string;
  description: string;
  url: string;
  status: 'active' | 'completed' | 'on-hold' | 'archived';
  owner: User;
  team: User[];
  tags: string[];
  priority: 'low' | 'medium' | 'high' | 'critical';
  startDate: string;
  endDate: string | null;
  milestones: Milestone[];
  progress: number;
  settings: { isPublic: boolean; allowComments: boolean; autoAssign: boolean };
  bugCounts?: Record<string, number>;
  totalBugs?: number;
  recentBugs?: Bug[];
  createdAt: string;
  updatedAt: string;
}

export interface Milestone {
  title: string;
  description: string;
  dueDate: string;
  completed: boolean;
}

export interface Bug {
  id: string;
  _id: string;
  title: string;
  description: string;
  stepsToReproduce: string;
  expectedBehavior: string;
  actualBehavior: string;
  status: 'open' | 'in-progress' | 'resolved' | 'closed' | 'reopened';
  priority: 'low' | 'medium' | 'high' | 'critical';
  severity: 'minor' | 'major' | 'critical' | 'blocker';
  category: string;
  project: Project | { _id: string; name: string };
  reporter: User | { _id: string; firstName: string; lastName: string; email: string };
  assignee: User | { _id: string; firstName: string; lastName: string; email: string } | null;
  labels: string[];
  attachments: { filename: string; originalName: string; mimetype: string; size: number; url: string }[];
  dueDate: string | null;
  resolvedAt: string | null;
  environment: { browser: string; os: string; device: string; screenResolution: string; url: string };
  history: { field: string; oldValue: string; newValue: string; changedBy: any; changedAt: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  _id: string;
  content: string;
  author: { _id: string; firstName: string; lastName: string; email: string; avatar: string };
  bug: string;
  parentComment: string | null;
  isEdited: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Report {
  _id: string;
  title: string;
  type: 'bug' | 'improvement' | 'performance' | 'accessibility' | 'seo' | 'summary';
  project: { _id: string; name: string };
  generatedBy: { _id: string; firstName: string; lastName: string; email: string };
  content: { summary: string; details: any; metrics: Record<string, number>; recommendations: string[] };
  format: string;
  createdAt: string;
}

export interface Notification {
  _id: string;
  recipient: string;
  sender: { _id: string; firstName: string; lastName: string; avatar: string } | null;
  type: string;
  title: string;
  message: string;
  link: string;
  isRead: boolean;
  createdAt: string;
}

export interface AnalysisResult {
  url: string;
  timestamp: string;
  scores: { performance: number; accessibility: number; seo: number; bestPractices: number; security: number };
  brokenLinks: { url: string; status: number; message: string }[];
  images: { src: string; hasAlt: boolean; size: string; issue: string }[];
  seoIssues: { type: string; severity: string; message: string; recommendation: string }[];
  performanceIssues: { type: string; severity: string; message: string; recommendation: string }[];
  accessibilityIssues: { type: string; severity: string; message: string; recommendation: string }[];
  securityHeaders: { header: string; present: boolean; value: string; recommendation: string }[];
  recommendations: string[];
  coreWebVitals: { lcp: number; fid: number; cls: number };
}

export interface DashboardStats {
  stats: {
    totalProjects: number; totalBugs: number; totalUsers: number; openBugs: number;
    resolvedBugs: number; inProgressBugs: number; criticalBugs: number; resolutionRate: number;
    performanceScore: number; accessibilityScore: number; seoScore: number;
  };
  bugsByStatus: Record<string, number>;
  bugsByPriority: Record<string, number>;
  bugsBySeverity: Record<string, number>;
  recentActivity: any[];
  recentBugs: Bug[];
  bugTrend: { _id: string; count: number }[];
}

export interface PaginationInfo {
  page: number; limit: number; total: number; totalPages: number; hasNext: boolean; hasPrev: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationInfo;
}

export interface Settings {
  _id: string;
  user: string;
  general: { language: string; timezone: string; dateFormat: string };
  notifications: { email: boolean; inApp: boolean; bugAssigned: boolean; bugUpdated: boolean; bugCommented: boolean; projectInvited: boolean; reportReady: boolean; weeklyDigest: boolean };
  display: { theme: 'light' | 'dark' | 'system'; density: 'comfortable' | 'compact'; sidebarCollapsed: boolean; itemsPerPage: number };
}
