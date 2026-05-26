import axiosInstance from './apiClient';
import { ApiService } from './ApiService';
import type { Filiere, ResponsableFiliere } from '../types';

interface BackendResponsableFiliere {
  id?: number;
  id_responsable?: number;
  nom: string;
  prenom?: string;
  grade?: string;
  email: string;
  telephone?: string;
}

interface BackendFiliere {
  id?: number;
  intitule: string;
  responsable?: BackendResponsableFiliere;
}

const normalizeResponsableFiliere = (item?: BackendResponsableFiliere): ResponsableFiliere | undefined =>
  item
    ? {
        id: item.id ?? item.id_responsable,
        nom: item.nom,
        prenom: item.prenom,
        grade: item.grade,
        email: item.email,
        telephone: item.telephone,
      }
    : undefined;

const normalizeFiliere = (item: BackendFiliere): Filiere => ({
  id: item.id,
  intitule: item.intitule,
  responsable: normalizeResponsableFiliere(item.responsable),
});

const toBackendPayload = (item: Partial<Filiere>): Record<string, unknown> => ({
  id: item.id,
  intitule: item.intitule,
  responsable: item.responsable?.id ? { id_responsable: item.responsable.id } : item.responsable,
});

class FiliereService extends ApiService<Filiere> {
  constructor() {
    super('/filieres');
  }

  override async getAll(): Promise<Filiere[]> {
    return this.execute(async () => {
      const response = await axiosInstance.get<BackendFiliere[]>('/filieres');
      return Array.isArray(response.data) ? response.data.map(normalizeFiliere) : [];
    });
  }

  override async getById(id: number): Promise<Filiere> {
    return this.execute(async () => {
      const response = await axiosInstance.get<BackendFiliere>(`/filieres/${id}`);
      return normalizeFiliere(response.data);
    });
  }

  override async create(data: Partial<Filiere>): Promise<Filiere> {
    return this.execute(async () => {
      const response = await axiosInstance.post<BackendFiliere>('/filieres', toBackendPayload(data));
      return normalizeFiliere(response.data);
    });
  }

  override async update(data: Filiere): Promise<Filiere> {
    return this.execute(async () => {
      const response = await axiosInstance.put<BackendFiliere>('/filieres', toBackendPayload(data));
      return normalizeFiliere(response.data);
    });
  }

  override async search(searchTerm: string): Promise<Filiere[]> {
    return this.execute(async () => {
      const response = await axiosInstance.get<BackendFiliere[]>('/filieres/search', {
        params: { searchTerm },
      });
      return Array.isArray(response.data) ? response.data.map(normalizeFiliere) : [];
    });
  }
}

export default new FiliereService();
