import React from 'react';
import { BrowserRouter as Router, NavLink, Route, Routes } from 'react-router-dom';
import {
  EncadrantEntrepriseDetailsPage,
  EncadrantEntrepriseFormPage,
  EncadrantEntrepriseListPage,
  EncadrementAcademiqueDetailsPage,
  EncadrementAcademiqueFormPage,
  EncadrementAcademiqueListPage,
  EntrepriseDetailsPage,
  EntrepriseFormPage,
  EntrepriseListPage,
  EtudiantDetailsPage,
  EtudiantFormPage,
  EtudiantListPage,
  FiliereDetailsPage,
  FiliereFormPage,
  FiliereListPage,
  NotFoundPage,
  ResponsableEntrepriseDetailsPage,
  ResponsableEntrepriseFormPage,
  ResponsableEntrepriseListPage,
  ResponsableFiliereDetailsPage,
  ResponsableFiliereFormPage,
  ResponsableFiliereListPage,
  StageDetailsPage,
  StageFormPage,
  StageListPage,
} from '../pages';
import { HomePage } from '../pages/HomePage';
import '../styles/layout.css';

interface NavigationItem {
  label: string;
  path: string;
  icon: string;
}

const navigationItems: NavigationItem[] = [
  { label: 'Dashboard', path: '/', icon: '◌' },
  { label: 'Stages PFE', path: '/stages', icon: '▣' },
  { label: 'Etudiants', path: '/etudiants', icon: '◇' },
  { label: 'Entreprises', path: '/entreprises', icon: '□' },
  { label: 'Filieres', path: '/filieres', icon: '△' },
  { label: 'Resp. entreprises', path: '/responsables-entreprises', icon: '◍' },
  { label: 'Resp. filieres', path: '/responsables-filieres', icon: '◎' },
  { label: 'Encadrants academiques', path: '/encadrements-academiques', icon: '▤' },
  { label: 'Encadrants professionnels', path: '/encadrants-entreprises', icon: '◈' },
];

const AppRouter: React.FC = () => {
  return (
    <Router>
      <div className="app-shell">
        <aside className="app-sidebar">
          <div className="sidebar-brand">
            <div className="sidebar-brand__badge">PFE</div>
            <div>
              <p className="sidebar-eyebrow">Application academique</p>
              <h1>Gestion des stages</h1>
            </div>
          </div>

          <nav className="sidebar-nav" aria-label="Navigation principale">
            <div className="sidebar-section">
              <p className="sidebar-section__title">Modules</p>
              <ul className="sidebar-links">
                {navigationItems.map((item) => (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      end={item.path === '/'}
                      className={({ isActive }) =>
                        `sidebar-link ${isActive ? 'sidebar-link--active' : ''}`
                      }
                    >
                      <span className="sidebar-link__icon" aria-hidden="true">
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          </nav>

          <div className="sidebar-footer">
            <p className="sidebar-footer__label">Pilotage PFE</p>
            <strong>Suivi des affectations, encadrements et rapports PDF</strong>
          </div>
        </aside>

        <div className="app-main">
          <header className="topbar">
            <div>
              <p className="topbar-eyebrow">Plateforme PFE</p>
              <h2>Suivi des stages, des affectations et des encadrements</h2>
            </div>

            <div className="topbar-actions">
              <button type="button" className="topbar-icon" aria-label="Recherche globale">
                ⌕
              </button>
              <button type="button" className="topbar-icon" aria-label="Rapports">
                ◔
              </button>
              <div className="topbar-profile">
                <span className="topbar-profile__avatar">PFE</span>
                <div>
                  <strong>Coordination</strong>
                  <p>Gestion academique</p>
                </div>
              </div>
            </div>
          </header>

          <main className="main-content">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/stages" element={<StageListPage />} />
              <Route path="/stages/create" element={<StageFormPage />} />
              <Route path="/stages/:id" element={<StageDetailsPage />} />
              <Route path="/stages/:id/edit" element={<StageFormPage />} />
              <Route path="/etudiants" element={<EtudiantListPage />} />
              <Route path="/etudiants/create" element={<EtudiantFormPage />} />
              <Route path="/etudiants/:id" element={<EtudiantDetailsPage />} />
              <Route path="/etudiants/:id/edit" element={<EtudiantFormPage />} />
              <Route path="/entreprises" element={<EntrepriseListPage />} />
              <Route path="/entreprises/create" element={<EntrepriseFormPage />} />
              <Route path="/entreprises/:id" element={<EntrepriseDetailsPage />} />
              <Route path="/entreprises/:id/edit" element={<EntrepriseFormPage />} />
              <Route path="/filieres" element={<FiliereListPage />} />
              <Route path="/filieres/create" element={<FiliereFormPage />} />
              <Route path="/filieres/:id" element={<FiliereDetailsPage />} />
              <Route path="/filieres/:id/edit" element={<FiliereFormPage />} />
              <Route path="/responsables-entreprises" element={<ResponsableEntrepriseListPage />} />
              <Route path="/responsables-entreprises/create" element={<ResponsableEntrepriseFormPage />} />
              <Route path="/responsables-entreprises/:id" element={<ResponsableEntrepriseDetailsPage />} />
              <Route path="/responsables-entreprises/:id/edit" element={<ResponsableEntrepriseFormPage />} />
              <Route path="/responsables-filieres" element={<ResponsableFiliereListPage />} />
              <Route path="/responsables-filieres/create" element={<ResponsableFiliereFormPage />} />
              <Route path="/responsables-filieres/:id" element={<ResponsableFiliereDetailsPage />} />
              <Route path="/responsables-filieres/:id/edit" element={<ResponsableFiliereFormPage />} />
              <Route path="/encadrements-academiques" element={<EncadrementAcademiqueListPage />} />
              <Route path="/encadrements-academiques/:id" element={<EncadrementAcademiqueDetailsPage />} />
              <Route path="/encadrements-academiques/create" element={<EncadrementAcademiqueFormPage />} />
              <Route path="/encadrements-academiques/:id/edit" element={<EncadrementAcademiqueFormPage />} />
              <Route path="/encadrants-entreprises" element={<EncadrantEntrepriseListPage />} />
              <Route path="/encadrants-entreprises/:id" element={<EncadrantEntrepriseDetailsPage />} />
              <Route path="/encadrants-entreprises/create" element={<EncadrantEntrepriseFormPage />} />
              <Route path="/encadrants-entreprises/:id/edit" element={<EncadrantEntrepriseFormPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
};

export default AppRouter;
