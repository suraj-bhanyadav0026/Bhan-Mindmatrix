/**
 * BHAN MINDMATRIX — Typed REST API Client
 */

const rawApiBase = (process.env.NEXT_PUBLIC_API_URL || '').trim();
const API_BASE = (rawApiBase || 'http://localhost:5000/api/v1').replace(/\/+$/, '');

// In-memory token storage (not localStorage, to mitigate XSS token theft)
let inMemoryAccessToken: string | null = null;
let inMemoryRefreshToken: string | null = null;
let authSessionEpoch = 0;
let inFlightRefresh: Promise<boolean> | null = null;
let onSessionExpiredHandler: (() => void) | null = null;

export function getAccessToken(): string | null {
  return inMemoryAccessToken;
}

export function setAccessToken(token: string | null): void {
  authSessionEpoch += 1;
  inMemoryAccessToken = token && token.trim().length > 0 ? token : null;
}

export function getRefreshToken(): string | null {
  return inMemoryRefreshToken;
}

export function setRefreshToken(token: string | null): void {
  authSessionEpoch += 1;
  inMemoryRefreshToken = token && token.trim().length > 0 ? token : null;
}

export function setAuthTokens(tokens: {
  accessToken: string | null;
  refreshToken?: string | null;
}): void {
  authSessionEpoch += 1;
  inMemoryAccessToken =
    tokens.accessToken && tokens.accessToken.trim().length > 0 ? tokens.accessToken : null;
  if (tokens.refreshToken !== undefined) {
    inMemoryRefreshToken =
      tokens.refreshToken && tokens.refreshToken.trim().length > 0 ? tokens.refreshToken : null;
  }
}

export function clearAuthTokens(): void {
  authSessionEpoch += 1;
  inMemoryAccessToken = null;
  inMemoryRefreshToken = null;
}

export function setOnSessionExpiredHandler(handler: (() => void) | null): void {
  onSessionExpiredHandler = handler;
}

function normalizeHeaders(input?: HeadersInit): Record<string, string> {
  const result: Record<string, string> = {};
  if (!input) return result;
  if (Array.isArray(input)) {
    for (const [key, value] of input) {
      result[key] = value;
    }
    return result;
  }
  if (typeof (input as Headers).forEach === 'function') {
    (input as Headers).forEach((value, key) => {
      result[key] = value;
    });
    return result;
  }
  return { ...(input as Record<string, string>) };
}

function hasHeaderCaseInsensitive(headers: Record<string, string>, target: string): boolean {
  const lowerTarget = target.toLowerCase();
  return Object.keys(headers).some(key => key.toLowerCase() === lowerTarget);
}

function shouldAttemptRefresh(endpoint: string, status: number, isRetry: boolean): boolean {
  if (status !== 401 || isRetry || !inMemoryRefreshToken) {
    return false;
  }
  const normalizedPath = endpoint.split('?')[0];
  return (
    normalizedPath !== '/auth/login' &&
    normalizedPath !== '/auth/register' &&
    normalizedPath !== '/auth/refresh' &&
    normalizedPath !== '/auth/logout'
  );
}

export interface ApiResponse<T = any> {
  success: boolean;
  statusCode?: number;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

class ApiClient {
  private async tryRefreshAccessToken(): Promise<boolean> {
    if (inFlightRefresh) {
      return inFlightRefresh;
    }

    const tokenToRotate = inMemoryRefreshToken;
    if (!tokenToRotate) {
      return false;
    }

    const startEpoch = authSessionEpoch;

    inFlightRefresh = (async () => {
      try {
        const response = await fetch(`${API_BASE}/auth/refresh`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ refreshToken: tokenToRotate }),
          credentials: 'include'
        });

        let json: any = null;
        try {
          json = await response.json();
        } catch {
          json = null;
        }

        // Ignore result if auth state changed (e.g. logout) while refresh was in flight
        if (startEpoch !== authSessionEpoch) {
          return false;
        }

        if (!response.ok || json?.success === false || !json?.data?.accessToken) {
          clearAuthTokens();
          onSessionExpiredHandler?.();
          return false;
        }

        inMemoryAccessToken = json.data.accessToken;
        if (json.data.refreshToken !== undefined) {
          inMemoryRefreshToken = json.data.refreshToken;
        }
        return true;
      } catch {
        return false;
      } finally {
        inFlightRefresh = null;
      }
    })();

    return inFlightRefresh;
  }

  private async request<T = any>(
    endpoint: string,
    options: RequestInit = {},
    isRetry = false
  ): Promise<ApiResponse<T>> {
    try {
      const mergedHeaders = normalizeHeaders(options.headers);

      if (!hasHeaderCaseInsensitive(mergedHeaders, 'Content-Type')) {
        mergedHeaders['Content-Type'] = 'application/json';
      }

      if (inMemoryAccessToken && !hasHeaderCaseInsensitive(mergedHeaders, 'Authorization')) {
        mergedHeaders['Authorization'] = `Bearer ${inMemoryAccessToken}`;
      }

      const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers: mergedHeaders,
        credentials: 'include'
      });

      if (shouldAttemptRefresh(endpoint, response.status, isRetry)) {
        const refreshed = await this.tryRefreshAccessToken();
        if (refreshed) {
          return this.request<T>(endpoint, options, true);
        }
      }

      let json: any = null;
      try {
        json = await response.json();
      } catch {
        json = null;
      }

      if (!response.ok || json?.success === false) {
        return {
          success: false,
          statusCode: response.status,
          data: json?.data,
          error: json?.error || {
            code: `HTTP_${response.status}`,
            message: response.statusText || `Request failed with status ${response.status}.`
          }
        };
      }

      return {
        ...(json as ApiResponse<T>),
        statusCode: response.status
      };
    } catch {
      return {
        success: false,
        statusCode: 0,
        error: {
          code: 'NETWORK_ERROR',
          message: 'Unable to connect to BHAN MINDMATRIX server.'
        }
      };
    }
  }

  public get<T = any>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  public post<T = any>(endpoint: string, body: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(body)
    });
  }

  public put<T = any>(endpoint: string, body: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body)
    });
  }
}

export const api = new ApiClient();
