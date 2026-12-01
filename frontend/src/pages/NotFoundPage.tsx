import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div>
      <h1>Página não encontrada</h1>
      <p>O endereço informado não existe.</p>
      <Link to="/">Voltar para o início</Link>
    </div>
  );
}
