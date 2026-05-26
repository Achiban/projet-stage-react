import axiosInstance from './apiClient';
import { ApiService } from './ApiService';
import type {
  EncadrementAcademique,
  EncadrantEntreprise,
  Entreprise,
  Etudiant,
  Stage,
  StageDashboard,
  StageFilterParams,
} from '../types';

interface BackendStage {
  id?: number;
  Id_Stage?: number;
  sujet?: string;
  date_debut?: string;
  date_fin?: string;
  description?: string;
  objectifs?: string;
  solution?: string;
  demarche?: string;
  outils?: string;
  environnement?: string;
  anneeUniversitaire?: string;
  annee_universitaire?: string;
  etudiant?: Record<string, unknown>;
  entreprise?: Record<string, unknown>;
  encadrementAcademique?: Record<string, unknown>;
  encadrantEntreprise?: Record<string, unknown>;
}

const toBackendPayload = (stage: Partial<Stage>): Record<string, unknown> => ({
  Id_Stage: stage.id,
  sujet: stage.sujetPfe ?? stage.titre,
  date_debut: stage.dateDebut,
  date_fin: stage.dateFin,
  description: stage.descriptionSujet ?? stage.description,
  objectifs: stage.objectifs,
  solution: stage.solution,
  demarche: stage.demarcheRealisation,
  outils: stage.outils,
  environnement: stage.environnement,
  anneeUniversitaire: stage.anneeUniversitaire?.trim(),
  etudiant: stage.etudiantId ? { id: stage.etudiantId } : stage.etudiant,
  entreprise: stage.entrepriseId ? { id: stage.entrepriseId } : stage.entreprise,
  encadrementAcademique: stage.encadrementAcademiqueId
    ? { id: stage.encadrementAcademiqueId }
    : stage.encadrementAcademique,
  encadrantEntreprise: stage.encadrantEntrepriseId
    ? { id: stage.encadrantEntrepriseId }
    : stage.encadrantEntreprise,
});

const normalizeEtudiant = (item?: Record<string, unknown>): Etudiant | undefined =>
  item
    ? {
        id: (item.id as number | undefined) ?? (item.id_etudiant as number | undefined),
        nom: (item.nom as string) || '',
        prenom: item.prenom as string | undefined,
        email: item.email as string | undefined,
        telephone: item.telephone as string | undefined,
        cne: (item.CNE as string | undefined) ?? (item.cne as string | undefined),
        filiere: item.filiere as Etudiant['filiere'],
        filiereId:
          ((item.filiere as Record<string, unknown> | undefined)?.id as number | undefined) ?? undefined,
      }
    : undefined;

const normalizeEntreprise = (item?: Record<string, unknown>): Entreprise | undefined =>
  item
    ? {
        id: (item.id as number | undefined) ?? (item.id_entreprise as number | undefined),
        nom: (item.nom as string) || '',
        adresse: item.adresse as string | undefined,
        telephone: item.telephone as string | undefined,
        email: item.email as string | undefined,
        ville: item.ville as string | undefined,
        pays: item.pays as string | undefined,
      }
    : undefined;

const normalizeAcademic = (item?: Record<string, unknown>): EncadrementAcademique | undefined =>
  item
    ? {
        id:
          (item.id as number | undefined) ??
          (item.id_encadrement_academique as number | undefined),
        nom: (item.nomEncadrantAcademique as string | undefined) || '',
        typeEncadrementAcademique: item.typeEncadrementAcademique as string | undefined,
      }
    : undefined;

const normalizeProfessional = (item?: Record<string, unknown>): EncadrantEntreprise | undefined =>
  item
    ? {
        id:
          (item.id as number | undefined) ??
          (item.id_encadrant_entreprise as number | undefined),
        nom: (item.nom as string) || '',
        email: item.email as string | undefined,
        telephone: item.telephone as string | undefined,
      }
    : undefined;

const normalizeStage = (item: BackendStage): Stage => ({
  id: item.id ?? item.Id_Stage,
  titre: item.sujet,
  sujetPfe: item.sujet,
  description: item.description,
  descriptionSujet: item.description,
  objectifs: item.objectifs,
  solution: item.solution,
  demarcheRealisation: item.demarche,
  outils: item.outils,
  environnement: item.environnement,
  outilsEnvironnement: [item.outils, item.environnement].filter(Boolean).join(' | '),
  dateDebut: item.date_debut,
  dateFin: item.date_fin,
  anneeUniversitaire: item.anneeUniversitaire ?? item.annee_universitaire,
  etudiant: normalizeEtudiant(item.etudiant),
  etudiantId: normalizeEtudiant(item.etudiant)?.id,
  entreprise: normalizeEntreprise(item.entreprise),
  entrepriseId: normalizeEntreprise(item.entreprise)?.id,
  encadrementAcademique: normalizeAcademic(item.encadrementAcademique),
  encadrementAcademiqueId: normalizeAcademic(item.encadrementAcademique)?.id,
  encadrantEntreprise: normalizeProfessional(item.encadrantEntreprise),
  encadrantEntrepriseId: normalizeProfessional(item.encadrantEntreprise)?.id,
});

