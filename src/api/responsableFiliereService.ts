import axiosInstance from './apiClient';
import { ApiService } from './ApiService';
import type { ResponsableFiliere } from '../types';

interface BackendResponsableFiliere {
  id?: number;
  id_responsable?: number;
  id_responsable_filiere?: number;
  nom: string;
  prenom?: string;
  grade?: string;
  email: string;
  telephone?: string;
  fonction?: string;
}

const normalize = (item: BackendResponsableFiliere): ResponsableFiliere => ({
  id: item.id ?? item.id_responsable ?? item.id_responsable_filiere,
  nom: item.nom,
  prenom: item.prenom,
  grade: item.grade,
  email: item.email,
  telephone: item.telephone,
  fonction: item.fonction,
});

const toBackendPayload = (item: Partial<ResponsableFiliere>): Record<string, unknown> => ({
  id_responsable: item.id,
  nom: item.nom,
  prenom: item.prenom,
  grade: item.grade,
  email: item.email,
  telephone: item.telephone,
  fonction: item.fonction,
  filiere: item.filiereId ? { id: item.filiereId } : undefined,
});

class ResponsableFiliereService extends ApiService<ResponsableFiliere> {
  constructor() {
    super('/responsables-filieres');
  }

  override async getAll(): Promise<ResponsableFiliere[]> {
    return this.execute(async () => {
      const response = await axiosInstance.get<BackendResponsableFiliere[]>('/responsables-filieres');
      return Array.isArray(response.data) ? response.data.map(normalize) : [];
    });
  }

  override async getById(id: number): Promise<ResponsableFiliere> {
    return this.execute(async () => {
      const response = await axiosInstance.get<BackendResponsableFiliere>(`/responsables-filieres/${id}`);
      return normalize(response.data);
    });
  }

  override async create(data: Partial<ResponsableFiliere>): Promise<ResponsableFiliere> {
    return this.execute(async () => {
      const response = await axiosInstance.post<BackendResponsableFiliere>(
        '/responsables-filieres',
        toBackendPayload(data),
      );
      return normalize(response.data);
    });
  }

  override async update(data: ResponsableFiliere): Promise<ResponsableFiliere> {
    return this.execute(async () => {
      const response = await axiosInstance.put<BackendResponsableFiliere>(
        '/responsables-filieres',
        toBackendPayload(data),
      );
      return normalize(response.data);
    });
  }

  override async search(searchTerm: string): Promise<ResponsableFiliere[]> {
    return this.execute(async () => {
      const response = await axiosInstance.get<BackendResponsableFiliere[]>('/responsables-filieres/search', {
        params: { searchTerm },
      });
      return Array.isArray(response.data) ? response.data.map(normalize) : [];
    });
  }
}

export default new ResponsableFiliereService();
