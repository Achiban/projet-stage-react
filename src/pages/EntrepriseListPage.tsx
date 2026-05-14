import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import entrepriseService from '../api/entrepriseService';
import { Alert, Button, Card, Loader, Table } from '../components';
import type { Entreprise } from '../types';
import '../styles/pages.css';

export const EntrepriseListPage: React.FC = () => {
  const navigate = useNavigate();
  const [entreprises, setEntreprises] = useState<Entreprise[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const loadEntreprises = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = searchTerm.trim() ? await entrepriseService.search(searchTerm.trim()) : await entrepriseService.getAll();
      setEntreprises(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadEntreprises(); }, []);

  const handleDelete = async (entreprise: Entreprise) => {
    if (!entreprise.id) return;
    if (window.confirm(`Supprimer l'entreprise ${entreprise.nom} ?`)) {
      try {
        await entrepriseService.delete(entreprise.id);
        setEntreprises((current) => current.filter((item) => item.id !== entreprise.id));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur lors de la suppression');
      }
    }
  };

  if (loading && !entreprises.length) return <Loader fullScreen message="Chargement des entreprises..." />;

  return (
    <div className="page-container">
      <Card title="Gestion des entreprises" subtitle="Coordonnees, lieu, responsable et encadrant">
        <div className="page-header">
          <Link to="/entreprises/create"><Button variant="primary">Ajouter une entreprise</Button></Link>
          <form onSubmit={(e) => { e.preventDefault(); void loadEntreprises(); }} className="search-form">
            <input type="text" placeholder="Nom, ville, pays ou email" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="search-input" />
            <Button type="submit" variant="secondary">Rechercher</Button>
          </form>
        </div>
        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}
        <Table<Entreprise>
          data={entreprises}
          columns={[
            { header: 'Entreprise', accessor: 'nom', width: '18%' },
            { header: 'Coordonnees', accessor: (row) => `${row.email || '-'} / ${row.telephone || '-'}`, width: '22%' },
            { header: 'Adresse', accessor: 'adresse', width: '18%' },
            { header: 'Lieu', accessor: (row) => [row.ville, row.pays].filter(Boolean).join(', ') || '-', width: '16%' },
            { header: 'Responsable', accessor: (row) => row.responsableEntreprise?.email || '-', width: '14%' },
            { header: 'Encadrant', accessor: (row) => row.encadrantEntreprise?.email || '-', width: '12%' },
          ]}
          rowActions={[{ label: 'Voir', onClick: (row) => navigate(`/entreprises/${row.id}`), variant: 'default' }]}
          onEdit={(row) => navigate(`/entreprises/${row.id}/edit`)}
          onDelete={handleDelete}
          loading={loading}
        />
      </Card>
    </div>
  );
};
