import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export function Navbar() {
  const { token, name, hasPermission, logout } = useAuth();
  const navigate = useNavigate();

  if (!token) {
    return null;
  }

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <nav>
      <div>
        {hasPermission('ROLE_PERSONAL_AREA') && <Link to="/feed">Feed</Link>}{' '}
        {hasPermission('ROLE_SEARCH_NEWS') && <Link to="/news">Notícias</Link>}{' '}
        {hasPermission('ROLE_SEARCH_CATEGORY') && <Link to="/categories">Categorias</Link>}{' '}
        {hasPermission('ROLE_SEARCH_SOURCE') && <Link to="/sources">Fontes</Link>}{' '}
        {hasPermission('ROLE_PERSONAL_AREA') && <Link to="/favorites">Favoritos</Link>}{' '}
        {hasPermission('ROLE_PERSONAL_AREA') && <Link to="/history">Histórico</Link>}{' '}
        {hasPermission('ROLE_PERSONAL_AREA') && <Link to="/preferences">Preferências</Link>}{' '}
        {hasPermission('ROLE_IMPORT_NEWS') && <Link to="/import">Importar</Link>}
      </div>
      <div>
        <p>{name}</p>
        <button type="button" onClick={handleLogout}>
          Sair
        </button>
      </div>
    </nav>
  );
}
