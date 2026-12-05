import { NavLink, useNavigate } from 'react-router-dom';
import { Bookmark, Download, Globe, History, LogOut, Newspaper, Rss, SlidersHorizontal, Tag } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  permissions: string[];
}

const readingItems: NavItem[] = [
  { to: '/feed', label: 'Feed', icon: Rss, permissions: ['ROLE_PERSONAL_AREA'] },
  { to: '/favorites', label: 'Favoritos', icon: Bookmark, permissions: ['ROLE_PERSONAL_AREA'] },
  { to: '/history', label: 'Histórico', icon: History, permissions: ['ROLE_PERSONAL_AREA'] },
  { to: '/preferences', label: 'Preferências', icon: SlidersHorizontal, permissions: ['ROLE_PERSONAL_AREA'] },
];

const adminItems: NavItem[] = [
  {
    to: '/news',
    label: 'Notícias',
    icon: Newspaper,
    permissions: ['ROLE_REGISTER_NEWS', 'ROLE_REMOVE_NEWS'],
  },
  {
    to: '/categories',
    label: 'Categorias',
    icon: Tag,
    permissions: ['ROLE_REGISTER_CATEGORY', 'ROLE_REMOVE_CATEGORY'],
  },
  {
    to: '/sources',
    label: 'Fontes',
    icon: Globe,
    permissions: ['ROLE_REGISTER_SOURCE', 'ROLE_REMOVE_SOURCE'],
  },
  { to: '/import', label: 'Importar', icon: Download, permissions: ['ROLE_IMPORT_NEWS'] },
];

export function Sidebar() {
  const { token, name, hasPermission, logout } = useAuth();
  const navigate = useNavigate();

  if (!token) {
    return null;
  }

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  function renderGroup(items: NavItem[], label?: string) {
    const visible = items.filter((item) =>
      item.permissions.some((permission) => hasPermission(permission)),
    );
    if (visible.length === 0) {
      return null;
    }
    return (
      <div className="nav-group">
        {label && <p className="nav-label">{label}</p>}
        <nav className="nav-list">
          {visible.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => (isActive ? 'nav-item nav-item--active' : 'nav-item')}
            >
              <item.icon size={16} strokeWidth={1.5} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    );
  }

  return (
    <aside className="app-sidebar">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true" />
        <span className="brand-name">News Aggregator</span>
      </div>

      {renderGroup(readingItems)}
      {renderGroup(adminItems, 'Administração')}

      <div className="sidebar-footer">
        <p className="sidebar-user">{name}</p>
        <button type="button" className="sidebar-logout" onClick={handleLogout}>
          <LogOut size={16} strokeWidth={1.5} />
          <span>Sair</span>
        </button>
      </div>
    </aside>
  );
}
