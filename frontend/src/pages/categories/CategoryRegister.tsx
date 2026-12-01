import { useEffect, useState } from 'react';
import type { SyntheticEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import * as categoryApi from '../../api/categoryApi';
import { handleError } from '../../utils/handleError';

export function CategoryRegister() {
  const { id } = useParams();
  const navigate = useNavigate();

  const categoryId = id ? Number(id) : null;
  const isEditing = categoryId !== null;

  const [name, setName] = useState('');
  const [active, setActive] = useState(true);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (categoryId === null) {
      return;
    }
    if (Number.isNaN(categoryId) || categoryId <= 0) {
      alert('ID de categoria inválido.');
      navigate('/categories', { replace: true });
      return;
    }

    let ignore = false;

    async function loadCategory(targetId: number) {
      setLoading(true);
      try {
        const data = await categoryApi.findById(targetId);
        if (!ignore) {
          setName(data.name);
          setActive(data.active);
        }
      } catch (error: unknown) {
        if (!ignore) {
          handleError(error);
          navigate('/categories', { replace: true });
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void loadCategory(categoryId);
    return () => {
      ignore = true;
    };
  }, [categoryId, navigate]);

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = { name, active };
      if (categoryId !== null) {
        await categoryApi.update(categoryId, payload);
      } else {
        await categoryApi.create(payload);
      }
      navigate('/categories');
    } catch (error: unknown) {
      handleError(error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <h1>{isEditing ? 'Editar categoria' : 'Nova categoria'}</h1>

      {loading ? (
        <p>Carregando...</p>
      ) : (
        <form onSubmit={handleSubmit}>
          <div>
            <label htmlFor="name">Nome</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={100}
              required
            />
          </div>
          <div>
            <label htmlFor="active">Ativo</label>
            <input
              id="active"
              type="checkbox"
              checked={active}
              onChange={(event) => setActive(event.target.checked)}
            />
          </div>
          <div>
            <button type="submit" disabled={saving}>
              {saving ? 'Carregando...' : 'Salvar'}
            </button>{' '}
            <Link to="/categories">Cancelar</Link>
          </div>
        </form>
      )}
    </div>
  );
}
