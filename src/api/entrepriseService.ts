import axiosInstance from './apiClient';
import { ApiService } from './ApiService';
import type { EncadrantEntreprise, Entreprise, ResponsableEntreprise } from '../types';

interface BackendResponsableEntreprise {
  id?: number;
  id_responsable_entreprise?: number;
  nom: string;
  prenom?: string;
  email: string;
}

interface BackendEncadrantEntreprise {
  id?: number;
  id_encadrant_entreprise?: number;
  nom: string;
  email?: string;
  telephone?: string;
}

interface BackendEntreprise {
  id?: number;
  id_entreprise?: number;
  nom: string;
  adresse?: string;
  telephone?: string;
  email?: string;
  ville?: string;
  pays?: string;
  responsableEntreprise?: BackendResponsableEntreprise;
  encadrantEntreprise?: BackendEncadrantEntreprise;
}

const normalizeResponsable = (item?: BackendResponsableEntreprise): ResponsableEntreprise | undefined =>
  item
    ? {
        id: item.id ?? item.id_responsable_entreprise,
        nom: item.nom,
        prenom: item.prenom,
        email: item.email,
      }
    : undefined;

const normalizeEncadrant = (item?: BackendEncadrantEntreprise): EncadrantEntreprise | undefined =>
  item
    ? {
        id: item.id ?? item.id_encadrant_entreprise,
        nom: item.nom,
        email: item.email,
        telephone: item.telephone,
      }
    : undefined;

const normalize = (item: BackendEntreprise): Entreprise => ({
  id: item.id ?? item.id_entreprise,
  nom: item.nom,
  adresse: item.adresse,
  telephone: item.telephone,
  email: item.email,
  ville: item.ville,
  pays: item.pays,
  responsableEntreprise: normalizeResponsable(item.responsableEntreprise),
  responsableEntrepriseId: item.responsableEntreprise?.id ?? item.responsableEntreprise?.id_responsable_entreprise,
  responsableNom: item.responsableEntreprise?.nom,
  responsableEmail: item.responsableEntreprise?.email,
  encadrantEntreprise: normalizeEncadrant(item.encadrantEntreprise),
  encadrantEntrepriseId: item.encadrantEntreprise?.id ?? item.encadrantEntreprise?.id_encadrant_entreprise,
});

const toBackendPayload = (item: Partial<Entreprise>): Record<string, unknown> => ({
  id_entreprise: item.id,
  nom: item.nom,
  adresse: item.adresse,
  telephone: item.telephone,
  email: item.email,
  ville: item.ville,
  pays: item.pays,
  responsableEntreprise: item.responsableEntrepriseId
    ? { id_responsable_entreprise: item.responsableEntrepriseId }
    : item.responsableEntreprise,
  encadrantEntreprise: item.encadrantEntrepriseId
    ? { id_encadrant_entreprise: item.encadrantEntrepriseId }
    : item.encadrantEntreprise,
});

class EntrepriseService extends ApiService<Entreprise> {
  constructor() {
    super('/entreprises');
  }

  override async getAll(): Promise<Entreprise[]> {
    return this.execute(async () => {
      const response = await axiosInstance.get<BackendEntreprise[]>('/entreprises');
      return Array.isArray(response.data) ? response.data.map(normalize) : [];
    });
  }

  override async getById(id: number): Promise<Entreprise> {
    return this.execute(async () => {
      const response = await axiosInstance.get<BackendEntreprise>(`/entreprises/${id}`);
      return normalize(response.data);
    });
  }

  override async create(data: Partial<Entreprise>): Promise<Entreprise> {
    return this.execute(async () => {
      const response = await axiosInstance.post<BackendEntreprise>('/entreprises', toBackendPayload(data));
      return normalize(response.data);
    });
  }

  override async update(data: Entreprise): Promise<Entreprise> {
    return this.execute(async () => {
      const response = await axiosInstance.put<BackendEntreprise>('/entreprises', toBackendPayload(data));
      return normalize(response.data);
    });
  }

  override async search(searchTerm: string): Promise<Entreprise[]> {
    return this.execute(async () => {
      const response = await axiosInstance.get<BackendEntreprise[]>('/entreprises/search', {
        params: { searchTerm },
      });
      return Array.isArray(response.data) ? response.data.map(normalize) : [];
    });
  }
}

export default new EntrepriseService();
