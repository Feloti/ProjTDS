import { useEffect, useState } from 'react';
import * as userApi from '../../api/userApi';
import { useAuth } from '../../auth/AuthContext';
import type { ReadHistory } from '../../types/model';
import { handleError } from '../../utils/handleError';

export function HistoryPage() {
  const { userId } = useAuth();

  const [history, setHistory] = useState<ReadHistory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId === null) {
      setLoading(false);
      return;
    }
    const currentUserId = userId;
    let ignore = false;

    async function loadHistory() {
      setLoading(true);
      try {
        const data = await userApi.getHistory(currentUserId);
        if (!ignore) {
          setHistory(data);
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

    void loadHistory();
    return () => {
      ignore = true;
    };
  }, [userId]);

  return (
    <div>
      <h1>Histórico</h1>

      {loading && <p>Carregando...</p>}

      {!loading && history.length === 0 && <p>Nenhum registro encontrado.</p>}

      {!loading && history.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Título</th>
              <th>Lido em</th>
            </tr>
          </thead>
          <tbody>
            {history.map((item) => (
              <tr key={item.id}>
                <td>
                  <a href={item.news.url} target="_blank" rel="noopener noreferrer">
                    {item.news.title}
                  </a>
                </td>
                <td>{new Date(item.readAt).toLocaleString('pt-BR')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
