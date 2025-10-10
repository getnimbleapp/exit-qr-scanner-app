export type VerifyStatus = 'idle' | 'scanning' | 'manual' | 'success' | 'error';

export interface VerifyResponse {
  status: 'ok' | 'error';
  message?: string;
}
