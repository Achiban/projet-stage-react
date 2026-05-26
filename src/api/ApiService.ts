import { AxiosError } from 'axios';
import type { ApiResponse } from '../types';
import axiosInstance from './apiClient';

const extractCollection = <T,>(payload: T[] | ApiResponse<T[]> | { content?: T[] } | unknown): T[] => {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (payload && typeof payload === 'object') {
    const candidate = payload as ApiResponse<T[]> & { content?: T[] };

    if (Array.isArray(candidate.data)) {
      return candidate.data;
    }

    if (Array.isArray(candidate.content)) {
      return candidate.content;
    }
  }

  return [];
};

const extractItem = <T,>(payload: T | ApiResponse<T> | unknown): T => {
  if (payload && typeof payload === 'object' && 'data' in (payload as Record<string, unknown>)) {
    const candidate = payload as ApiResponse<T>;
    if (candidate.data !== undefined) {
      return candidate.data;
    }
  }

  return payload as T;
};

export class ApiService<T> {
  private endpoint: string;

  constructor(endpoint: string) {
    this.endpoint = endpoint;
  }

  async getAll(): Promise<T[]> {
    try {
      const response = await axiosInstance.get<T[] | ApiResponse<T[]> | { content?: T[] }>(this.endpoint);
      return extractCollection<T>(response.data);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getById(id: number): Promise<T> {
    try {
      const response = await axiosInstance.get<T | ApiResponse<T>>(`${this.endpoint}/${id}`);
      return extractItem<T>(response.data);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async create(data: Partial<T>): Promise<T> {
    try {
      const response = await axiosInstance.post<T | ApiResponse<T>>(this.endpoint, data);
      return extractItem<T>(response.data);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async update(data: T): Promise<T> {
    try {
      const response = await axiosInstance.put<T | ApiResponse<T>>(this.endpoint, data);
      return extractItem<T>(response.data);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async delete(id: number): Promise<void> {
    try {
      await axiosInstance.delete(`${this.endpoint}/${id}`);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async search(searchTerm: string): Promise<T[]> {
    try {
      const response = await axiosInstance.get<T[] | ApiResponse<T[]> | { content?: T[] }>(`${this.endpoint}/search`, {
        params: { searchTerm },
      });
      return extractCollection<T>(response.data);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  protected async execute<R>(operation: () => Promise<R>): Promise<R> {
    try {
      return await operation();
    } catch (error) {
      throw this.handleError(error);
    }
  }

  protected handleError(error: unknown): Error {
    if (error instanceof AxiosError) {
      const responseData = error.response?.data as
        | { message?: string; error?: string }
        | string
        | undefined;

      const message =
        typeof responseData === 'string'
          ? responseData
          : responseData?.message || responseData?.error || error.message;

      return new Error(message || 'Une erreur est survenue');
    }

    return error instanceof Error ? error : new Error('Une erreur est survenue');
  }
}
