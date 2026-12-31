export interface ApiError {
  field: string;
  message: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  messages: string[];
  errors: ApiError[] | any[];
}

const UNEXPECTED_ERROR = 'Something went wrong. Please try again.';

export function apiErrorMessage(source: unknown): string {
  if (source instanceof Error && !("error" in source)) {
    return source.message || UNEXPECTED_ERROR;
  }
  const body = (source as { error?: Partial<ApiResponse<unknown>> })?.error ?? (source as Partial<ApiResponse<unknown>>);
  const errors = (body?.errors ?? []).map((error: ApiError) => error?.message).filter(Boolean);
  return errors.join(' ') || body?.messages?.[0] || UNEXPECTED_ERROR;
}

export function unwrap<T>(response: ApiResponse<T>): T {
  if (!response.success) {
    throw new Error(apiErrorMessage(response));
  }
  return response.data;
}
