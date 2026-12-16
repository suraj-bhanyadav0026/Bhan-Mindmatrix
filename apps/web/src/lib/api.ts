/**
 * BHAN MINDMATRIX — Typed REST API Client
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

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
  private async request<T = any>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers
        },
        credentials: 'include'
      });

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
