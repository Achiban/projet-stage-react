import React from 'react';
import { Link } from 'react-router-dom';
import { Button, Card } from '../components';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="page-container">
      <Card title="Page introuvable" subtitle="La route demandee n'existe pas ou n'est plus disponible.">
        <Link to="/">
          <Button variant="primary">Retour au tableau de bord</Button>
        </Link>
      </Card>
    </div>
  );
};
