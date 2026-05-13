import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import encadrantEntrepriseService from '../api/encadrantEntrepriseService';
import entrepriseService from '../api/entrepriseService';
import responsableEntrepriseService from '../api/responsableEntrepriseService';
import { Alert, Button, Card, FormField, Loader, SelectField } from '../components';
import type { EncadrantEntreprise, Entreprise, ResponsableEntreprise, SelectOption } from '../types';
import '../styles/form-page.css';

const initialFormData: Partial<Entreprise> = {
  nom: '',
  adresse: '',
  telephone: '',
  email: '',
  ville: '',
  pays: '',
};

export const EntrepriseFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const [formData, setFormData] = useState<Partial<Entreprise>>(initialFormData);
  const [encadrants, setEncadrants] = useState<EncadrantEntreprise[]>([]);
  const [responsables, setResponsables] = useState<ResponsableEntreprise[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const loadForm = async () => {
      try {
        setLoading(true);
        const [encadrantData, responsableData, company] = await Promise.all([
          encadrantEntrepriseService.getAll(),
          responsableEntrepriseService.getAll(),
          isEdit && id ? entrepriseService.getById(Number(id)) : Promise.resolve(null),
        ]);
        setEncadrants(encadrantData);
        setResponsables(responsableData);
        if (company) setFormData(company);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur lors du chargement');
      } finally {
        setLoading(false);
      }
    };
    void loadForm();
  }, [id, isEdit]);

  const encadrantOptions: SelectOption[] = encadrants.map((item) => ({ label: item.nom, value: item.id ?? '' }));
  const responsableOptions: SelectOption[] = responsables.map((item) => ({ label: `${item.nom} ${item.prenom || ''}`.trim(), value: item.id ?? '' }));

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.nom?.trim()) errors.nom = "Le nom de l'entreprise est requis.";
    if (!formData.adresse?.trim()) errors.adresse = "L'adresse est requise.";
    if (!formData.telephone?.trim()) errors.telephone = 'Le telephone est requis.';
    if (!formData.email?.trim()) errors.email = "L'email est requis.";
    if (!formData.ville?.trim()) errors.ville = 'La ville est requise.';
    if (!formData.pays?.trim()) errors.pays = 'Le pays est requis.';
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleResponsableChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = responsables.find((item) => String(item.id) === event.target.value);
    setFormData((current) => ({
      ...current,
      responsableEntrepriseId: selected?.id,
      responsableEntreprise: selected,
    }));
  };

  const handleEncadrantChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = encadrants.find((item) => String(item.id) === event.target.value);
    setFormData((current) => ({
      ...current,
      encadrantEntrepriseId: selected?.id,
      encadrantEntreprise: selected,
    }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!validateForm()) return;
    try {
      setSubmitting(true);
      if (isEdit && id) {
        await entrepriseService.update({ id: Number(id), ...formData } as Entreprise);
      } else {
        await entrepriseService.create(formData);
      }
      setSuccess(true);
      setTimeout(() => navigate('/entreprises'), 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader fullScreen message="Chargement du formulaire entreprise..." />;

  return (
    <div className="page-container form-page">
      <Card title={isEdit ? 'Modifier une entreprise' : 'Ajouter une entreprise'} subtitle="Champs et relations alignes sur le backend Spring Boot">
        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}
        {success && <Alert type="success" message="Entreprise enregistree avec succes." />}
        <form onSubmit={handleSubmit} className="form">
          <div className="form-grid">
            <FormField label="Nom" name="nom" value={formData.nom || ''} onChange={handleInputChange} required error={validationErrors.nom} />
            <FormField label="Adresse" name="adresse" value={formData.adresse || ''} onChange={handleInputChange} required error={validationErrors.adresse} />
            <FormField label="Telephone" name="telephone" type="tel" value={formData.telephone || ''} onChange={handleInputChange} required error={validationErrors.telephone} />
            <FormField label="Email" name="email" type="email" value={formData.email || ''} onChange={handleInputChange} required error={validationErrors.email} />
            <FormField label="Ville" name="ville" value={formData.ville || ''} onChange={handleInputChange} required error={validationErrors.ville} />
            <FormField label="Pays" name="pays" value={formData.pays || ''} onChange={handleInputChange} required error={validationErrors.pays} />
            <SelectField label="Responsable entreprise" name="responsableEntreprise" value={formData.responsableEntrepriseId || ''} onChange={handleResponsableChange} options={responsableOptions} placeholder="Selectionner un responsable" />
            <SelectField label="Encadrant entreprise" name="encadrantEntreprise" value={formData.encadrantEntrepriseId || ''} onChange={handleEncadrantChange} options={encadrantOptions} placeholder="Selectionner un encadrant" />
          </div>
          <div className="form-actions">
            <Button type="submit" variant="primary" loading={submitting}>{isEdit ? 'Mettre a jour' : 'Creer'}</Button>
            <Button type="button" variant="secondary" onClick={() => navigate('/entreprises')}>Annuler</Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
