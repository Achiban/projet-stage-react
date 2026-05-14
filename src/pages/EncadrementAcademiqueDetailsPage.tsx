import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import encadrementAcademiqueService from '../api/encadrementAcademiqueService';
import { Alert, Button, Card, DetailsSection, Loader } from '../components';
import type { EncadrementAcademique } from '../types';
import '../styles/pages.css';

export const EncadrementAcademiqueDetailsPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [encadrement, setEncadrement] = useState<EncadrementAcademique | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadEncadrement = async () => {
      try {
        setLoading(true);
        setError(null);
        if (id) {
          setEncadrement(await encadrementAcademiqueService.getById(Number(id)));
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erreur lors du chargement de l'encadrement");
      } finally {
        setLoading(false);
      }
    };

    void loadEncadrement();
  }, [id]);

  if (loading) {
    return <Loader fullScreen message="Chargement de l'encadrement academique..." />;
  }

  if (!encadrement) {
    return <div className="page-container"><Alert type="error" message={error || 'Encadrement introuvable.'} /></div>;
  }

  return (
    <div className="page-container">
      <Card title={encadrement.nom} subtitle="Detail de l'encadrement academique">
        <div className="details-grid">
          <DetailsSection
            title="Informations principales"
            items={[
              { label: 'Nom', value: encadrement.nom },
              { label: 'Prenom', value: encadrement.prenom },
              { label: 'Type', value: encadrement.typeEncadrementAcademique },
              { label: 'Grade', value: encadrement.grade },
              { label: 'Email', value: encadrement.email },
              { label: 'Telephone', value: encadrement.telephone },
            ]}
          />
          <DetailsSection
            title="Rattachement"
            items={[
              { label: 'Specialite', value: encadrement.specialite },
              { label: 'Departement', value: encadrement.departement },
              { label: 'Etablissement', value: encadrement.etablissement },
              { label: 'Filiere id', value: encadrement.filiereId },
            ]}
          />
        </div>
        <div className="form-actions">
          <Button type="button" variant="primary" onClick={() => navigate(`/encadrements-academiques/${encadrement.id}/edit`)}>
            Modifier
          </Button>
          <Button type="button" variant="secondary" onClick={() => navigate('/encadrements-academiques')}>
            Retour a la liste
          </Button>
        </div>
      </Card>
    </div>
  );
};
