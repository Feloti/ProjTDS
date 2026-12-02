import { useEffect, useState } from 'react';
import type { SyntheticEvent } from 'react';
import * as categoryApi from '../../api/categoryApi';
import * as userApi from '../../api/userApi';
import { useAuth } from '../../auth/AuthContext';
import type { Category } from '../../types/model';
import { handleError } from '../../utils/handleError';

export function PreferencesPage() {
  const { userId } = useAuth();

  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (userId === null) {
      setLoading(false);
      return;
    }
    const currentUserId = userId;
    let ignore = false;

    async function loadPreferences() {
      setLoading(true);
      try {
        const [allCategories, userPreferences] = await Promise.all([
          categoryApi.findAll(),
          userApi.getPreferences(currentUserId),
        ]);
        if (!ignore) {
          const activeCategories = allCategories.filter((item) => item.active);
          const activeIds = new Set(activeCategories.map((item) => item.id));
          setCategories(activeCategories);
          setSelectedIds(
            userPreferences
              .map((item) => item.id)
              .filter((categoryId) => activeIds.has(categoryId)),
          );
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

    void loadPreferences();
    return () => {
      ignore = true;
    };
  }, [userId]);

  function toggleCategory(categoryId: number) {
    setSelectedIds((prev) =>
      prev.includes(categoryId)
        ? prev.filter((id) => id !== categoryId)
        : [...prev, categoryId],
    );
  }

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (userId === null) {
      return;
    }

    setSaving(true);
    try {
      await userApi.savePreferences(userId, selectedIds);
      alert('Preferências salvas');
    } catch (error: unknown) {
      handleError(error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <h1>Preferências</h1>

      {loading && <p>Carregando...</p>}

      {!loading && categories.length === 0 && <p>Nenhum registro encontrado.</p>}

      {!loading && categories.length > 0 && (
        <form onSubmit={handleSubmit}>
          {categories.map((category) => (
            <div key={category.id}>
              <input
                id={`category-${category.id}`}
                type="checkbox"
                checked={selectedIds.includes(category.id)}
                onChange={() => toggleCategory(category.id)}
              />{' '}
              <label htmlFor={`category-${category.id}`}>{category.name}</label>
            </div>
          ))}
          <div>
            <button type="submit" disabled={saving}>
              {saving ? 'Carregando...' : 'Salvar'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
