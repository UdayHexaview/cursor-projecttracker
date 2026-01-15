import type { ApiError } from '../types/project';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

class ApiClient {
    private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
        const url = `${BASE_URL}${endpoint}`;
        const response = await fetch(url, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...options?.headers,
            },
        });

        if (!response.ok) {
            let errorData: ApiError;
            try {
                errorData = await response.json();
            } catch (e) {
                errorData = {
                    error: {
                        code: 'HTTP_ERROR',
                        message: `Request failed with status ${response.status}`,
                    },
                };
            }
            throw errorData;
        }

        return response.json();
    }

    public get<T>(endpoint: string, options?: RequestInit): Promise<T> {
        return this.request<T>(endpoint, { ...options, method: 'GET' });
    }

    public post<T>(endpoint: string, body?: any, options?: RequestInit): Promise<T> {
        return this.request<T>(endpoint, {
            ...options,
            method: 'POST',
            body: JSON.stringify(body),
        });
    }
}

export const apiClient = new ApiClient();
