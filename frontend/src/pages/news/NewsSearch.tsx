import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as newsApi from '../../api/newsApi';
import { useAuth } from '../../auth/AuthContext';
import { NewsFilterForm } from '../../components/NewsFilterForm';
import { NewsRow } from '../../components/NewsRow';
import { Pagination } from '../../components/Pagination';
import type { News, NewsFilter, Page } from '../../types/model';
import { handleError } from '../../utils/handleError';

export function NewsSearch() {
  const { hasPermission } = useAuth();

  const [pageData, setPageData] = useState<Page<News> | null>(null);
  const [filter, setFilter] = useState<NewsFilter>({});
  const [page, setPage] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(true);

  const canRegister = hasPermission('ROLE_REGISTER_NEWS');
  const canRemove = hasPermission('ROLE_REMOVE_NEWS');
  const canManage = canRegister || canRemove;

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
    <div>
      <h1>Notícias</h1>

      {canRegister && (
        <p>
          <Link to="/news/new">Nova notícia</Link>
        </p>
      )}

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
                {canManage && <th>Ações</th>}
              </tr>
            </thead>
            <tbody>
              {pageData.content.map((news) => (
                <NewsRow key={news.id} news={news}>
                  {canManage ? (
                    <>
                      {canRegister && <Link to={`/news/${news.id}`}>Editar</Link>}{' '}
                      {canRemove && (
                        <button type="button" onClick={() => handleDelete(news)}>
                          Excluir
                        </button>
                      )}
                    </>
                  ) : undefined}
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
