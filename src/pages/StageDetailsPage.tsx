import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import stageService from '../api/stageService';
import { Alert, Button, Card, Loader } from '../components';
import type { Stage } from '../types';
import '../styles/pages.css';

const stageTitle = (stage: Stage): string => stage.sujetPfe || stage.titre || 'Stage PFE';

export const StageDetailsPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [stage, setStage] = useState<Stage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadStage = async () => {
      try {
        setLoading(true);
        setError(null);
        if (id) setStage(await stageService.getById(Number(id)));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur lors du chargement du stage');
      } finally {
        setLoading(false);
      }
    };
    void loadStage();
  }, [id]);

  if (loading) return <Loader fullScreen message="Chargement du stage..." />;
  if (!stage) return <div className="page-container"><Alert type="error" message={error || 'Stage introuvable.'} /></div>;

  return (
    <div className="page-container">
      {error && <Alert type="error" message={error} onClose={() => setError(null)} />}
      <Card title={stageTitle(stage)} subtitle={stage.anneeUniversitaire || 'Annee universitaire non renseignee'}>
        <div className="details-grid">
          <section className="details-section">
            <h4>Informations sur le stage</h4>
            <p><strong>Periode :</strong> {stage.dateDebut || '-'} au {stage.dateFin || '-'}</p>
            <p><strong>Description :</strong> {stage.descriptionSujet || stage.description || '-'}</p>
            <p><strong>Objectifs :</strong> {stage.objectifs || '-'}</p>
            <p><strong>Solution :</strong> {stage.solution || '-'}</p>
            <p><strong>Demarche :</strong> {stage.demarcheRealisation || '-'}</p>
            <p><strong>Outils :</strong> {stage.outils || '-'}</p>
            <p><strong>Environnement :</strong> {stage.environnement || '-'}</p>
          </section>
          <section className="details-section">
            <h4>Etudiant et filiere</h4>
            <p><strong>Etudiant :</strong> {stage.etudiant ? `${stage.etudiant.nom} ${stage.etudiant.prenom || ''}` : '-'}</p>
            <p><strong>Email :</strong> {stage.etudiant?.email || '-'}</p>
            <p><strong>CNE :</strong> {stage.etudiant?.cne || stage.etudiant?.numeroMatricule || '-'}</p>
            <p><strong>Telephone :</strong> {stage.etudiant?.telephone || '-'}</p>
            <p><strong>Filiere :</strong> {stage.etudiant?.filiere?.intitule || '-'}</p>
          </section>
          <section className="details-section">
            <h4>Entreprise d’accueil</h4>
            <p><strong>Entreprise :</strong> {stage.entreprise?.nom || '-'}</p>
            <p><strong>Adresse :</strong> {stage.entreprise?.adresse || '-'}</p>
            <p><strong>Lieu :</strong> {[stage.entreprise?.ville, stage.entreprise?.pays].filter(Boolean).join(', ') || '-'}</p>
            <p><strong>Telephone :</strong> {stage.entreprise?.telephone || '-'}</p>
            <p><strong>Email :</strong> {stage.entreprise?.email || '-'}</p>
          </section>
          <section className="details-section">
            <h4>Encadrement</h4>
            <p><strong>Academique :</strong> {stage.encadrementAcademique?.nom || '-'}</p>
            <p><strong>Type :</strong> {stage.encadrementAcademique?.typeEncadrementAcademique || '-'}</p>
            <p><strong>Professionnel :</strong> {stage.encadrantEntreprise?.nom || '-'}</p>
            <p><strong>Email :</strong> {stage.encadrantEntreprise?.email || '-'}</p>
            <p><strong>Telephone :</strong> {stage.encadrantEntreprise?.telephone || '-'}</p>
          </section>
        </div>
        <div className="form-actions">
          <Button type="button" variant="primary" onClick={() => navigate(`/stages/${stage.id}/edit`)}>Modifier</Button>
          <Button type="button" variant="secondary" onClick={() => navigate('/stages')}>Retour a la liste</Button>
        </div>
      </Card>
    </div>
  );
};
