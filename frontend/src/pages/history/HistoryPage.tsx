import { useEffect, useState } from 'react';
import { History as HistoryIcon } from 'lucide-react';
import * as userApi from '../../api/userApi';
import { useAuth } from '../../auth/AuthContext';
import { PageHeader } from '../../components/PageHeader';
import { StateMessage } from '../../components/StateMessage';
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
    <div className="page">
      <PageHeader title="Histórico" />

      {loading && <StateMessage message="Carregando" loading />}

      {!loading && history.length === 0 && (
        <StateMessage message="Nenhuma leitura registrada" icon={HistoryIcon} />
      )}

      {!loading && history.length > 0 && (
        <div className="card card--flush timeline">
          {history.map((item) => (
            <div key={item.id} className="timeline-item">
              <span className="timeline-dot" aria-hidden="true" />
              <a
                className="timeline-title"
                href={item.news.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {item.news.title}
              </a>
              <p className="timeline-meta">Lido em {new Date(item.readAt).toLocaleString('pt-BR')}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
