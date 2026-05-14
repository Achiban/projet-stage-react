import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import etudiantService from '../api/etudiantService';
import { Alert, Button, Card, DetailsSection, Loader } from '../components';
import type { Etudiant } from '../types';
import '../styles/pages.css';

export const EtudiantDetailsPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [etudiant, setEtudiant] = useState<Etudiant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadEtudiant = async () => {
      try {
        setLoading(true);
        setError(null);
        if (id) {
          setEtudiant(await etudiantService.getById(Number(id)));
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erreur lors du chargement de l'etudiant");
      } finally {
        setLoading(false);
      }
    };

    void loadEtudiant();
  }, [id]);

  if (loading) {
    return <Loader fullScreen message="Chargement de l'etudiant..." />;
  }

  if (!etudiant) {
    return <div className="page-container"><Alert type="error" message={error || 'Etudiant introuvable.'} /></div>;
  }

  return (
    <div className="page-container">
      <Card
        title={`${etudiant.nom} ${etudiant.prenom || ''}`.trim()}
        subtitle="Detail de l'etudiant"
      >
        <div className="details-grid">
          <DetailsSection
            title="Informations personnelles"
            items={[
              { label: 'Nom', value: etudiant.nom },
              { label: 'Prenom', value: etudiant.prenom },
              { label: 'Email', value: etudiant.email },
              { label: 'Telephone', value: etudiant.telephone },
            ]}
          />
          <DetailsSection
            title="Informations academiques"
            items={[
              { label: 'CNE', value: etudiant.cne || etudiant.numeroMatricule },
              { label: 'Numero matricule', value: etudiant.numeroMatricule },
              { label: 'Filiere', value: etudiant.filiere?.intitule },
              {
                label: 'Responsable de filiere',
                value: etudiant.filiere?.responsable
                  ? `${etudiant.filiere.responsable.nom} ${etudiant.filiere.responsable.prenom || ''}`.trim()
                  : undefined,
              },
            ]}
          />
        </div>
        <div className="form-actions">
          <Button type="button" variant="primary" onClick={() => navigate(`/etudiants/${etudiant.id}/edit`)}>
            Modifier
          </Button>
          <Button type="button" variant="secondary" onClick={() => navigate('/etudiants')}>
            Retour a la liste
          </Button>
        </div>
      </Card>
    </div>
  );
};
