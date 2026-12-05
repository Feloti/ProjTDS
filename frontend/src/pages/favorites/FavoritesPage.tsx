import { useEffect, useState } from 'react';
import { Bookmark } from 'lucide-react';
import * as userApi from '../../api/userApi';
import { useAuth } from '../../auth/AuthContext';
import { NewsRow } from '../../components/NewsRow';
import { PageHeader } from '../../components/PageHeader';
import { StateMessage } from '../../components/StateMessage';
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
    void userApi.registerRead(userId, news.id).catch(() => undefined);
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
    <div className="page">
      <PageHeader title="Favoritos" />

      {loading && <StateMessage message="Carregando" loading />}

      {!loading && favorites.length === 0 && (
        <StateMessage message="Nenhuma notícia salva como favorita" icon={Bookmark} />
      )}

      {!loading && favorites.length > 0 && (
        <div className="card card--flush table-wrap news-table-card">
          <table className="table">
            <thead>
              <tr>
                <th>Título</th>
                <th>Fonte</th>
                <th>Categoria</th>
                <th className="th-date">Data</th>
                <th className="th-actions">Ações</th>
              </tr>
            </thead>
            <tbody>
              {favorites.map((news) => (
                <NewsRow key={news.id} news={news} onRead={handleRead}>
                  <button
                    type="button"
                    className="btn-table-action btn-table-action--danger"
                    onClick={() => handleRemove(news.id)}
                  >
                    <Bookmark
                      size={14}
                      strokeWidth={1.75}
                      fill="currentColor"
                      aria-hidden="true"
                    />
                    <span>Remover</span>
                  </button>
                </NewsRow>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
