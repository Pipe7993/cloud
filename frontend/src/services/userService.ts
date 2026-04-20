import { apiClient } from './api';
import type { Usuario } from '@types/index';

export const userService = {
  async list(): Promise<Usuario[]> {
    const resp = await apiClient.get<Usuario[]>('/users');
    return resp.data;
  },

  async get(id: number): Promise<Usuario> {
    const resp = await apiClient.get<Usuario>(`/users/${id}`);
    return resp.data;
  },

  async create(payload: { usuario: string; password: string; rol?: string; almacenamiento_limite?: number }): Promise<Usuario> {
    const resp = await apiClient.post<Usuario>('/users', payload);
    return resp.data;
  },

  async update(id: number, payload: Partial<{ usuario: string; password: string; rol: string; almacenamiento_limite?: number }>): Promise<Usuario> {
    const resp = await apiClient.put<Usuario>(`/users/${id}`, payload);
    return resp.data;
  },

  async remove(id: number): Promise<void> {
    await apiClient.delete(`/users/${id}`);
  },
};
