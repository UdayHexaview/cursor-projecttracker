// src/services/httpClient.ts
import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';

// Create a base HTTP client instance
const apiClient: AxiosInstance = axios.create({
  baseURL: process.env.REACT_APP_API_URL, // Replace with your actual base URL
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add JWT token to request headers
apiClient.interceptors.request.use((config: AxiosRequestConfig) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Generic HTTP methods
export const get = async <T>(url: string, config?: AxiosRequestConfig): Promise<T> => {
  const response: AxiosResponse<T> = await apiClient.get(url, config);
  return response.data;
};

export const post = async <T, D>(url: string, data: D, config?: AxiosRequestConfig): Promise<T> => {
  const response: AxiosResponse<T> = await apiClient.post(url, data, config);
  return response.data;
};

// Add other methods (put, delete) if needed
