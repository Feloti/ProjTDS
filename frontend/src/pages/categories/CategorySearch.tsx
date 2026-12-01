import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as categoryApi from '../../api/categoryApi';
import { useAuth } from '../../auth/AuthContext';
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
    <div>
      <h1>Categorias</h1>

      {canRegister && (
        <p>
          <Link to="/categories/new">Nova categoria</Link>
        </p>
      )}

      {loading && <p>Carregando...</p>}

      {!loading && categories.length === 0 && <p>Nenhum registro encontrado.</p>}

      {!loading && categories.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Nome</th>
              <th>Ativo</th>
              {canManage && <th>Ações</th>}
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category.id}>
                <td>{category.name}</td>
                <td>{category.active ? 'Sim' : 'Não'}</td>
                {canManage && (
                  <td>
                    {canRegister && <Link to={`/categories/${category.id}`}>Editar</Link>}{' '}
                    {canRemove && (
                      <button type="button" onClick={() => handleDelete(category)}>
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
