export interface AuditSection {
  id: string;
  title: string;
  icon: string;
  content: string;
  impact?: 'High' | 'Medium' | 'Low';
}

export interface AuditResult {
  url: string;
  rawResponse: string;
  timestamp: number;
}

export enum AppState {
  IDLE = 'IDLE',
  FETCHING_HTML = 'FETCHING_HTML',
  ANALYZING = 'ANALYZING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export interface AnalysisError {
  message: string;
  details?: string;
}