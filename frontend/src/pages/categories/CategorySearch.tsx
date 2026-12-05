import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Plus, Tag, Trash2 } from 'lucide-react';
import * as categoryApi from '../../api/categoryApi';
import { useAuth } from '../../auth/AuthContext';
import { PageHeader } from '../../components/PageHeader';
import { StateMessage } from '../../components/StateMessage';
import type { Category } from '../../types/model';
import { handleError } from '../../utils/handleError';

export function CategorySearch() {
  const { hasPermission } = useAuth();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const canRegister = hasPermission('ROLE_REGISTER_CATEGORY');
  const canRemove = hasPermission('ROLE_REMOVE_CATEGORY');
  const canManage = canRegister || canRemove;

  useEffect(() => {
    let ignore = false;

    async function loadCategories() {
      setLoading(true);
      try {
        const data = await categoryApi.findAll();
        if (!ignore) {
          setCategories(data);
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

    void loadCategories();
    return () => {
      ignore = true;
    };
  }, []);

  async function handleDelete(category: Category) {
    if (!window.confirm(`Deseja excluir a categoria "${category.name}"?`)) {
      return;
    }

    try {
      await categoryApi.remove(category.id);
      setCategories((prev) => prev.filter((item) => item.id !== category.id));
    } catch (error: unknown) {
      handleError(error);
    }
  }

  return (
    <div className="page">
      <PageHeader
        title="Categorias"
        action={
          canRegister ? (
            <Link className="btn btn-primary" to="/categories/new">
              <Plus size={16} strokeWidth={2} />
              Nova categoria
            </Link>
          ) : undefined
        }
      />

      {loading && <StateMessage message="Carregando" loading />}

      {!loading && categories.length === 0 && (
        <StateMessage message="Nenhum registro encontrado" icon={Tag} />
      )}

      {!loading && categories.length > 0 && (
        <div className="card card--flush table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Ativo</th>
                {canManage && <th className="th-actions">Ações</th>}
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category.id}>
                  <td className="cell-title">{category.name}</td>
                  <td>
                    <span
                      className={category.active ? 'status status--on' : 'status'}
                    >
                      <span className="status-dot" aria-hidden="true" />
                      {category.active ? 'Sim' : 'Não'}
                    </span>
                  </td>
                  {canManage && (
                    <td className="cell-actions">
                      <div className="row-actions">
                        {canRegister && (
                          <Link
                            className="btn-quiet btn-quiet--icon"
                            to={`/categories/${category.id}`}
                            aria-label={`Editar ${category.name}`}
                            title="Editar"
                          >
                            <Pencil size={15} strokeWidth={1.75} aria-hidden="true" />
                          </Link>
                        )}
                        {canRemove && (
                          <button
                            type="button"
                            className="btn-quiet btn-quiet--icon btn-quiet--danger"
                            aria-label={`Excluir ${category.name}`}
                            title="Excluir"
                            onClick={() => handleDelete(category)}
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
