import { useEffect, useState } from 'react';
import * as userApi from '../../api/userApi';
import { useAuth } from '../../auth/AuthContext';
import { NewsFilterForm } from '../../components/NewsFilterForm';
import { NewsRow } from '../../components/NewsRow';
import { Pagination } from '../../components/Pagination';
import type { News, NewsFilter, Page } from '../../types/model';
import { handleError } from '../../utils/handleError';

export function FeedPage() {
  const { userId } = useAuth();

  const [pageData, setPageData] = useState<Page<News> | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<Set<number>>(new Set());
  const [filter, setFilter] = useState<NewsFilter>({});
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId === null) {
      return;
    }
    const currentUserId = userId;
    let ignore = false;

    async function loadFavorites() {
      try {
        const favorites = await userApi.getFavorites(currentUserId);
        if (!ignore) {
          setFavoriteIds(new Set(favorites.map((item) => item.id)));
        }
      } catch {
        // Evita duplicar alerta caso o carregamento do feed já falhe
      }
    }

    void loadFavorites();
    return () => {
      ignore = true;
    };
  }, [userId]);

  useEffect(() => {
    if (userId === null) {
      setLoading(false);
      return;
    }
    const currentUserId = userId;
    let ignore = false;

    async function loadFeed() {
      setLoading(true);
      try {
        const data = await userApi.feed(currentUserId, filter, page, 10);
        if (!ignore) {
          setPageData(data);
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

    void loadFeed();
    return () => {
      ignore = true;
    };
  }, [userId, filter, page]);

  function handleFilter(newFilter: NewsFilter) {
    setFilter(newFilter);
    setPage(0);
  }

  function handleRead(news: News) {
    if (userId === null) {
      return;
    }
    void userApi.registerRead(userId, news.id).catch(() => {
      // Não bloqueia a navegação para o link caso o registro falhe
    });
  }

  async function handleToggleFavorite(newsId: number) {
    if (userId === null) {
      return;
    }

    const isFavorite = favoriteIds.has(newsId);
    try {
      if (isFavorite) {
        await userApi.removeFavorite(userId, newsId);
        setFavoriteIds((prev) => {
          const next = new Set(prev);
          next.delete(newsId);
          return next;
        });
      } else {
        await userApi.addFavorite(userId, newsId);
        setFavoriteIds((prev) => {
          const next = new Set(prev);
          next.add(newsId);
          return next;
        });
      }
    } catch (error: unknown) {
      handleError(error);
    }
  }

  return (
    <div>
      <h1>Feed</h1>

      <NewsFilterForm onFilter={handleFilter} />

      {loading && <p>Carregando...</p>}

      {!loading && pageData && pageData.content.length === 0 && (
        <p>Nenhum registro encontrado.</p>
      )}

      {!loading && pageData && pageData.content.length > 0 && (
        <>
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
              {pageData.content.map((news) => (
                <NewsRow key={news.id} news={news} onRead={handleRead}>
                  <button type="button" onClick={() => handleToggleFavorite(news.id)}>
                    {favoriteIds.has(news.id) ? 'Desfavoritar' : 'Favoritar'}
                  </button>
                </NewsRow>
              ))}
            </tbody>
          </table>

          <Pagination
            page={pageData.page}
            totalPages={pageData.totalPages}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
