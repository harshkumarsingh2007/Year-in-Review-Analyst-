export interface IncomingRecord {
  id: string;
  date: string;
  title: string;
  category: string;
  summary: string;
  source: string;
  energy?: number;
  tone: string;
  sensitive: boolean;
  excluded?: boolean;
  metrics?: string;
}

export interface ChatHistoryItem {
  role: string;
  content: string;
}
