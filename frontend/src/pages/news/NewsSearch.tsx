import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Inbox, Pencil, Plus, Trash2 } from 'lucide-react';
import * as newsApi from '../../api/newsApi';
import * as userApi from '../../api/userApi';
import { useAuth } from '../../auth/AuthContext';
import { NewsFilterForm } from '../../components/NewsFilterForm';
import { NewsRow } from '../../components/NewsRow';
import { PageHeader } from '../../components/PageHeader';
import { Pagination } from '../../components/Pagination';
import { StateMessage } from '../../components/StateMessage';
import type { News, NewsFilter, Page } from '../../types/model';
import { handleError } from '../../utils/handleError';

export function NewsSearch() {
  const { userId, hasPermission } = useAuth();

  const [pageData, setPageData] = useState<Page<News> | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<Set<number>>(new Set());
  const [filter, setFilter] = useState<NewsFilter>({});
  const [page, setPage] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(true);

  const canRegister = hasPermission('ROLE_REGISTER_NEWS');
  const canRemove = hasPermission('ROLE_REMOVE_NEWS');
  const hasPersonalArea = hasPermission('ROLE_PERSONAL_AREA');
  const canManage = canRegister || canRemove || hasPersonalArea;

  useEffect(() => {
    if (!hasPersonalArea || userId === null) {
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
  }, [hasPersonalArea, userId]);

  useEffect(() => {
    let ignore = false;

    async function loadNews() {
      setLoading(true);
      try {
        const data = await newsApi.search(filter, page, 10);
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

    void loadNews();
    return () => {
      ignore = true;
    };
  }, [filter, page, reloadKey]);

  function handleFilter(newFilter: NewsFilter) {
    setFilter(newFilter);
    setPage(0);
  }

  function handleRead(news: News) {
    if (!hasPersonalArea || userId === null) {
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

  async function handleDelete(news: News) {
    if (!window.confirm(`Deseja excluir a notícia "${news.title}"?`)) {
      return;
    }

    try {
      await newsApi.remove(news.id);
      if (pageData && pageData.content.length === 1 && page > 0) {
        setPage(page - 1);
      } else {
        setReloadKey((prev) => prev + 1);
      }
    } catch (error: unknown) {
      handleError(error);
    }
  }

  return (
    <div className="page">
      <PageHeader
        title="Notícias"
        action={
          canRegister ? (
            <Link className="btn btn-primary" to="/news/new">
              <Plus size={16} strokeWidth={2} />
              Nova notícia
            </Link>
          ) : undefined
        }
      />

      <NewsFilterForm onFilter={handleFilter} />

      {loading && <StateMessage message="Carregando" loading />}

      {!loading && pageData && pageData.content.length === 0 && (
        <StateMessage message="Nenhum registro encontrado" icon={Inbox} />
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
                  {canManage && <th className="th-actions">Ações</th>}
                </tr>
              </thead>
              <tbody>
                {pageData.content.map((news) => {
                  const isFavorite = favoriteIds.has(news.id);
                  return (
                    <NewsRow
                      key={news.id}
                      news={news}
                      onRead={hasPersonalArea ? handleRead : undefined}
                    >
                      {canManage ? (
                        <>
                          {hasPersonalArea && (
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
                          )}
                          {canRegister && (
                            <Link
                              className="btn-table-action btn-table-action--icon"
                              to={`/news/${news.id}`}
                              aria-label={`Editar ${news.title}`}
                              title="Editar"
                            >
                              <Pencil size={15} strokeWidth={1.75} aria-hidden="true" />
                            </Link>
                          )}
                          {canRemove && (
                            <button
                              type="button"
                              className="btn-table-action btn-table-action--icon btn-table-action--danger"
                              aria-label={`Excluir ${news.title}`}
                              title="Excluir"
                              onClick={() => handleDelete(news)}
                            >
                              <Trash2 size={15} strokeWidth={1.75} aria-hidden="true" />
                            </button>
                          )}
                        </>
                      ) : undefined}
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
