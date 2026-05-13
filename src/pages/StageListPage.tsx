import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import filiereService from '../api/filiereService';
import stageService from '../api/stageService';
import { Alert, Button, Card, Loader, SelectField, Table } from '../components';
import type { Filiere, SelectOption, Stage } from '../types';
import '../styles/pages.css';

const getStageTitle = (stage: Stage): string => stage.sujetPfe || stage.titre || 'Sans sujet';

export const StageListPage: React.FC = () => {
  const navigate = useNavigate();
  const [stages, setStages] = useState<Stage[]>([]);
  const [filieres, setFilieres] = useState<Filiere[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFiliere, setSelectedFiliere] = useState('');
  const [selectedYear, setSelectedYear] = useState('');

  const filiereOptions: SelectOption[] = useMemo(() => filieres.map((f) => ({ label: f.intitule, value: f.id ?? '' })), [filieres]);
  const yearOptions: SelectOption[] = useMemo(() => Array.from(new Set(stages.map((s) => s.anneeUniversitaire).filter(Boolean) as string[])).map((v) => ({ label: v, value: v })), [stages]);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [stageData, filiereData] = await Promise.all([stageService.getAll(), filiereService.getAll()]);
      setStages(stageData);
      setFilieres(filiereData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadInitialData(); }, []);

  const applyFilters = async (event?: React.FormEvent) => {
    event?.preventDefault();
    try {
      setLoading(true);
      setError(null);
      let data: Stage[];
      if (searchTerm.trim()) {
        data = await stageService.search(searchTerm.trim());
      } else if (selectedFiliere || selectedYear) {
        data = await stageService.filter({ filiereId: selectedFiliere ? Number(selectedFiliere) : undefined, anneeUniversitaire: selectedYear || undefined });
      } else {
        data = await stageService.getAll();
      }
      const filtered = data.filter((stage) => {
        const matchesFiliere = !selectedFiliere || String(stage.etudiant?.filiereId || stage.etudiant?.filiere?.id || '') === selectedFiliere;
        const matchesYear = !selectedYear || stage.anneeUniversitaire === selectedYear;
        return matchesFiliere && matchesYear;
      });
      setStages(filtered);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du filtrage');
    } finally {
      setLoading(false);
    }
  };

  const resetFilters = async () => {
    setSearchTerm('');
    setSelectedFiliere('');
    setSelectedYear('');
    await loadInitialData();
  };

  const handleDelete = async (stage: Stage) => {
    if (!stage.id) return;
    if (window.confirm(`Supprimer le stage "${getStageTitle(stage)}" ?`)) {
      try {
        await stageService.delete(stage.id);
        setStages((current) => current.filter((item) => item.id !== stage.id));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur lors de la suppression');
      }
    }
  };

  const handleDownloadPdf = async (stage: Stage) => {
    if (!stage.id) return;
    try {
      const response = await stageService.downloadReport(stage.id);
      const url = window.URL.createObjectURL(response.data);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `rapport-stage-${stage.id}.pdf`;
      anchor.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la generation du rapport PDF');
    }
  };

  if (loading && !stages.length && !error) return <Loader fullScreen message="Chargement des stages..." />;

  return (
    <div className="page-container">
      <Card title="Liste des stages PFE" subtitle="Recherche, filtres et rapport PDF">
        <div className="page-header">
          <Link to="/stages/create"><Button variant="primary">Ajouter un stage</Button></Link>
        </div>
        <form onSubmit={applyFilters} className="filters-panel">
          <div className="filters-panel__grid">
            <div className="form-group">
              <label htmlFor="searchTerm" className="form-label">Mot-cle</label>
              <input id="searchTerm" type="text" placeholder="Sujet, etudiant, entreprise..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="search-input" />
            </div>
            <SelectField label="Filiere" name="filiere" value={selectedFiliere} onChange={(e) => setSelectedFiliere(e.target.value)} options={filiereOptions} placeholder="Toutes les filieres" />
            <SelectField label="Annee universitaire" name="anneeUniversitaire" value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)} options={yearOptions} placeholder="Toutes les annees" />
          </div>
          <div className="form-actions">
            <Button type="submit" variant="primary">Appliquer</Button>
            <Button type="button" variant="secondary" onClick={() => void resetFilters()}>Reinitialiser</Button>
          </div>
        </form>
        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}
        <Table<Stage>
          data={stages}
          columns={[
            { header: 'Sujet', accessor: (stage) => getStageTitle(stage), width: '22%' },
            { header: 'Etudiant', accessor: (stage) => stage.etudiant ? `${stage.etudiant.nom} ${stage.etudiant.prenom || ''}`.trim() : '-', width: '16%' },
            { header: 'Filiere', accessor: (stage) => stage.etudiant?.filiere?.intitule || '-', width: '14%' },
            { header: 'Entreprise', accessor: (stage) => stage.entreprise?.nom || '-', width: '14%' },
            { header: 'Annee', accessor: (stage) => stage.anneeUniversitaire || '-', width: '12%' },
            { header: 'Encadrants', accessor: (stage) => <div className="table-stack"><span>{stage.encadrementAcademique?.nom || 'Acad. non renseigne'}</span><span>{stage.encadrantEntreprise?.nom || 'Pro. non renseigne'}</span></div>, width: '22%' },
          ]}
          rowActions={[
            { label: 'Voir', onClick: (stage) => navigate(`/stages/${stage.id}`), variant: 'default' },
            { label: 'PDF', onClick: handleDownloadPdf, variant: 'success' },
          ]}
          onEdit={(stage) => navigate(`/stages/${stage.id}/edit`)}
          onDelete={handleDelete}
          loading={loading}
        />
      </Card>
    </div>
  );
};
