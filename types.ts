
export interface TranscriptionEntry {
  text: string;
  sender: 'user' | 'agent';
  timestamp: number;
}

export enum AgentStatus {
  IDLE = 'IDLE',
  CONNECTING = 'CONNECTING',
  LISTENING = 'LISTENING',
  THINKING = 'THINKING',
  SPEAKING = 'SPEAKING',
  ERROR = 'ERROR'
}

export interface HealthyMindsKnowledge {
  brand: string;
  location: string;
  website: string;
  contact: string;
  chef: {
    name: string;
    title: string;
    experience: string;
    achievements: string;
  };
  plans: Array<{
    name: string;
    description: string;
    pricing: Record<string, string>;
  }>;
  menuHighlights: string[];
  delivery: string;
}
