export interface SelectOption {
  label: string;
  value: string | number;
}

export interface ResponsableFiliere {
  id?: number;
  nom: string;
  prenom?: string;
  grade?: string;
  email: string;
  telephone?: string;
  fonction?: string;
  filiereId?: number;
}

export interface Filiere {
  id?: number;
  intitule: string;
  description?: string;
  niveau?: string;
  anneeUniversitaire?: string;
  responsable?: ResponsableFiliere;
}

export interface ResponsableEntreprise {
  id?: number;
  nom: string;
  prenom?: string;
  email: string;
  telephone?: string;
  fonction?: string;
  entrepriseId?: number;
}

export interface EncadrantEntreprise {
  id?: number;
  nom: string;
  prenom?: string;
  email?: string;
  telephone?: string;
  fonction?: string;
  entrepriseId?: number;
  entreprise?: Entreprise;
}

export interface Entreprise {
  id?: number;
  nom: string;
  adresse?: string;
  telephone?: string;
  email?: string;
  ville?: string;
  pays?: string;
  secteur?: string;
  responsableNom?: string;
  responsableEmail?: string;
  responsableEntrepriseId?: number;
  responsableEntreprise?: ResponsableEntreprise;
  encadrantEntrepriseId?: number;
  encadrantEntreprise?: EncadrantEntreprise;
}

export interface EncadrementAcademique {
  id?: number;
  nom: string;
  prenom?: string;
  grade?: string;
  email?: string;
  telephone?: string;
  specialite?: string;
  departement?: string;
  etablissement?: string;
  filiereId?: number;
  typeEncadrementAcademique?: string;
}

export interface Etudiant {
  id?: number;
  nom: string;
  prenom?: string;
  email?: string;
  telephone?: string;
  cne?: string;
  numeroMatricule?: string;
  filiereId?: number;
  filiere?: Filiere;
}

export interface Stage {
  id?: number;
  titre?: string;
  sujetPfe?: string;
  description?: string;
  descriptionSujet?: string;
  objectifs?: string;
  solution?: string;
  demarcheRealisation?: string;
  outils?: string;
  environnement?: string;
  outilsEnvironnement?: string;
  dateDebut?: string;
  dateFin?: string;
  anneeUniversitaire?: string;
  statut?: string;
  etudiantId?: number;
  entrepriseId?: number;
  encadrantEntrepriseId?: number;
  encadrementAcademiqueId?: number;
  etudiant?: Etudiant;
  entreprise?: Entreprise;
  encadrantEntreprise?: EncadrantEntreprise;
  encadrementAcademique?: EncadrementAcademique;
}

export interface DashboardYearEntry {
  anneeUniversitaire: string;
  total: number;
}

export interface StageDashboard {
  totalStages: number;
  stagesAffectes: number;
  stagesEncadrementComplet: number;
  repartitionParAnnee: DashboardYearEntry[];
}

export interface StageFilterParams {
  filiereId?: number;
  anneeUniversitaire?: string;
}

export interface ApiResponse<T> {
  data?: T;
  message?: string;
  error?: string;
}

export interface ApiError {
  status: number;
  message: string;
  details?: string;
}
