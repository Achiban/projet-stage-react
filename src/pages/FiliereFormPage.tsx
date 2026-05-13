import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import filiereService from '../api/filiereService';
import responsableFiliereService from '../api/responsableFiliereService';
import { Alert, Button, Card, FormField, Loader, SelectField } from '../components';
import type { Filiere, ResponsableFiliere, SelectOption } from '../types';
import '../styles/form-page.css';

const initialFormData: Partial<Filiere> = {
  intitule: '',
};

export const FiliereFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const [formData, setFormData] = useState<Partial<Filiere>>(initialFormData);
  const [responsables, setResponsables] = useState<ResponsableFiliere[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const loadForm = async () => {
      try {
        setLoading(true);
        const [responsableData, filiere] = await Promise.all([
          responsableFiliereService.getAll(),
          isEdit && id ? filiereService.getById(Number(id)) : Promise.resolve(null),
        ]);
        setResponsables(responsableData);
        if (filiere) {
          setFormData(filiere);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur lors du chargement');
      } finally {
        setLoading(false);
      }
    };
    void loadForm();
  }, [id, isEdit]);

  const responsableOptions: SelectOption[] = responsables.map((responsable) => ({
    label: `${responsable.nom} ${responsable.prenom || ''}`.trim(),
    value: responsable.id ?? '',
  }));

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.intitule?.trim()) {
      errors.intitule = "L'intitule est requis.";
    }
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleResponsableChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = responsables.find((item) => String(item.id) === event.target.value);
    setFormData((current) => ({ ...current, responsable: selected }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!validateForm()) return;
    try {
      setSubmitting(true);
      if (isEdit && id) {
        await filiereService.update({ id: Number(id), ...formData } as Filiere);
      } else {
        await filiereService.create(formData);
      }
      setSuccess(true);
      setTimeout(() => navigate('/filieres'), 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader fullScreen message="Chargement du formulaire filiere..." />;

  return (
    <div className="page-container form-page">
      <Card title={isEdit ? 'Modifier une filiere' : 'Ajouter une filiere'} subtitle="Le backend prend en charge l’intitule et le responsable de filiere">
        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}
        {success && <Alert type="success" message="Filiere enregistree avec succes." />}
        <form onSubmit={handleSubmit} className="form">
          <FormField label="Intitule" name="intitule" value={formData.intitule || ''} onChange={handleChange} required error={validationErrors.intitule} />
          <SelectField
            label="Responsable de filiere"
            name="responsable"
            value={formData.responsable?.id || ''}
            onChange={handleResponsableChange}
            options={responsableOptions}
            placeholder="Selectionner un responsable"
          />
          <div className="form-actions">
            <Button type="submit" variant="primary" loading={submitting}>{isEdit ? 'Mettre a jour' : 'Creer'}</Button>
            <Button type="button" variant="secondary" onClick={() => navigate('/filieres')}>Annuler</Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
