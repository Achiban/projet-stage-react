import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import encadrantEntrepriseService from '../api/encadrantEntrepriseService';
import encadrementAcademiqueService from '../api/encadrementAcademiqueService';
import entrepriseService from '../api/entrepriseService';
import etudiantService from '../api/etudiantService';
import stageService from '../api/stageService';
import { Alert, Button, Card, FormField, Loader, SelectField } from '../components';
import type { EncadrantEntreprise, EncadrementAcademique, Entreprise, Etudiant, SelectOption, Stage } from '../types';
import '../styles/form-page.css';

const initialFormData: Partial<Stage> = {
  sujetPfe: '',
  dateDebut: '',
  dateFin: '',
  descriptionSujet: '',
  objectifs: '',
  solution: '',
  demarcheRealisation: '',
  outils: '',
  environnement: '',
  anneeUniversitaire: '',
};

export const StageFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const [formData, setFormData] = useState<Partial<Stage>>(initialFormData);
  const [etudiants, setEtudiants] = useState<Etudiant[]>([]);
  const [entreprises, setEntreprises] = useState<Entreprise[]>([]);
  const [encadrantsAcademiques, setEncadrantsAcademiques] = useState<EncadrementAcademique[]>([]);
  const [encadrantsProfessionnels, setEncadrantsProfessionnels] = useState<EncadrantEntreprise[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const loadForm = async () => {
      try {
        setLoading(true);
        const [students, companies, academic, professional, stage] = await Promise.all([
          etudiantService.getAll(),
          entrepriseService.getAll(),
          encadrementAcademiqueService.getAll(),
          encadrantEntrepriseService.getAll(),
          isEdit && id ? stageService.getById(Number(id)) : Promise.resolve(null),
        ]);
        setEtudiants(students);
        setEntreprises(companies);
        setEncadrantsAcademiques(academic);
        setEncadrantsProfessionnels(professional);
        if (stage) setFormData(stage);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur lors du chargement du formulaire');
      } finally {
        setLoading(false);
      }
    };
    void loadForm();
  }, [id, isEdit]);

  const etudiantOptions: SelectOption[] = etudiants.map((item) => ({ label: `${item.nom} ${item.prenom || ''}`.trim(), value: item.id ?? '' }));
  const entrepriseOptions: SelectOption[] = entreprises.map((item) => ({ label: item.nom, value: item.id ?? '' }));
  const academicOptions: SelectOption[] = encadrantsAcademiques.map((item) => ({ label: item.nom, value: item.id ?? '' }));
  const professionalOptions: SelectOption[] = encadrantsProfessionnels.map((item) => ({ label: item.nom, value: item.id ?? '' }));

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (!formData.sujetPfe?.trim()) errors.sujetPfe = 'Le sujet du stage est requis.';
    if (!formData.dateDebut) errors.dateDebut = 'La date de debut est requise.';
    if (!formData.dateFin) errors.dateFin = 'La date de fin est requise.';
    if (!formData.descriptionSujet?.trim()) errors.descriptionSujet = 'La description est requise.';
    if (!formData.objectifs?.trim()) errors.objectifs = 'Les objectifs sont requis.';
    if (!formData.solution?.trim()) errors.solution = 'La solution est requise.';
    if (!formData.demarcheRealisation?.trim()) errors.demarcheRealisation = 'La demarche est requise.';
    if (!formData.outils?.trim()) errors.outils = 'Les outils sont requis.';
    if (!formData.environnement?.trim()) errors.environnement = "L'environnement est requis.";
    if (!formData.anneeUniversitaire?.trim()) errors.anneeUniversitaire = "L'annee universitaire est requise.";
    if (!formData.etudiantId) errors.etudiantId = "L'etudiant est requis.";
    if (!formData.entrepriseId) errors.entrepriseId = "L'entreprise est requise.";
    if (!formData.encadrementAcademiqueId) errors.encadrementAcademiqueId = "L'encadrant academique est requis.";
    if (!formData.encadrantEntrepriseId) errors.encadrantEntrepriseId = "L'encadrant professionnel est requis.";
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSelectChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value ? Number(value) : undefined }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!validateForm()) return;
    try {
      setSubmitting(true);
      if (isEdit && id) {
        await stageService.update({ id: Number(id), ...formData } as Stage);
      } else {
        await stageService.create(formData);
      }
      setSuccess(true);
      setTimeout(() => navigate('/stages'), 1200);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader fullScreen message="Chargement du formulaire stage..." />;

  return (
    <div className="page-container form-page form-page--wide">
      <Card title={isEdit ? 'Modifier un stage PFE' : 'Nouveau stage PFE'} subtitle="Formulaire aligne sur les champs reelement exposes par l’entite Stage Java">
        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}
        {success && <Alert type="success" message="Stage enregistre avec succes." />}
        <form onSubmit={handleSubmit} className="form">
          <div className="form-grid">
            <FormField label="Sujet du stage PFE" name="sujetPfe" value={formData.sujetPfe || ''} onChange={handleInputChange} required error={validationErrors.sujetPfe} />
            <FormField label="Annee universitaire" name="anneeUniversitaire" value={formData.anneeUniversitaire || ''} onChange={handleInputChange} required error={validationErrors.anneeUniversitaire} />
            <FormField label="Date debut" name="dateDebut" type="date" value={formData.dateDebut || ''} onChange={handleInputChange} required error={validationErrors.dateDebut} />
            <FormField label="Date fin" name="dateFin" type="date" value={formData.dateFin || ''} onChange={handleInputChange} required error={validationErrors.dateFin} />
            <SelectField label="Etudiant" name="etudiantId" value={formData.etudiantId || ''} onChange={handleSelectChange} options={etudiantOptions} required error={validationErrors.etudiantId} />
            <SelectField label="Entreprise" name="entrepriseId" value={formData.entrepriseId || ''} onChange={handleSelectChange} options={entrepriseOptions} required error={validationErrors.entrepriseId} />
            <SelectField label="Encadrant academique" name="encadrementAcademiqueId" value={formData.encadrementAcademiqueId || ''} onChange={handleSelectChange} options={academicOptions} required error={validationErrors.encadrementAcademiqueId} />
            <SelectField label="Encadrant professionnel" name="encadrantEntrepriseId" value={formData.encadrantEntrepriseId || ''} onChange={handleSelectChange} options={professionalOptions} required error={validationErrors.encadrantEntrepriseId} />
          </div>
          <FormField label="Description detaillee du sujet" name="descriptionSujet" value={formData.descriptionSujet || ''} onChange={handleInputChange} multiline rows={4} required error={validationErrors.descriptionSujet} />
          <FormField label="Objectifs du stage" name="objectifs" value={formData.objectifs || ''} onChange={handleInputChange} multiline rows={4} required error={validationErrors.objectifs} />
          <FormField label="Solution" name="solution" value={formData.solution || ''} onChange={handleInputChange} multiline rows={4} required error={validationErrors.solution} />
          <FormField label="Demarche de realisation" name="demarcheRealisation" value={formData.demarcheRealisation || ''} onChange={handleInputChange} multiline rows={4} required error={validationErrors.demarcheRealisation} />
          <div className="form-grid">
            <FormField label="Outils" name="outils" value={formData.outils || ''} onChange={handleInputChange} multiline rows={3} required error={validationErrors.outils} />
            <FormField label="Environnement" name="environnement" value={formData.environnement || ''} onChange={handleInputChange} multiline rows={3} required error={validationErrors.environnement} />
          </div>
          <div className="form-actions">
            <Button type="submit" variant="primary" loading={submitting}>{isEdit ? 'Mettre a jour le stage' : 'Creer le stage'}</Button>
            <Button type="button" variant="secondary" onClick={() => navigate('/stages')}>Annuler</Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
