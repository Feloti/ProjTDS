import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Globe, Pencil, Plus, Trash2 } from 'lucide-react';
import * as sourceApi from '../../api/sourceApi';
import { useAuth } from '../../auth/AuthContext';
import { PageHeader } from '../../components/PageHeader';
import { StateMessage } from '../../components/StateMessage';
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
    <div className="page">
      <PageHeader
        title="Fontes"
        action={
          canRegister ? (
            <Link className="btn btn-primary" to="/sources/new">
              <Plus size={16} strokeWidth={2} />
              Nova fonte
            </Link>
          ) : undefined
        }
      />

      {loading && <StateMessage message="Carregando" loading />}

      {!loading && sources.length === 0 && (
        <StateMessage message="Nenhum registro encontrado" icon={Globe} />
      )}

      {!loading && sources.length > 0 && (
        <div className="card card--flush table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>URL</th>
                <th>Ativo</th>
                {canManage && <th className="th-actions">Ações</th>}
              </tr>
            </thead>
            <tbody>
              {sources.map((source) => (
                <tr key={source.id}>
                  <td className="cell-title">{source.name}</td>
                  <td className="cell-url" title={source.url}>
                    {source.url}
                  </td>
                  <td>
                    <span className={source.active ? 'status status--on' : 'status'}>
                      <span className="status-dot" aria-hidden="true" />
                      {source.active ? 'Sim' : 'Não'}
                    </span>
                  </td>
                  {canManage && (
                    <td className="cell-actions">
                      <div className="row-actions">
                        {canRegister && (
                          <Link
                            className="btn-quiet btn-quiet--icon"
                            to={`/sources/${source.id}`}
                            aria-label={`Editar ${source.name}`}
                            title="Editar"
                          >
                            <Pencil size={15} strokeWidth={1.75} aria-hidden="true" />
                          </Link>
                        )}
                        {canRemove && (
                          <button
                            type="button"
                            className="btn-quiet btn-quiet--icon btn-quiet--danger"
                            aria-label={`Excluir ${source.name}`}
                            title="Excluir"
                            onClick={() => handleDelete(source)}
                          >
                            <Trash2 size={15} strokeWidth={1.75} aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
