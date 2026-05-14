import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import encadrantEntrepriseService from '../api/encadrantEntrepriseService';
import { Alert, Button, Card, Loader, Table } from '../components';
import type { EncadrantEntreprise } from '../types';
import '../styles/pages.css';

export const EncadrantEntrepriseListPage: React.FC = () => {
  const navigate = useNavigate();
  const [encadrants, setEncadrants] = useState<EncadrantEntreprise[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const loadEncadrants = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = searchTerm.trim() ? await encadrantEntrepriseService.search(searchTerm.trim()) : await encadrantEntrepriseService.getAll();
      setEncadrants(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadEncadrants(); }, []);

  const handleDelete = async (item: EncadrantEntreprise) => {
    if (!item.id) return;
    if (window.confirm(`Supprimer l'encadrant professionnel ${item.nom} ?`)) {
      try {
        await encadrantEntrepriseService.delete(item.id);
        setEncadrants((current) => current.filter((entry) => entry.id !== item.id));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur lors de la suppression');
      }
    }
  };

  if (loading && !encadrants.length) return <Loader fullScreen message="Chargement des encadrants professionnels..." />;

  return (
    <div className="page-container">
      <Card title="Encadrants professionnels" subtitle="Nom, email et telephone alignes sur le backend">
        <div className="page-header">
          <Link to="/encadrants-entreprises/create"><Button variant="primary">Ajouter un encadrant professionnel</Button></Link>
          <form onSubmit={(e) => { e.preventDefault(); void loadEncadrants(); }} className="search-form">
            <input type="text" placeholder="Nom, email..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="search-input" />
            <Button type="submit" variant="secondary">Rechercher</Button>
          </form>
        </div>
        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}
        <Table<EncadrantEntreprise>
          data={encadrants}
          columns={[
            { header: 'Nom', accessor: 'nom', width: '35%' },
            { header: 'Email', accessor: 'email', width: '35%' },
            { header: 'Telephone', accessor: 'telephone', width: '30%' },
          ]}
          rowActions={[{ label: 'Voir', onClick: (row) => navigate(`/encadrants-entreprises/${row.id}`), variant: 'default' }]}
          onEdit={(row) => navigate(`/encadrants-entreprises/${row.id}/edit`)}
          onDelete={handleDelete}
          loading={loading}
        />
      </Card>
    </div>
  );
};
