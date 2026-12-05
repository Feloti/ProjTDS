import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { BrandIcon, CloseIcon, LogOutIcon, MenuIcon } from './Icons';

interface NavItem {
  to: string;
  label: string;
  permission: string;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/feed', label: 'Feed', permission: 'ROLE_PERSONAL_AREA' },
  { to: '/news', label: 'Notícias', permission: 'ROLE_SEARCH_NEWS' },
  { to: '/categories', label: 'Categorias', permission: 'ROLE_SEARCH_CATEGORY' },
  { to: '/sources', label: 'Fontes', permission: 'ROLE_SEARCH_SOURCE' },
  { to: '/favorites', label: 'Favoritos', permission: 'ROLE_PERSONAL_AREA' },
  { to: '/history', label: 'Histórico', permission: 'ROLE_PERSONAL_AREA' },
  { to: '/preferences', label: 'Preferências', permission: 'ROLE_PERSONAL_AREA' },
  { to: '/import', label: 'Importar', permission: 'ROLE_IMPORT_NEWS' },
];

export function Navbar() {
  const { token, name, hasPermission, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!token) {
    return null;
  }

  const visibleLinks = NAV_ITEMS.filter((item) => hasPermission(item.permission));

  async function handleLogout() {
    setMobileOpen(false);
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link
          to="/"
          className="navbar-brand"
          onClick={() => setMobileOpen(false)}
          aria-label="News Aggregator página inicial"
        >
          <span className="navbar-brand-mark">
            <BrandIcon size={16} />
          </span>
          <span>News Aggregator</span>
        </Link>

        <nav className="navbar-links" aria-label="Navegação principal">
          {visibleLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                isActive ? 'navbar-link is-active' : 'navbar-link'
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="navbar-user">
          <p className="navbar-user-name">{name}</p>
          <button type="button" className="navbar-logout" onClick={handleLogout}>
            <LogOutIcon size={16} />
            <span>Sair</span>
          </button>
        </div>

        <button
          type="button"
          className="navbar-mobile-toggle"
          aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <CloseIcon size={16} /> : <MenuIcon size={16} />}
        </button>
      </div>

      {mobileOpen && (
        <div id="mobile-menu" className="navbar-mobile-drawer is-open">
          <nav className="navbar-mobile-links" aria-label="Navegação móvel">
            {visibleLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  isActive ? 'navbar-mobile-link is-active' : 'navbar-mobile-link'
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="navbar-mobile-footer">
            <p className="navbar-user-name">{name}</p>
            <button type="button" className="navbar-logout" onClick={handleLogout}>
              <LogOutIcon size={16} />
              <span>Sair</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
