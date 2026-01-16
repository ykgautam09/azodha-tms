
export type RetryOptions = {
  retries: number;
  baseDelayMs?: number;
  maxDelayMs?: number;
  jitter?: boolean;
  shouldRetry?: (error: any) => boolean;
};

export const sleep = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));
