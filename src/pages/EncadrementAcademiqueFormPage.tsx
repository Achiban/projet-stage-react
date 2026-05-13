import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import encadrementAcademiqueService from '../api/encadrementAcademiqueService';
import { Alert, Button, Card, FormField, Loader, SelectField } from '../components';
import type { EncadrementAcademique, SelectOption } from '../types';
import '../styles/form-page.css';

const initialFormData: Partial<EncadrementAcademique> = {
  nom: '',
  typeEncadrementAcademique: 'Département',
};

export const EncadrementAcademiqueFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const [formData, setFormData] = useState<Partial<EncadrementAcademique>>(initialFormData);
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
          const data = await encadrementAcademiqueService.getById(Number(id));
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
    if (!formData.nom?.trim()) errors.nom = "Le nom de l'encadrant est requis.";
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const typeOptions: SelectOption[] = [
    { label: 'Departement', value: 'Département' },
    { label: 'Etablissement', value: 'Établissement' },
  ];

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleTypeChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setFormData((current) => ({ ...current, typeEncadrementAcademique: event.target.value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!validateForm()) return;
    try {
      setSubmitting(true);
      if (isEdit && id) {
        await encadrementAcademiqueService.update({ id: Number(id), ...formData } as EncadrementAcademique);
      } else {
        await encadrementAcademiqueService.create(formData);
      }
      setSuccess(true);
      setTimeout(() => navigate('/encadrements-academiques'), 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader fullScreen message="Chargement du formulaire encadrant academique..." />;

  return (
    <div className="page-container form-page">
      <Card title={isEdit ? 'Modifier un encadrant academique' : 'Ajouter un encadrant academique'} subtitle="Le backend attend le nom et le type d’encadrement">
        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}
        {success && <Alert type="success" message="Encadrant academique enregistre avec succes." />}
        <form onSubmit={handleSubmit} className="form">
          <FormField label="Nom de l'encadrant academique" name="nom" value={formData.nom || ''} onChange={handleChange} required error={validationErrors.nom} />
          <SelectField label="Type d'encadrement" name="typeEncadrementAcademique" value={formData.typeEncadrementAcademique || 'Département'} onChange={handleTypeChange} options={typeOptions} />
          <div className="form-actions">
            <Button type="submit" variant="primary" loading={submitting}>{isEdit ? 'Mettre a jour' : 'Creer'}</Button>
            <Button type="button" variant="secondary" onClick={() => navigate('/encadrements-academiques')}>Annuler</Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
