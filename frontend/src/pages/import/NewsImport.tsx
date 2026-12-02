import { useState } from 'react';
import type { SyntheticEvent } from 'react';
import * as newsApi from '../../api/newsApi';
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
    <div>
      <h1>Importar notícias</h1>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="import-category">Categoria</label>
          <select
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
        <div>
          <button type="submit" disabled={loading}>
            Importar
          </button>
        </div>
      </form>

      {loading && <p>Carregando...</p>}

      {result && (
        <div>
          <p>Importadas: {result.imported}</p>
          <p>Ignoradas: {result.skipped}</p>
          {result.messages.length > 0 && (
            <div>
              <p>Mensagens:</p>
              {result.messages.map((message, index) => (
                <p key={index}>{message}</p>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
