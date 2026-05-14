import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import entrepriseService from '../api/entrepriseService';
import { Alert, Button, Card, DetailsSection, Loader } from '../components';
import type { Entreprise } from '../types';
import '../styles/pages.css';

export const EntrepriseDetailsPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [entreprise, setEntreprise] = useState<Entreprise | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadEntreprise = async () => {
      try {
        setLoading(true);
        setError(null);
        if (id) {
          setEntreprise(await entrepriseService.getById(Number(id)));
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erreur lors du chargement de l'entreprise");
      } finally {
        setLoading(false);
      }
    };

    void loadEntreprise();
  }, [id]);

  if (loading) {
    return <Loader fullScreen message="Chargement de l'entreprise..." />;
  }

  if (!entreprise) {
    return <div className="page-container"><Alert type="error" message={error || 'Entreprise introuvable.'} /></div>;
  }

  return (
    <div className="page-container">
      {error && <Alert type="error" message={error} onClose={() => setError(null)} />}
      <Card title={entreprise.nom} subtitle="Fiche detaillee de l'entreprise">
        <div className="details-grid">
          <DetailsSection
            title="Coordonnees"
            items={[
              { label: 'Email', value: entreprise.email },
              { label: 'Telephone', value: entreprise.telephone },
              { label: 'Adresse', value: entreprise.adresse },
              { label: 'Ville', value: entreprise.ville },
              { label: 'Pays', value: entreprise.pays },
            ]}
          />
          <DetailsSection
            title="Relations"
            items={[
              {
                label: 'Responsable',
                value:
                  entreprise.responsableEntreprise
                    ? `${entreprise.responsableEntreprise.nom} ${entreprise.responsableEntreprise.prenom || ''}`.trim()
                    : entreprise.responsableNom,
              },
              { label: 'Email responsable', value: entreprise.responsableEntreprise?.email || entreprise.responsableEmail },
              { label: 'Encadrant professionnel', value: entreprise.encadrantEntreprise?.nom },
              { label: 'Email encadrant', value: entreprise.encadrantEntreprise?.email },
            ]}
          />
        </div>
        <div className="form-actions">
          <Button type="button" variant="primary" onClick={() => navigate(`/entreprises/${entreprise.id}/edit`)}>
            Modifier
          </Button>
          <Button type="button" variant="secondary" onClick={() => navigate('/entreprises')}>
            Retour a la liste
          </Button>
        </div>
      </Card>
    </div>
  );
};
