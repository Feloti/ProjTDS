import { Link } from 'react-router-dom';

export function ForbiddenPage() {
  return (
    <div className="page">
      <div className="state state--page">
        <h1 className="state-title">Acesso negado</h1>
        <p>Você não tem permissão para acessar esta página</p>
        <Link to="/" className="state-link">
          Voltar para o início
        </Link>
      </div>
    </div>
  );
}
