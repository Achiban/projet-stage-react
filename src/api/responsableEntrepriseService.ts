import axiosInstance from './apiClient';
import { ApiService } from './ApiService';
import type { ResponsableEntreprise } from '../types';

interface BackendResponsableEntreprise {
  id?: number;
  id_responsable_entreprise?: number;
  nom: string;
  prenom?: string;
  email: string;
  telephone?: string;
  fonction?: string;
}

const normalize = (item: BackendResponsableEntreprise): ResponsableEntreprise => ({
  id: item.id ?? item.id_responsable_entreprise,
  nom: item.nom,
  prenom: item.prenom,
  email: item.email,
  telephone: item.telephone,
  fonction: item.fonction,
});

const toBackendPayload = (item: Partial<ResponsableEntreprise>): Record<string, unknown> => ({
  id_responsable_entreprise: item.id,
  nom: item.nom,
  prenom: item.prenom,
  email: item.email,
  telephone: item.telephone,
  fonction: item.fonction,
});

class ResponsableEntrepriseService extends ApiService<ResponsableEntreprise> {
  constructor() {
    super('/responsables-entreprises');
  }

  override async getAll(): Promise<ResponsableEntreprise[]> {
    return this.execute(async () => {
      const response = await axiosInstance.get<BackendResponsableEntreprise[]>('/responsables-entreprises');
      return Array.isArray(response.data) ? response.data.map(normalize) : [];
    });
  }

  override async getById(id: number): Promise<ResponsableEntreprise> {
    return this.execute(async () => {
      const response = await axiosInstance.get<BackendResponsableEntreprise>(`/responsables-entreprises/${id}`);
      return normalize(response.data);
    });
  }

  override async create(data: Partial<ResponsableEntreprise>): Promise<ResponsableEntreprise> {
    return this.execute(async () => {
      const response = await axiosInstance.post<BackendResponsableEntreprise>(
        '/responsables-entreprises',
        toBackendPayload(data),
      );
      return normalize(response.data);
    });
  }

  override async update(data: ResponsableEntreprise): Promise<ResponsableEntreprise> {
    return this.execute(async () => {
      const response = await axiosInstance.put<BackendResponsableEntreprise>(
        '/responsables-entreprises',
        toBackendPayload(data),
      );
      return normalize(response.data);
    });
  }

  override async search(searchTerm: string): Promise<ResponsableEntreprise[]> {
    return this.execute(async () => {
      const response = await axiosInstance.get<BackendResponsableEntreprise[]>('/responsables-entreprises/search', {
        params: { searchTerm },
      });
      return Array.isArray(response.data) ? response.data.map(normalize) : [];
    });
  }
}

export default new ResponsableEntrepriseService();
