import { useState } from 'react';
import type { SyntheticEvent } from 'react';
import * as newsApi from '../../api/newsApi';
import { PageHeader } from '../../components/PageHeader';
import { StateMessage } from '../../components/StateMessage';
import type { ImportResult } from '../../types/model';
import { handleError } from '../../utils/handleError';

const IMPORT_CATEGORIES = [
  { value: 'technology', label: 'Tecnologia' },
  { value: 'sports', label: 'Esportes' },
  { value: 'business', label: 'Economia' },
  { value: 'health', label: 'Saúde' },
  { value: 'science', label: 'Ciência' },
  { value: 'entertainment', label: 'Entretenimento' },
  { value: 'politics', label: 'Política' },
  { value: 'world', label: 'Mundo' },
  { value: 'environment', label: 'Meio ambiente' },
];

export function NewsImport() {
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const data = await newsApi.importNews(category || undefined);
      setResult(data);
    } catch (error: unknown) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <PageHeader title="Importar notícias" />

      <form className="card import-form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="import-category">Categoria</label>
          <select
            className="select"
            id="import-category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            disabled={loading}
          >
            <option value="">Todas</option>
            {IMPORT_CATEGORIES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        <div className="form-actions">
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? 'Carregando' : 'Importar'}
          </button>
        </div>
      </form>

      {loading && <StateMessage message="Importando notícias" loading />}

      {result && (
        <div className="card import-result">
          <div className="stat-row">
            <div className="stat">
              <span className="stat-value">{result.imported}</span>
              <span className="stat-label">Importadas</span>
            </div>
            <div className="stat">
              <span className="stat-value">{result.skipped}</span>
              <span className="stat-label">Ignoradas</span>
            </div>
          </div>
          {result.messages.length > 0 && (
            <div className="import-messages">
              <p className="import-messages-title">Mensagens</p>
              <ul>
                {result.messages.map((message, index) => (
                  <li key={index}>{message}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
