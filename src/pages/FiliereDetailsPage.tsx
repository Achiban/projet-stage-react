import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import filiereService from '../api/filiereService';
import { Alert, Button, Card, DetailsSection, Loader } from '../components';
import type { Filiere } from '../types';
import '../styles/pages.css';

export const FiliereDetailsPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [filiere, setFiliere] = useState<Filiere | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadFiliere = async () => {
      try {
        setLoading(true);
        setError(null);
        if (id) {
          setFiliere(await filiereService.getById(Number(id)));
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur lors du chargement de la filiere');
      } finally {
        setLoading(false);
      }
    };

    void loadFiliere();
  }, [id]);

  if (loading) {
    return <Loader fullScreen message="Chargement de la filiere..." />;
  }

  if (!filiere) {
    return <div className="page-container"><Alert type="error" message={error || 'Filiere introuvable.'} /></div>;
  }

  return (
    <div className="page-container">
      <Card title={filiere.intitule} subtitle="Detail de la filiere">
        <div className="details-grid">
          <DetailsSection
            title="Informations generales"
            items={[
              { label: 'Intitule', value: filiere.intitule },
              { label: 'Description', value: filiere.description },
              { label: 'Niveau', value: filiere.niveau },
              { label: 'Annee universitaire', value: filiere.anneeUniversitaire },
            ]}
          />
          <DetailsSection
            title="Responsable de filiere"
            items={[
              {
                label: 'Nom complet',
                value: filiere.responsable
                  ? `${filiere.responsable.nom} ${filiere.responsable.prenom || ''}`.trim()
                  : undefined,
              },
              { label: 'Email', value: filiere.responsable?.email },
              { label: 'Telephone', value: filiere.responsable?.telephone },
              { label: 'Grade', value: filiere.responsable?.grade },
            ]}
          />
        </div>
        <div className="form-actions">
          <Button type="button" variant="primary" onClick={() => navigate(`/filieres/${filiere.id}/edit`)}>
            Modifier
          </Button>
          <Button type="button" variant="secondary" onClick={() => navigate('/filieres')}>
            Retour a la liste
          </Button>
        </div>
      </Card>
    </div>
  );
};
