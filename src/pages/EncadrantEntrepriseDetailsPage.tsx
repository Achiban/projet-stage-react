import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import encadrantEntrepriseService from '../api/encadrantEntrepriseService';
import { Alert, Button, Card, DetailsSection, Loader } from '../components';
import type { EncadrantEntreprise } from '../types';
import '../styles/pages.css';

export const EncadrantEntrepriseDetailsPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [encadrant, setEncadrant] = useState<EncadrantEntreprise | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadEncadrant = async () => {
      try {
        setLoading(true);
        setError(null);
        if (id) {
          setEncadrant(await encadrantEntrepriseService.getById(Number(id)));
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erreur lors du chargement de l'encadrant");
      } finally {
        setLoading(false);
      }
    };

    void loadEncadrant();
  }, [id]);

  if (loading) {
    return <Loader fullScreen message="Chargement de l'encadrant professionnel..." />;
  }

  if (!encadrant) {
    return <div className="page-container"><Alert type="error" message={error || 'Encadrant introuvable.'} /></div>;
  }

  return (
    <div className="page-container">
      <Card title={encadrant.nom} subtitle="Detail de l'encadrant professionnel">
        <div className="details-grid">
          <DetailsSection
            title="Coordonnees"
            items={[
              { label: 'Nom', value: encadrant.nom },
              { label: 'Prenom', value: encadrant.prenom },
              { label: 'Email', value: encadrant.email },
              { label: 'Telephone', value: encadrant.telephone },
              { label: 'Fonction', value: encadrant.fonction },
            ]}
          />
          <DetailsSection
            title="Entreprise"
            items={[
              { label: 'Entreprise', value: encadrant.entreprise?.nom },
              { label: "Identifiant entreprise", value: encadrant.entrepriseId },
            ]}
          />
        </div>
        <div className="form-actions">
          <Button type="button" variant="primary" onClick={() => navigate(`/encadrants-entreprises/${encadrant.id}/edit`)}>
            Modifier
          </Button>
          <Button type="button" variant="secondary" onClick={() => navigate('/encadrants-entreprises')}>
            Retour a la liste
          </Button>
        </div>
      </Card>
    </div>
  );
};
