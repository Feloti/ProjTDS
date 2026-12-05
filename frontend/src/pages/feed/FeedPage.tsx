import { useEffect, useState } from 'react';
import { Bookmark, Newspaper } from 'lucide-react';
import * as userApi from '../../api/userApi';
import { useAuth } from '../../auth/AuthContext';
import { NewsFilterForm } from '../../components/NewsFilterForm';
import { NewsRow } from '../../components/NewsRow';
import { PageHeader } from '../../components/PageHeader';
import { Pagination } from '../../components/Pagination';
import { StateMessage } from '../../components/StateMessage';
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
        return;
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
    void userApi.registerRead(userId, news.id).catch(() => undefined);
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
    <div className="page">
      <PageHeader title="Feed" />

      <NewsFilterForm onFilter={handleFilter} />

      {loading && <StateMessage message="Carregando" loading />}

      {!loading && pageData && pageData.content.length === 0 && (
        <StateMessage message="Nenhuma notícia no seu feed ainda" icon={Newspaper} />
      )}

      {!loading && pageData && pageData.content.length > 0 && (
        <>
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
                {pageData.content.map((news) => {
                  const isFavorite = favoriteIds.has(news.id);
                  return (
                    <NewsRow key={news.id} news={news} onRead={handleRead}>
                      <button
                        type="button"
                        className={
                          isFavorite
                            ? 'btn-table-action btn-table-action--icon btn-table-action--active'
                            : 'btn-table-action btn-table-action--icon'
                        }
                        aria-label={isFavorite ? 'Desfavoritar' : 'Favoritar'}
                        aria-pressed={isFavorite}
                        title={isFavorite ? 'Desfavoritar' : 'Favoritar'}
                        onClick={() => handleToggleFavorite(news.id)}
                      >
                        <Bookmark
                          size={15}
                          strokeWidth={1.75}
                          fill={isFavorite ? 'currentColor' : 'none'}
                          aria-hidden="true"
                        />
                      </button>
                    </NewsRow>
                  );
                })}
              </tbody>
            </table>
          </div>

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
