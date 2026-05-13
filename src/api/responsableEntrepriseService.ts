import axiosInstance from './apiClient';
import { ApiService } from './ApiService';
import type { ResponsableEntreprise } from '../types';

interface BackendResponsableEntreprise {
  id?: number;
  id_responsable_entreprise?: number;
  nom: string;
  prenom?: string;
  email: string;
}

const normalize = (item: BackendResponsableEntreprise): ResponsableEntreprise => ({
  id: item.id ?? item.id_responsable_entreprise,
  nom: item.nom,
  prenom: item.prenom,
  email: item.email,
});

class ResponsableEntrepriseService extends ApiService<ResponsableEntreprise> {
  constructor() {
    super('/responsables-entreprises');
  }

  override async getAll(): Promise<ResponsableEntreprise[]> {
    const response = await axiosInstance.get<BackendResponsableEntreprise[]>('/responsables-entreprises');
    return Array.isArray(response.data) ? response.data.map(normalize) : [];
  }
}

export default new ResponsableEntrepriseService();
