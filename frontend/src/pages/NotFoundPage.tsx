import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="page">
      <div className="state state--page">
        <h1 className="state-title">Página não encontrada</h1>
        <p>O endereço informado não existe</p>
        <Link to="/" className="state-link">
          Voltar para o início
        </Link>
      </div>
    </div>
  );
}
