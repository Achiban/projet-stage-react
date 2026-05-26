import axiosInstance from './apiClient';
import { ApiService } from './ApiService';
import type { EncadrantEntreprise, Entreprise } from '../types';

interface BackendEntrepriseRef {
  id?: number;
  id_entreprise?: number;
  nom?: string;
}

interface BackendEncadrantEntreprise {
  id?: number;
  id_encadrant_entreprise?: number;
  nom: string;
  email?: string;
  telephone?: string;
  entreprise?: BackendEntrepriseRef;
}

const normalize = (item: BackendEncadrantEntreprise): EncadrantEntreprise => ({
  id: item.id ?? item.id_encadrant_entreprise,
  nom: item.nom,
  email: item.email,
  telephone: item.telephone,
  entrepriseId: item.entreprise?.id ?? item.entreprise?.id_entreprise,
  entreprise: item.entreprise
    ? ({ id: item.entreprise.id ?? item.entreprise.id_entreprise, nom: item.entreprise.nom || '' } as Entreprise)
    : undefined,
});

const toBackendPayload = (item: Partial<EncadrantEntreprise>): Record<string, unknown> => ({
  id_encadrant_entreprise: item.id,
  nom: item.nom,
  email: item.email,
  telephone: item.telephone,
});

class EncadrantEntrepriseService extends ApiService<EncadrantEntreprise> {
  constructor() {
    super('/encadrants-entreprises');
  }

  override async getAll(): Promise<EncadrantEntreprise[]> {
    return this.execute(async () => {
      const response = await axiosInstance.get<BackendEncadrantEntreprise[]>('/encadrants-entreprises');
      return Array.isArray(response.data) ? response.data.map(normalize) : [];
    });
  }

  override async getById(id: number): Promise<EncadrantEntreprise> {
    return this.execute(async () => {
      const response = await axiosInstance.get<BackendEncadrantEntreprise>(`/encadrants-entreprises/${id}`);
      return normalize(response.data);
    });
  }

  override async create(data: Partial<EncadrantEntreprise>): Promise<EncadrantEntreprise> {
    return this.execute(async () => {
      const response = await axiosInstance.post<BackendEncadrantEntreprise>(
        '/encadrants-entreprises',
        toBackendPayload(data),
      );
      return normalize(response.data);
    });
  }

  override async update(data: EncadrantEntreprise): Promise<EncadrantEntreprise> {
    return this.execute(async () => {
      const response = await axiosInstance.put<BackendEncadrantEntreprise>(
        '/encadrants-entreprises',
        toBackendPayload(data),
      );
      return normalize(response.data);
    });
  }

  override async search(searchTerm: string): Promise<EncadrantEntreprise[]> {
    return this.execute(async () => {
      const response = await axiosInstance.get<BackendEncadrantEntreprise[]>('/encadrants-entreprises/search', {
        params: { searchTerm },
      });
      return Array.isArray(response.data) ? response.data.map(normalize) : [];
    });
  }
}

export default new EncadrantEntrepriseService();
