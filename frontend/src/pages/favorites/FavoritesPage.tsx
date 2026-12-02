import { useEffect, useState } from 'react';
import * as userApi from '../../api/userApi';
import { useAuth } from '../../auth/AuthContext';
import { NewsRow } from '../../components/NewsRow';
import type { News } from '../../types/model';
import { handleError } from '../../utils/handleError';

export function FavoritesPage() {
  const { userId } = useAuth();

  const [favorites, setFavorites] = useState<News[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId === null) {
      setLoading(false);
      return;
    }
    const currentUserId = userId;
    let ignore = false;

    async function loadFavorites() {
      setLoading(true);
      try {
        const data = await userApi.getFavorites(currentUserId);
        if (!ignore) {
          setFavorites(data);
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

    void loadFavorites();
    return () => {
      ignore = true;
    };
  }, [userId]);

  function handleRead(news: News) {
    if (userId === null) {
      return;
    }
    void userApi.registerRead(userId, news.id).catch(() => {
      // Não bloqueia a navegação para o link caso o registro falhe
    });
  }

  async function handleRemove(newsId: number) {
    if (userId === null) {
      return;
    }
    try {
      await userApi.removeFavorite(userId, newsId);
      setFavorites((prev) => prev.filter((item) => item.id !== newsId));
    } catch (error: unknown) {
      handleError(error);
    }
  }

  return (
    <div>
      <h1>Favoritos</h1>

      {loading && <p>Carregando...</p>}

      {!loading && favorites.length === 0 && <p>Nenhum registro encontrado.</p>}

      {!loading && favorites.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Título</th>
              <th>Fonte</th>
              <th>Categoria</th>
              <th>Data</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {favorites.map((news) => (
              <NewsRow key={news.id} news={news} onRead={handleRead}>
                <button type="button" onClick={() => handleRemove(news.id)}>
                  Remover
                </button>
              </NewsRow>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
