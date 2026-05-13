import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import encadrantEntrepriseService from '../api/encadrantEntrepriseService';
import { Alert, Button, Card, FormField, Loader } from '../components';
import type { EncadrantEntreprise } from '../types';
import '../styles/form-page.css';

const initialFormData: Partial<EncadrantEntreprise> = {
  nom: '',
  email: '',
  telephone: '',
};

export const EncadrantEntrepriseFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const [formData, setFormData] = useState<Partial<EncadrantEntreprise>>(initialFormData);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const loadForm = async () => {
      try {
        setLoading(true);
        if (isEdit && id) {
          const data = await encadrantEntrepriseService.getById(Number(id));
          setFormData(data);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur lors du chargement');
      } finally {
        setLoading(false);
      }
    };
    void loadForm();
  }, [id, isEdit]);

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.nom?.trim()) errors.nom = 'Le nom est requis.';
    if (!formData.email?.trim()) errors.email = "L'email est requis.";
    if (!formData.telephone?.trim()) errors.telephone = 'Le telephone est requis.';
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!validateForm()) return;
    try {
      setSubmitting(true);
      if (isEdit && id) {
        await encadrantEntrepriseService.update({ id: Number(id), ...formData } as EncadrantEntreprise);
      } else {
        await encadrantEntrepriseService.create(formData);
      }
      setSuccess(true);
      setTimeout(() => navigate('/encadrants-entreprises'), 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader fullScreen message="Chargement du formulaire encadrant professionnel..." />;

  return (
    <div className="page-container form-page">
      <Card title={isEdit ? 'Modifier un encadrant professionnel' : 'Ajouter un encadrant professionnel'} subtitle="Le backend attend nom, email et telephone">
        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}
        {success && <Alert type="success" message="Encadrant professionnel enregistre avec succes." />}
        <form onSubmit={handleSubmit} className="form">
          <div className="form-grid">
            <FormField label="Nom" name="nom" value={formData.nom || ''} onChange={handleChange} required error={validationErrors.nom} />
            <FormField label="Email" name="email" type="email" value={formData.email || ''} onChange={handleChange} required error={validationErrors.email} />
            <FormField label="Telephone" name="telephone" type="tel" value={formData.telephone || ''} onChange={handleChange} required error={validationErrors.telephone} />
          </div>
          <div className="form-actions">
            <Button type="submit" variant="primary" loading={submitting}>{isEdit ? 'Mettre a jour' : 'Creer'}</Button>
            <Button type="button" variant="secondary" onClick={() => navigate('/encadrants-entreprises')}>Annuler</Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
