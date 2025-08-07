export interface EmailData {
  recipients: string[];
  prompt: string;
  generatedContent: string;
  subject: string;
}

export interface EmailStatus {
  status: 'idle' | 'generating' | 'sending' | 'success' | 'error';
  message: string;
}