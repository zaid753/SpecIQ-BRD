export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  role: 'user' | 'admin';
  createdAt: string;
  brdCount: number;
  lastActive: string;
  preferences?: {
    notifications: boolean;
    darkMode: boolean;
    emailUpdates: boolean;
    integrations?: {
      gmail?: boolean;
      slack?: boolean;
      jira?: boolean;
      confluence?: boolean;
    };
  };
}

export interface BRD {
  id: string;
  title: string;
  projectName: string;
  projectDescription: string;
  status: 'draft' | 'review' | 'finalized';
  createdAt: string;
  updatedAt: string;
  author?: {
    name: string;
    email: string;
    photoURL?: string;
  };
  sections: BRDSection[];
  metadata: BRDMetadata;
  sources: string[];
  stakeholders: string[];
  outputStyle: 'concise' | 'standard' | 'detailed';
  shareId?: string;
}

export interface BRDSection {
  id: string;
  title: string;
  content: string;
  requirements: Requirement[];
  citations: Citation[];
}

export interface Requirement {
  id: string;
  text: string;
  priority: 'must' | 'should' | 'could';
  source: string;
}

export interface Citation {
  sourceRef: string;
  excerpt: string;
  relevance: string;
}

export interface BRDMetadata {
  totalRequirements: number;
  mustHave: number;
  shouldHave: number;
  couldHave: number;
  sourcesAnalyzed: string[];
}

export interface IngestedContent {
  id: string;
  type: 'file' | 'paste' | 'gmail' | 'slack' | 'jira' | 'confluence' | 'transcript';
  name: string;
  content: string;
  source: string;
  timestamp: string;
}

export interface ActivityItem {
  id: string;
  type: string;
  description: string;
  timestamp: string;
  icon?: string;
}

export interface Conflict {
  req1Id: string;
  req2Id: string;
  conflictType: 'contradiction' | 'ambiguity' | 'overlap';
  description: string;
  suggestedResolution: string;
}

export interface StakeholderSentiment {
  name: string;
  sentiment: 'positive' | 'neutral' | 'negative' | 'mixed';
  concerns: string[];
  priorities: string[];
  engagementLevel: 'high' | 'medium' | 'low';
}

export interface ProjectConfig {
  projectName: string;
  projectDescription: string;
  stakeholders: string[];
  targetAudience: string;
  sections: string[];
  outputStyle: 'concise' | 'standard' | 'detailed';
}

export interface EditHistoryEntry {
  timestamp: string;
  instruction: string;
  sectionId: string;
  previousContent: string;
}

export interface AdminStats {
  totalUsers: number;
  totalBRDs: number;
  activeToday: number;
  totalTokensUsed: number;
  avgGenerationTime: number;
  topSources: { name: string; count: number }[];
}

export interface SystemLog {
  id: string;
  type: 'info' | 'warning' | 'error';
  message: string;
  timestamp: string;
  userId?: string;
  details?: string;
}