const normalizeDashboard = (payload: Record<string, unknown>): StageDashboard => {
  const repartition =
    (payload.repartitionParAnnee as Array<Record<string, unknown>> | undefined) ||
    (payload.stagesParAnnee as Array<Record<string, unknown>> | undefined) ||
    [];

  return {
    totalStages: (payload.totalStages as number | undefined) ?? 0,
    stagesAffectes:
      (payload.stagesAffectes as number | undefined) ??
      (payload.stagesAvecEtudiant as number | undefined) ??
      0,
    stagesEncadrementComplet:
      (payload.stagesEncadrementComplet as number | undefined) ??
      (payload.stagesComplets as number | undefined) ??
      0,
    repartitionParAnnee: repartition.map((entry) => ({
      anneeUniversitaire:
        (entry.anneeUniversitaire as string | undefined) ??
        (entry.annee as string | undefined) ??
        'Non renseignee',
      total: (entry.total as number | undefined) ?? 0,
    })),
  };
};

class StageService extends ApiService<Stage> {
  constructor() {
    super('/stages');
  }

  override async getAll(): Promise<Stage[]> {
    return this.execute(async () => {
      const response = await axiosInstance.get<BackendStage[]>('/stages');
      return Array.isArray(response.data) ? response.data.map(normalizeStage) : [];
    });
  }

  override async getById(id: number): Promise<Stage> {
    try {
      const response = await axiosInstance.get<BackendStage>(`/stages/${id}`);
      return normalizeStage(response.data);
    } catch (error) {
      const normalizedError = this.handleError(error);
      const stages = await this.getAll();
      const stage = stages.find((item) => item.id === id);
      if (!stage) {
        throw normalizedError;
      }
      return stage;
    }
  }

  override async create(data: Partial<Stage>): Promise<Stage> {
    return this.execute(async () => {
      const response = await axiosInstance.post<BackendStage>('/stages', toBackendPayload(data));
      return normalizeStage(response.data);
    });
  }

  override async update(data: Stage): Promise<Stage> {
    return this.execute(async () => {
      const response = await axiosInstance.put<BackendStage>('/stages', toBackendPayload(data));
      return normalizeStage(response.data);
    });
  }

  override async search(searchTerm: string): Promise<Stage[]> {
    return this.execute(async () => {
      const stages = await this.getAll();
      const normalizedTerm = searchTerm.trim().toLowerCase();

      return stages.filter((stage) =>
        [
          stage.sujetPfe,
          stage.titre,
          stage.description,
          stage.anneeUniversitaire,
          stage.etudiant ? `${stage.etudiant.nom} ${stage.etudiant.prenom || ''}` : '',
          stage.entreprise?.nom,
          stage.encadrementAcademique?.nom,
          stage.encadrantEntreprise?.nom,
        ]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(normalizedTerm)),
      );
    });
  }

  async filter(params: StageFilterParams): Promise<Stage[]> {
    return this.execute(async () => {
      const response = await axiosInstance.get<BackendStage[]>('/stages/filter', {
        params: {
          filiereId: params.filiereId,
          anneeUniversitaire: params.anneeUniversitaire,
        },
      });
      return Array.isArray(response.data) ? response.data.map(normalizeStage) : [];
    });
  }

  async getByFiliere(filiereId: number): Promise<Stage[]> {
    return this.execute(async () => {
      const response = await axiosInstance.get<BackendStage[]>(`/stages/filiere/${filiereId}`);
      return Array.isArray(response.data) ? response.data.map(normalizeStage) : [];
    });
  }

  async getByAnnee(anneeUniversitaire: string): Promise<Stage[]> {
    return this.execute(async () => {
      const response = await axiosInstance.get<BackendStage[]>(`/stages/annee/${anneeUniversitaire}`);
      return Array.isArray(response.data) ? response.data.map(normalizeStage) : [];
    });
  }

  async getDashboard(): Promise<StageDashboard> {
    return this.execute(async () => {
      const response = await axiosInstance.get<Record<string, unknown>>('/stages/dashboard');
      return normalizeDashboard(response.data);
    });
  }
}

export default new StageService();
