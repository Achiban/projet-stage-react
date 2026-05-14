import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import filiereService from '../api/filiereService';
import { Alert, Button, Card, Loader, Table } from '../components';
import type { Filiere } from '../types';
import '../styles/pages.css';

export const FiliereListPage: React.FC = () => {
  const navigate = useNavigate();
  const [filieres, setFilieres] = useState<Filiere[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const loadFilieres = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = searchTerm.trim() ? await filiereService.search(searchTerm.trim()) : await filiereService.getAll();
      setFilieres(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadFilieres(); }, []);

  const handleDelete = async (filiere: Filiere) => {
    if (!filiere.id) return;
    if (window.confirm(`Supprimer la filiere ${filiere.intitule} ?`)) {
      try {
        await filiereService.delete(filiere.id);
        setFilieres((current) => current.filter((item) => item.id !== filiere.id));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur lors de la suppression');
      }
    }
  };

  if (loading && !filieres.length) return <Loader fullScreen message="Chargement des filieres..." />;

  return (
    <div className="page-container">
      <Card title="Gestion des filieres" subtitle="Liste alignee sur les entites Spring Boot">
        <div className="page-header">
          <Link to="/filieres/create"><Button variant="primary">Ajouter une filiere</Button></Link>
          <form onSubmit={(e) => { e.preventDefault(); void loadFilieres(); }} className="search-form">
            <input type="text" placeholder="Intitule ou responsable" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="search-input" />
            <Button type="submit" variant="secondary">Rechercher</Button>
          </form>
        </div>
        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}
        <Table<Filiere>
          data={filieres}
          columns={[
            { header: 'Intitule', accessor: 'intitule', width: '40%' },
            { header: 'Responsable', accessor: (row) => row.responsable ? `${row.responsable.nom} ${row.responsable.prenom || ''}`.trim() : '-', width: '35%' },
            { header: 'Email responsable', accessor: (row) => row.responsable?.email || '-', width: '25%' },
          ]}
          rowActions={[{ label: 'Voir', onClick: (row) => navigate(`/filieres/${row.id}`), variant: 'default' }]}
          onEdit={(row) => navigate(`/filieres/${row.id}/edit`)}
          onDelete={handleDelete}
          loading={loading}
        />
      </Card>
    </div>
  );
};
