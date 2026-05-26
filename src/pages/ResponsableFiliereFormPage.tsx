import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { ResponsableFiliere } from '../types';
import { Card, FormField, Button, Alert, Loader } from '../components';
import responsableFiliereService from '../api/responsableFiliereService';
import '../styles/form-page.css';

export const ResponsableFiliereFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;

  const [formData, setFormData] = useState<Partial<ResponsableFiliere>>({
    nom: '',
    prenom: '',
    grade: '',
    email: '',
    telephone: '',
  });

  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isEdit && id) {
      fetchResponsable(parseInt(id, 10));
    }
  }, [id, isEdit]);

  const fetchResponsable = async (responsableId: number) => {
    try {
      setLoading(true);
      const data = await responsableFiliereService.getById(responsableId);
      setFormData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.nom?.trim()) {
      errors.nom = 'Le nom est requis';
    }
    if (!formData.prenom?.trim()) {
      errors.prenom = 'Le prenom est requis';
    }
    if (!formData.grade?.trim()) {
      errors.grade = 'Le grade est requis';
    }
    if (!formData.email?.trim()) {
      errors.email = "L'email est requis";
    }
    if (!formData.telephone?.trim()) {
      errors.telephone = 'Le telephone est requis';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (validationErrors[name]) {
      setValidationErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      if (isEdit && id) {
        await responsableFiliereService.update({
          id: parseInt(id, 10),
          ...formData,
        } as ResponsableFiliere);
        setSuccess(true);
        setTimeout(() => navigate('/responsables-filieres'), 1500);
      } else {
        await responsableFiliereService.create(formData);
        setSuccess(true);
        setTimeout(() => navigate('/responsables-filieres'), 1500);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader fullScreen message="Chargement..." />;

  return (
    <div className="page-container">
      <Card title={isEdit ? 'Éditer' : 'Créer'}>
        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}
        {success && (
          <Alert type="success" message={isEdit ? 'Mise à jour !' : 'Créé !'} />
        )}

        <form onSubmit={handleSubmit} className="form">
          <FormField
            label="Nom"
            name="nom"
            value={formData.nom || ''}
            onChange={handleChange}
            placeholder="Nom"
            required
            error={validationErrors.nom}
          />

          <FormField
            label="Prénom"
            name="prenom"
            value={formData.prenom || ''}
            onChange={handleChange}
            placeholder="Prénom"
            required
            error={validationErrors.prenom}
          />

          <FormField
            label="Grade"
            name="grade"
            value={formData.grade || ''}
            onChange={handleChange}
            placeholder="Grade"
            required
            error={validationErrors.grade}
          />

          <FormField
            label="Email"
            name="email"
            type="email"
            value={formData.email || ''}
            onChange={handleChange}
            placeholder="Email"
            required
            error={validationErrors.email}
          />

          <FormField
            label="Téléphone"
            name="telephone"
            type="tel"
            value={formData.telephone || ''}
            onChange={handleChange}
            placeholder="Téléphone"
            required
            error={validationErrors.telephone}
          />

          <div className="form-actions">
            <Button type="submit" variant="primary" loading={submitting}>
              {isEdit ? 'Mettre à jour' : 'Créer'}
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate('/responsables-filieres')}>
              Annuler
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
