import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import responsableFiliereService from '../api/responsableFiliereService';
import { Alert, Button, Card, DetailsSection, Loader } from '../components';
import type { ResponsableFiliere } from '../types';
import '../styles/pages.css';

export const ResponsableFiliereDetailsPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [responsable, setResponsable] = useState<ResponsableFiliere | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadResponsable = async () => {
      try {
        setLoading(true);
        setError(null);
        if (id) {
          setResponsable(await responsableFiliereService.getById(Number(id)));
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur lors du chargement du responsable');
      } finally {
        setLoading(false);
      }
    };

    void loadResponsable();
  }, [id]);

  if (loading) {
    return <Loader fullScreen message="Chargement du responsable de filiere..." />;
  }

  if (!responsable) {
    return <div className="page-container"><Alert type="error" message={error || 'Responsable introuvable.'} /></div>;
  }

  return (
    <div className="page-container">
      <Card title={`${responsable.nom} ${responsable.prenom || ''}`.trim()} subtitle="Detail du responsable de filiere">
        <div className="details-grid">
          <DetailsSection
            title="Informations"
            items={[
              { label: 'Nom', value: responsable.nom },
              { label: 'Prenom', value: responsable.prenom },
              { label: 'Email', value: responsable.email },
              { label: 'Telephone', value: responsable.telephone },
              { label: 'Fonction', value: responsable.fonction },
              { label: 'Grade', value: responsable.grade },
            ]}
          />
        </div>
        <div className="form-actions">
          <Button type="button" variant="primary" onClick={() => navigate(`/responsables-filieres/${responsable.id}/edit`)}>
            Modifier
          </Button>
          <Button type="button" variant="secondary" onClick={() => navigate('/responsables-filieres')}>
            Retour a la liste
          </Button>
        </div>
      </Card>
    </div>
  );
};
