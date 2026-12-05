import { useEffect, useState } from 'react';
import type { SyntheticEvent } from 'react';
import * as categoryApi from '../api/categoryApi';
import * as sourceApi from '../api/sourceApi';
import { useAuth } from '../auth/AuthContext';
import type { Category, NewsFilter, Source } from '../types/model';

interface NewsFilterFormProps {
  onFilter: (filter: NewsFilter) => void;
}

export function NewsFilterForm({ onFilter }: NewsFilterFormProps) {
  const { hasPermission } = useAuth();
  const canSearchCategory = hasPermission('ROLE_SEARCH_CATEGORY');
  const canSearchSource = hasPermission('ROLE_SEARCH_SOURCE');

  const [categories, setCategories] = useState<Category[]>([]);
  const [sources, setSources] = useState<Source[]>([]);

  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [sourceId, setSourceId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    let ignore = false;

    async function loadOptions() {
      try {
        if (canSearchCategory) {
          const categoryList = await categoryApi.findAll();
          if (!ignore) {
            setCategories(categoryList);
          }
        }
        if (canSearchSource) {
          const sourceList = await sourceApi.findAll();
          if (!ignore) {
            setSources(sourceList);
          }
        }
      } catch {
        // Evita alertas duplicados caso a listagem principal já trate falha da API
      }
    }

    void loadOptions();
    return () => {
      ignore = true;
    };
  }, [canSearchCategory, canSearchSource]);

  function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    onFilter({
      title: title.trim() || undefined,
      categoryId: categoryId ? Number(categoryId) : undefined,
      sourceId: sourceId ? Number(sourceId) : undefined,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
    });
  }

  function handleClear() {
    setTitle('');
    setCategoryId('');
    setSourceId('');
    setStartDate('');
    setEndDate('');
    onFilter({});
  }

  return (
    <form className="filter-bar card" onSubmit={handleSubmit}>
      <div className="filter-field">
        <label htmlFor="filter-title">Título</label>
        <input
          className="input"
          id="filter-title"
          type="text"
          placeholder="Buscar por título"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
      </div>
      <div className="filter-field">
        <label htmlFor="filter-category">Categoria</label>
        <select
          className="select"
          id="filter-category"
          value={categoryId}
          onChange={(event) => setCategoryId(event.target.value)}
        >
          <option value="">Todas</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>
      <div className="filter-field">
        <label htmlFor="filter-source">Fonte</label>
        <select
          className="select"
          id="filter-source"
          value={sourceId}
          onChange={(event) => setSourceId(event.target.value)}
        >
          <option value="">Todas</option>
          {sources.map((source) => (
            <option key={source.id} value={source.id}>
              {source.name}
            </option>
          ))}
        </select>
      </div>
      <div className="filter-field">
        <label htmlFor="filter-start-date">Data inicial</label>
        <input
          className="input"
          id="filter-start-date"
          type="date"
          value={startDate}
          onChange={(event) => setStartDate(event.target.value)}
        />
      </div>
      <div className="filter-field">
        <label htmlFor="filter-end-date">Data final</label>
        <input
          className="input"
          id="filter-end-date"
          type="date"
          value={endDate}
          onChange={(event) => setEndDate(event.target.value)}
        />
      </div>
      <div className="filter-actions">
        <button type="submit" className="btn btn-secondary">
          Filtrar
        </button>
        <button type="button" className="btn btn-quiet" onClick={handleClear}>
          Limpar
        </button>
      </div>
    </form>
  );
}
