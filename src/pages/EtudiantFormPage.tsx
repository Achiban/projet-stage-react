import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import etudiantService from '../api/etudiantService';
import filiereService from '../api/filiereService';
import { Alert, Button, Card, FormField, Loader, SelectField } from '../components';
import type { Filiere, SelectOption, Etudiant } from '../types';
import '../styles/form-page.css';

const initialFormData: Partial<Etudiant> = {
  nom: '',
  prenom: '',
  email: '',
  telephone: '',
  cne: '',
};

export const EtudiantFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);

  const [formData, setFormData] = useState<Partial<Etudiant>>(initialFormData);
  const [filieres, setFilieres] = useState<Filiere[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const loadForm = async () => {
      try {
        setLoading(true);
        const [filiereData, student] = await Promise.all([
          filiereService.getAll(),
          isEdit && id ? etudiantService.getById(Number(id)) : Promise.resolve(null),
        ]);

        setFilieres(filiereData);
        if (student) {
          setFormData({
            ...student,
            cne: student.cne || student.numeroMatricule || '',
            filiereId: student.filiereId || student.filiere?.id,
          });
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur lors du chargement');
      } finally {
        setLoading(false);
      }
    };

    void loadForm();
  }, [id, isEdit]);

  const filiereOptions: SelectOption[] = filieres.map((filiere) => ({
    label: filiere.intitule,
    value: filiere.id ?? '',
  }));

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.nom?.trim()) {
      errors.nom = 'Le nom est requis.';
    }
    if (!formData.prenom?.trim()) {
      errors.prenom = 'Le prenom est requis.';
    }
    if (!formData.email?.trim()) {
      errors.email = "L'email est requis.";
    }
    if (!formData.cne?.trim()) {
      errors.cne = 'Le CNE est requis.';
    }
    if (!formData.filiereId) {
      errors.filiereId = 'La filiere est requise.';
    }
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSelectChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setFormData((current) => ({
      ...current,
      filiereId: event.target.value ? Number(event.target.value) : undefined,
    }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setSubmitting(true);
      const payload: Partial<Etudiant> = {
        ...formData,
        numeroMatricule: formData.cne,
      };

      if (isEdit && id) {
        await etudiantService.update({ id: Number(id), ...payload } as Etudiant);
      } else {
        await etudiantService.create(payload);
      }

      setSuccess(true);
      setTimeout(() => navigate('/etudiants'), 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Loader fullScreen message="Chargement du formulaire etudiant..." />;
  }

  return (
    <div className="page-container form-page">
      <Card title={isEdit ? 'Modifier un etudiant' : 'Ajouter un etudiant'} subtitle="Informations administratives et rattachement a la filiere">
        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}
        {success && <Alert type="success" message="Etudiant enregistre avec succes." />}

        <form onSubmit={handleSubmit} className="form">
          <div className="form-grid">
            <FormField label="Nom" name="nom" value={formData.nom || ''} onChange={handleInputChange} required error={validationErrors.nom} />
            <FormField label="Prenom" name="prenom" value={formData.prenom || ''} onChange={handleInputChange} required error={validationErrors.prenom} />
            <FormField label="Email" name="email" type="email" value={formData.email || ''} onChange={handleInputChange} required error={validationErrors.email} />
            <FormField label="Telephone" name="telephone" type="tel" value={formData.telephone || ''} onChange={handleInputChange} />
            <FormField label="CNE" name="cne" value={formData.cne || ''} onChange={handleInputChange} required error={validationErrors.cne} />
            <SelectField
              label="Filiere"
              name="filiereId"
              value={formData.filiereId || ''}
              onChange={handleSelectChange}
              options={filiereOptions}
              required
              error={validationErrors.filiereId}
            />
          </div>

          <div className="form-actions">
            <Button type="submit" variant="primary" loading={submitting}>
              {isEdit ? 'Mettre a jour' : 'Creer'}
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate('/etudiants')}>
              Annuler
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
