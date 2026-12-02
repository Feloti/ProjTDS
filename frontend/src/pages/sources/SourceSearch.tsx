import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as sourceApi from '../../api/sourceApi';
import { useAuth } from '../../auth/AuthContext';
import type { Source } from '../../types/model';
import { handleError } from '../../utils/handleError';

export function SourceSearch() {
  const { hasPermission } = useAuth();

  const [sources, setSources] = useState<Source[]>([]);
  const [loading, setLoading] = useState(true);

  const canRegister = hasPermission('ROLE_REGISTER_SOURCE');
  const canRemove = hasPermission('ROLE_REMOVE_SOURCE');
  const canManage = canRegister || canRemove;

  useEffect(() => {
    let ignore = false;

    async function loadSources() {
      setLoading(true);
      try {
        const data = await sourceApi.findAll();
        if (!ignore) {
          setSources(data);
        }
      } catch (error: unknown) {
        if (!ignore) {
          handleError(error);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void loadSources();
    return () => {
      ignore = true;
    };
  }, []);

  async function handleDelete(source: Source) {
    if (!window.confirm(`Deseja excluir a fonte "${source.name}"?`)) {
      return;
    }

    try {
      await sourceApi.remove(source.id);
      setSources((prev) => prev.filter((item) => item.id !== source.id));
    } catch (error: unknown) {
      handleError(error);
    }
  }

  return (
    <div>
      <h1>Fontes</h1>

      {canRegister && (
        <p>
          <Link to="/sources/new">Nova fonte</Link>
        </p>
      )}

      {loading && <p>Carregando...</p>}

      {!loading && sources.length === 0 && <p>Nenhum registro encontrado.</p>}

      {!loading && sources.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Nome</th>
              <th>URL</th>
              <th>Ativo</th>
              {canManage && <th>Ações</th>}
            </tr>
          </thead>
          <tbody>
            {sources.map((source) => (
              <tr key={source.id}>
                <td>{source.name}</td>
                <td>{source.url}</td>
                <td>{source.active ? 'Sim' : 'Não'}</td>
                {canManage && (
                  <td>
                    {canRegister && <Link to={`/sources/${source.id}`}>Editar</Link>}{' '}
                    {canRemove && (
                      <button type="button" onClick={() => handleDelete(source)}>
                        Excluir
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
