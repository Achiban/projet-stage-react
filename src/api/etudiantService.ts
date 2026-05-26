import axiosInstance from './apiClient';
import { ApiService } from './ApiService';
import type { Etudiant, Filiere } from '../types';

interface BackendEtudiant {
  id?: number;
  id_etudiant?: number;
  nom: string;
  prenom?: string;
  email?: string;
  telephone?: string;
  cne?: string;
  CNE?: string;
  numeroMatricule?: string;
  filiereId?: number;
  filiere?: Filiere;
}

const normalizeEtudiant = (student: BackendEtudiant): Etudiant => ({
  id: student.id ?? student.id_etudiant,
  nom: student.nom,
  prenom: student.prenom,
  email: student.email,
  telephone: student.telephone,
  cne: student.cne ?? student.CNE ?? student.numeroMatricule,
  numeroMatricule: student.numeroMatricule ?? student.cne ?? student.CNE,
  filiereId: student.filiereId ?? student.filiere?.id,
  filiere: student.filiere,
});

const toBackendPayload = (student: Partial<Etudiant>): Record<string, unknown> => ({
  id_etudiant: student.id,
  nom: student.nom,
  prenom: student.prenom,
  email: student.email,
  telephone: student.telephone,
  CNE: student.cne ?? student.numeroMatricule,
  filiere: student.filiereId ? { id: student.filiereId } : student.filiere,
});

class EtudiantService extends ApiService<Etudiant> {
  constructor() {
    super('/etudiants');
  }

  override async getAll(): Promise<Etudiant[]> {
    return this.execute(async () => {
      const response = await axiosInstance.get<BackendEtudiant[]>('/etudiants');
      return Array.isArray(response.data) ? response.data.map(normalizeEtudiant) : [];
    });
  }

  override async getById(id: number): Promise<Etudiant> {
    return this.execute(async () => {
      const response = await axiosInstance.get<BackendEtudiant>(`/etudiants/${id}`);
      return normalizeEtudiant(response.data);
    });
  }

  override async create(data: Partial<Etudiant>): Promise<Etudiant> {
    return this.execute(async () => {
      const response = await axiosInstance.post<BackendEtudiant>('/etudiants', toBackendPayload(data));
      return normalizeEtudiant(response.data);
    });
  }

  override async update(data: Etudiant): Promise<Etudiant> {
    return this.execute(async () => {
      const response = await axiosInstance.put<BackendEtudiant>('/etudiants', toBackendPayload(data));
      return normalizeEtudiant(response.data);
    });
  }

  override async search(searchTerm: string): Promise<Etudiant[]> {
    return this.execute(async () => {
      const response = await axiosInstance.get<BackendEtudiant[]>('/etudiants/search', {
        params: { searchTerm },
      });
      return Array.isArray(response.data) ? response.data.map(normalizeEtudiant) : [];
    });
  }
}

export default new EtudiantService();
