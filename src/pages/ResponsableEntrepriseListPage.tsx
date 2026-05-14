import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { ResponsableEntreprise } from '../types';
import { Table, Button, Card, Alert, Loader } from '../components';
import responsableEntrepriseService from '../api/responsableEntrepriseService';
import '../styles/pages.css';

export const ResponsableEntrepriseListPage: React.FC = () => {
  const navigate = useNavigate();
  const [responsables, setResponsables] = useState<ResponsableEntreprise[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchResponsables();
  }, []);

  const fetchResponsables = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await responsableEntrepriseService.getAll();
      setResponsables(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) {
      fetchResponsables();
      return;
    }
    try {
      setLoading(true);
      const data = await responsableEntrepriseService.search(searchTerm);
      setResponsables(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la recherche');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (responsable: ResponsableEntreprise) => {
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer ${responsable.nom} ?`)) {
      try {
        if (responsable.id) {
          await responsableEntrepriseService.delete(responsable.id);
          setResponsables(responsables.filter((r) => r.id !== responsable.id));
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur lors de la suppression');
      }
    }
  };

  const handleEdit = (responsable: ResponsableEntreprise) => {
    navigate(`/responsables-entreprises/${responsable.id}/edit`);
  };

  if (loading && !responsables.length) return <Loader fullScreen message="Chargement..." />;

  return (
    <div className="page-container">
      <Card title="Gestion des Responsables Entreprises" subtitle="Liste complète">
        <div className="page-header">
          <Link to="/responsables-entreprises/create">
            <Button variant="primary">+ Ajouter</Button>
          </Link>

          <form onSubmit={handleSearch} className="search-form">
            <input
              type="text"
              placeholder="Rechercher..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <Button type="submit" variant="secondary">Rechercher</Button>
          </form>
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

        <Table<ResponsableEntreprise>
          data={responsables}
          columns={[
            { header: 'ID', accessor: 'id' },
            { header: 'Nom', accessor: 'nom', width: '20%' },
            { header: 'Email', accessor: 'email', width: '25%' },
            { header: 'Téléphone', accessor: 'telephone' },
            { header: 'Fonction', accessor: 'fonction', width: '20%' },
          ]}
          rowActions={[{ label: 'Voir', onClick: (row) => navigate(`/responsables-entreprises/${row.id}`), variant: 'default' }]}
          onEdit={handleEdit}
          onDelete={handleDelete}
          loading={loading}
        />
      </Card>
    </div>
  );
};
