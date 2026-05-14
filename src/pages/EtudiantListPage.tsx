import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import etudiantService from '../api/etudiantService';
import { Alert, Button, Card, Loader, Table } from '../components';
import type { Etudiant } from '../types';
import '../styles/pages.css';

export const EtudiantListPage: React.FC = () => {
  const navigate = useNavigate();
  const [etudiants, setEtudiants] = useState<Etudiant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const loadEtudiants = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = searchTerm.trim()
        ? await etudiantService.search(searchTerm.trim())
        : await etudiantService.getAll();
      setEtudiants(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadEtudiants();
  }, []);

  const handleDelete = async (etudiant: Etudiant) => {
    if (!etudiant.id) {
      return;
    }

    if (window.confirm(`Supprimer l'etudiant ${etudiant.nom} ${etudiant.prenom || ''} ?`)) {
      try {
        await etudiantService.delete(etudiant.id);
        setEtudiants((current) => current.filter((item) => item.id !== etudiant.id));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur lors de la suppression');
      }
    }
  };

  if (loading && !etudiants.length) {
    return <Loader fullScreen message="Chargement des etudiants..." />;
  }

  return (
    <div className="page-container">
      <Card title="Gestion des etudiants" subtitle="Annuaire et affectation des sujets PFE">
        <div className="page-header">
          <Link to="/etudiants/create">
            <Button variant="primary">Ajouter un etudiant</Button>
          </Link>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              void loadEtudiants();
            }}
            className="search-form"
          >
            <input
              type="text"
              placeholder="Nom, prenom, CNE ou email"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              className="search-input"
            />
            <Button type="submit" variant="secondary">Rechercher</Button>
          </form>
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

        <Table<Etudiant>
          data={etudiants}
          columns={[
            { header: 'Nom complet', accessor: (row) => `${row.nom} ${row.prenom || ''}`.trim(), width: '24%' },
            { header: 'Email', accessor: 'email', width: '20%' },
            { header: 'CNE', accessor: (row) => row.cne || row.numeroMatricule || '-', width: '14%' },
            { header: 'Telephone', accessor: 'telephone', width: '14%' },
            { header: 'Filiere', accessor: (row) => row.filiere?.intitule || '-', width: '18%' },
          ]}
          rowActions={[{ label: 'Voir', onClick: (row) => navigate(`/etudiants/${row.id}`), variant: 'default' }]}
          onEdit={(row) => navigate(`/etudiants/${row.id}/edit`)}
          onDelete={handleDelete}
          loading={loading}
        />
      </Card>
    </div>
  );
};
