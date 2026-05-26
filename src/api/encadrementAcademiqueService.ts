import axiosInstance from './apiClient';
import { ApiService } from './ApiService';
import type { EncadrementAcademique } from '../types';

interface BackendEncadrementAcademique {
  id?: number;
  id_encadrement_academique?: number;
  nomEncadrantAcademique?: string;
  typeEncadrementAcademique?: string;
}

const normalize = (item: BackendEncadrementAcademique): EncadrementAcademique => ({
  id: item.id ?? item.id_encadrement_academique,
  nom: item.nomEncadrantAcademique || '',
  typeEncadrementAcademique: item.typeEncadrementAcademique,
  departement: item.typeEncadrementAcademique === 'Département' ? 'Département' : undefined,
  etablissement: item.typeEncadrementAcademique === 'Établissement' ? 'Établissement' : undefined,
});

const toBackendPayload = (item: Partial<EncadrementAcademique>): Record<string, unknown> => ({
  id_encadrement_academique: item.id,
  nomEncadrantAcademique: item.nom,
  typeEncadrementAcademique:
    item.typeEncadrementAcademique || (item.etablissement ? 'Établissement' : 'Département'),
});

class EncadrementAcademiqueService extends ApiService<EncadrementAcademique> {
  constructor() {
    super('/encadrements-academiques');
  }

  override async getAll(): Promise<EncadrementAcademique[]> {
    return this.execute(async () => {
      const response = await axiosInstance.get<BackendEncadrementAcademique[]>('/encadrements-academiques');
      return Array.isArray(response.data) ? response.data.map(normalize) : [];
    });
  }

  override async getById(id: number): Promise<EncadrementAcademique> {
    return this.execute(async () => {
      const response = await axiosInstance.get<BackendEncadrementAcademique>(`/encadrements-academiques/${id}`);
      return normalize(response.data);
    });
  }

  override async create(data: Partial<EncadrementAcademique>): Promise<EncadrementAcademique> {
    return this.execute(async () => {
      const response = await axiosInstance.post<BackendEncadrementAcademique>(
        '/encadrements-academiques',
        toBackendPayload(data),
      );
      return normalize(response.data);
    });
  }

  override async update(data: EncadrementAcademique): Promise<EncadrementAcademique> {
    return this.execute(async () => {
      const response = await axiosInstance.put<BackendEncadrementAcademique>(
        '/encadrements-academiques',
        toBackendPayload(data),
      );
      return normalize(response.data);
    });
  }

  override async search(searchTerm: string): Promise<EncadrementAcademique[]> {
    return this.execute(async () => {
      const response = await axiosInstance.get<BackendEncadrementAcademique[]>('/encadrements-academiques/search', {
        params: { searchTerm },
      });
      return Array.isArray(response.data) ? response.data.map(normalize) : [];
    });
  }
}

export default new EncadrementAcademiqueService();
