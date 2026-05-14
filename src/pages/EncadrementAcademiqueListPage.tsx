import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import encadrementAcademiqueService from '../api/encadrementAcademiqueService';
import { Alert, Button, Card, Loader, Table } from '../components';
import type { EncadrementAcademique } from '../types';
import '../styles/pages.css';

export const EncadrementAcademiqueListPage: React.FC = () => {
  const navigate = useNavigate();
  const [encadrants, setEncadrants] = useState<EncadrementAcademique[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const loadEncadrants = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = searchTerm.trim() ? await encadrementAcademiqueService.search(searchTerm.trim()) : await encadrementAcademiqueService.getAll();
      setEncadrants(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadEncadrants(); }, []);

  const handleDelete = async (item: EncadrementAcademique) => {
    if (!item.id) return;
    if (window.confirm(`Supprimer l'encadrant academique ${item.nom} ?`)) {
      try {
        await encadrementAcademiqueService.delete(item.id);
        setEncadrants((current) => current.filter((entry) => entry.id !== item.id));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur lors de la suppression');
      }
    }
  };

  if (loading && !encadrants.length) return <Loader fullScreen message="Chargement des encadrants academiques..." />;

  return (
    <div className="page-container">
      <Card title="Encadrants academiques" subtitle="Nom et type d’encadrement reelles du backend">
        <div className="page-header">
          <Link to="/encadrements-academiques/create"><Button variant="primary">Ajouter un encadrant academique</Button></Link>
          <form onSubmit={(e) => { e.preventDefault(); void loadEncadrants(); }} className="search-form">
            <input type="text" placeholder="Nom..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="search-input" />
            <Button type="submit" variant="secondary">Rechercher</Button>
          </form>
        </div>
        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}
        <Table<EncadrementAcademique>
          data={encadrants}
          columns={[
            { header: 'Nom', accessor: 'nom', width: '60%' },
            { header: 'Type', accessor: (row) => row.typeEncadrementAcademique || '-', width: '40%' },
          ]}
          rowActions={[{ label: 'Voir', onClick: (row) => navigate(`/encadrements-academiques/${row.id}`), variant: 'default' }]}
          onEdit={(row) => navigate(`/encadrements-academiques/${row.id}/edit`)}
          onDelete={handleDelete}
          loading={loading}
        />
      </Card>
    </div>
  );
};
