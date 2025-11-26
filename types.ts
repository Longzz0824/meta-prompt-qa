export interface InterviewResponse {
  tldr: string;
  detailed: string;
  diagramUrl?: string;
}

export enum LoadingState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR',
}

export interface MessageProps {
  content: string;
  type: 'tldr' | 'detailed';
}