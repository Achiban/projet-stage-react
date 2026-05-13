import axiosInstance from './apiClient';
import { ApiService } from './ApiService';
import type { ResponsableFiliere } from '../types';

interface BackendResponsableFiliere {
  id?: number;
  id_responsable?: number;
  nom: string;
  prenom?: string;
  grade?: string;
  email: string;
  telephone?: string;
}

const normalize = (item: BackendResponsableFiliere): ResponsableFiliere => ({
  id: item.id ?? item.id_responsable,
  nom: item.nom,
  prenom: item.prenom,
  grade: item.grade,
  email: item.email,
  telephone: item.telephone,
});

class ResponsableFiliereService extends ApiService<ResponsableFiliere> {
  constructor() {
    super('/responsables-filieres');
  }

  override async getAll(): Promise<ResponsableFiliere[]> {
    const response = await axiosInstance.get<BackendResponsableFiliere[]>('/responsables-filieres');
    return Array.isArray(response.data) ? response.data.map(normalize) : [];
  }
}

export default new ResponsableFiliereService();
