import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import stageService from '../api/stageService';
import { Button, Card } from '../components';
import type { Stage, StageDashboard } from '../types';
import '../styles/pages.css';

const emptyDashboard: StageDashboard = {
  totalStages: 0,
  stagesAffectes: 0,
  stagesEncadrementComplet: 0,
  repartitionParAnnee: [],
};

const computeFallbackDashboard = (stages: Stage[]): StageDashboard => {
  const byYear = stages.reduce<Record<string, number>>((acc, stage) => {
    const year = stage.anneeUniversitaire || 'Non renseignee';
    acc[year] = (acc[year] || 0) + 1;
    return acc;
  }, {});

  return {
    totalStages: stages.length,
    stagesAffectes: stages.filter((stage) => stage.etudiantId || stage.etudiant?.id).length,
    stagesEncadrementComplet: stages.filter(
      (stage) =>
        (stage.encadrementAcademiqueId || stage.encadrementAcademique?.id) &&
        (stage.encadrantEntrepriseId || stage.encadrantEntreprise?.id),
    ).length,
    repartitionParAnnee: Object.entries(byYear).map(([anneeUniversitaire, total]) => ({
      anneeUniversitaire,
      total,
    })),
  };
};

export const HomePage: React.FC = () => {
  const [dashboard, setDashboard] = useState<StageDashboard>(emptyDashboard);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const data = await stageService.getDashboard();
        setDashboard(data);
      } catch {
        try {
          const stages = await stageService.getAll();
          setDashboard(computeFallbackDashboard(stages));
        } catch {
          setDashboard(emptyDashboard);
        }
      }
    };

    void loadDashboard();
  }, []);

  const chartPeak = useMemo(
    () => Math.max(...dashboard.repartitionParAnnee.map((item) => item.total), 1),
    [dashboard.repartitionParAnnee],
  );

  return (
    <div className="dashboard-page">
      <section className="stats-grid">
        <article className="metric-card">
          <div>
            <p className="metric-card__label">Total des stages</p>
            <strong>{dashboard.totalStages}</strong>
            <span>Enregistrements PFE suivis</span>
          </div>
          <div className="metric-card__icon metric-card__icon--sky">▣</div>
        </article>

        <article className="metric-card">
          <div>
            <p className="metric-card__label">Stages affectes</p>
            <strong>{dashboard.stagesAffectes}</strong>
            <span>Etudiants avec sujet attribue</span>
          </div>
          <div className="metric-card__icon metric-card__icon--amber">◇</div>
        </article>

        <article className="metric-card">
          <div>
            <p className="metric-card__label">Encadrement complet</p>
            <strong>{dashboard.stagesEncadrementComplet}</strong>
            <span>Academique et professionnel renseignes</span>
          </div>
          <div className="metric-card__icon metric-card__icon--lime">◈</div>
        </article>

        <article className="metric-card">
          <div>
            <p className="metric-card__label">Annees suivies</p>
            <strong>{dashboard.repartitionParAnnee.length}</strong>
            <span>Periodes universitaires disponibles</span>
          </div>
          <div className="metric-card__icon metric-card__icon--rose">△</div>
        </article>
      </section>

      <section className="dashboard-grid">
        <article className="dashboard-panel dashboard-panel--hero">
          <div className="panel-header">
            <div>
              <h3>Repartition des stages par annee universitaire</h3>
              <p>Vue synthese pour piloter la charge, les affectations et les rapports.</p>
            </div>
          </div>

          <div className="dashboard-chart">
            {dashboard.repartitionParAnnee.length > 0 ? (
              dashboard.repartitionParAnnee.map((item) => (
                <div key={item.anneeUniversitaire} className="dashboard-bar-group">
                  <div
                    className="dashboard-bar dashboard-bar--mint"
                    style={{ height: `${Math.max((item.total / chartPeak) * 100, 10)}%` }}
                  >
                    <span>{item.total}</span>
                  </div>
                  <small>{item.anneeUniversitaire}</small>
                </div>
              ))
            ) : (
              <div className="dashboard-empty">Aucune statistique disponible pour le moment.</div>
            )}
          </div>
        </article>

        <article className="dashboard-panel dashboard-panel--aside">
          <div className="panel-header">
            <div>
              <h3>Actions rapides</h3>
              <p>Raccourcis de travail pour l’equipe pedagogique.</p>
            </div>
          </div>

          <div className="quick-actions">
            <Link to="/stages">
              <Button variant="primary">Consulter les stages</Button>
            </Link>
            <Link to="/etudiants/create">
              <Button variant="secondary">Ajouter un etudiant</Button>
            </Link>
            <Link to="/encadrements-academiques/create">
              <Button variant="secondary">Ajouter un encadrant academique</Button>
            </Link>
            <Link to="/entreprises/create">
              <Button variant="secondary">Ajouter une entreprise</Button>
            </Link>
          </div>

          <Card
            className="insight-card"
            title="Bloc recapitulatif"
            subtitle="Le tableau de bord privilegie un suivi simple et exploitable."
          >
            <div className="dashboard-mini-list">
              <div>
                <span>Affectation realisee</span>
                <strong>{dashboard.stagesAffectes}</strong>
              </div>
              <div>
                <span>Encadrement complet</span>
                <strong>{dashboard.stagesEncadrementComplet}</strong>
              </div>
              <div>
                <span>Rapports disponibles</span>
                <strong>{dashboard.totalStages}</strong>
              </div>
            </div>
          </Card>
        </article>
      </section>
    </div>
  );
};
