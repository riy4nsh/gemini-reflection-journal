export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

export type ReflectionMode = 'reflection' | 'brainstorm' | 'summary' | 'action_items' | 'perspective';

export interface JournalMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
  mode?: ReflectionMode;
}

export interface ActionItem {
  text: string;
  completed: boolean;
}

export interface StructuredSummary {
  executiveSummary: string;
  keyTakeaways: string[];
  actionItems: ActionItem[];
  mood: string;
  category: string;
  suggestedNextQuestions: string[];
}

export interface JournalEntry {
  id: string;
  userId: string;
  title: string;
  topic: string;
  mood: string;
  createdAt: string;
  updatedAt: string;
  messages: JournalMessage[];
  summary?: string;
  keyTakeaways?: string[];
  actionItems?: (string | ActionItem)[];
  structuredSummary?: StructuredSummary;
  suggestedNextQuestions?: string[];
  tags?: string[];
}

export interface GeminiReflectRequest {
  messages: Array<{
    role: 'user' | 'model';
    content: string;
  }>;
  currentInput: string;
  mode: ReflectionMode;
  topic?: string;
  mood?: string;
}

export interface GeminiReflectResponse {
  reply: string;
  suggestedPrompts?: string[];
  detectedMood?: string;
  modelUsed: string;
}

export interface GeminiSummarizeRequest {
  messages: Array<{
    role: 'user' | 'model';
    content: string;
  }>;
  title?: string;
  topic?: string;
  mood?: string;
}

export interface GeminiSummarizeResponse {
  title: string;
  executiveSummary: string;
  summary: string; // for compatibility
  keyTakeaways: string[];
  actionItems: ActionItem[];
  mood: string;
  category: string;
  suggestedNextQuestions: string[];
  tags: string[];
  modelUsed: string;
}
