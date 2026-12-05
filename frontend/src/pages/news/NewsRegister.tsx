import { useEffect, useState } from 'react';
import type { SyntheticEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import * as categoryApi from '../../api/categoryApi';
import * as newsApi from '../../api/newsApi';
import * as sourceApi from '../../api/sourceApi';
import { PageHeader } from '../../components/PageHeader';
import { StateMessage } from '../../components/StateMessage';
import type { Category, NewsInput, Source } from '../../types/model';
import { handleError } from '../../utils/handleError';

function buildPublishedAtPayload(
  dateValue: string,
  originalValue: string | null,
): string | undefined {
  if (dateValue === '') {
    return undefined;
  }
  if (originalValue && originalValue.split('T')[0] === dateValue) {
    return originalValue;
  }
  return `${dateValue}T00:00:00`;
}

export function NewsRegister() {
  const { id } = useParams();
  const navigate = useNavigate();

  const newsId = id ? Number(id) : null;
  const isEditing = newsId !== null;

  const [categories, setCategories] = useState<Category[]>([]);
  const [sources, setSources] = useState<Source[]>([]);

  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [publishedAt, setPublishedAt] = useState('');
  const [initialPublishedAt, setInitialPublishedAt] = useState<string | null>(null);
  const [categoryId, setCategoryId] = useState('');
  const [sourceId, setSourceId] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (newsId !== null && (Number.isNaN(newsId) || newsId <= 0)) {
      alert('ID de notícia inválido.');
      navigate('/news', { replace: true });
      return;
    }

    let ignore = false;

    async function loadData() {
      setLoading(true);
      try {
        const [allCategories, allSources] = await Promise.all([
          categoryApi.findAll(),
          sourceApi.findAll(),
        ]);

        if (ignore) {
          return;
        }

        setCategories(allCategories.filter((item) => item.active));
        setSources(allSources.filter((item) => item.active));

        if (newsId !== null) {
          const news = await newsApi.findById(newsId);
          if (!ignore) {
            setTitle(news.title);
            setUrl(news.url);
            setDescription(news.description ?? '');
            setImageUrl(news.imageUrl ?? '');
            setInitialPublishedAt(news.publishedAt);
            setPublishedAt(news.publishedAt ? news.publishedAt.split('T')[0] : '');
            setCategoryId(news.category.active ? String(news.category.id) : '');
            setSourceId(news.source.active ? String(news.source.id) : '');
          }
        }
      } catch (error: unknown) {
        if (!ignore) {
          handleError(error);
          if (newsId !== null) {
            navigate('/news', { replace: true });
          }
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void loadData();
    return () => {
      ignore = true;
    };
  }, [newsId, navigate]);

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim()) {
      alert('O título da notícia é obrigatório.');
      return;
    }

    const payload: NewsInput = {
      title: title.trim(),
      url: url.trim(),
      source: { id: Number(sourceId) },
      category: { id: Number(categoryId) },
    };

    if (description.trim() !== '') {
      payload.description = description.trim();
    }
    if (imageUrl.trim() !== '') {
      payload.imageUrl = imageUrl.trim();
    }

    const publishedAtPayload = buildPublishedAtPayload(publishedAt, initialPublishedAt);
    if (publishedAtPayload !== undefined) {
      payload.publishedAt = publishedAtPayload;
    }

    setSaving(true);
    try {
      if (newsId !== null) {
        await newsApi.update(newsId, payload);
      } else {
        await newsApi.create(payload);
      }
      navigate('/news');
    } catch (error: unknown) {
      handleError(error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page">
      <PageHeader title={isEditing ? 'Editar notícia' : 'Nova notícia'} />

      {loading ? (
        <StateMessage message="Carregando" loading />
      ) : (
        <form className="card form" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="title">Título</label>
            <input
              className="input"
              id="title"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={500}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="url">URL</label>
            <input
              className="input"
              id="url"
              type="url"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              maxLength={1000}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="description">Descrição</label>
            <textarea
              className="input"
              id="description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={2000}
              rows={4}
            />
          </div>
          <div className="field">
            <label htmlFor="imageUrl">URL da imagem</label>
            <input
              className="input"
              id="imageUrl"
              type="url"
              value={imageUrl}
              onChange={(event) => setImageUrl(event.target.value)}
              maxLength={1000}
            />
          </div>
          <div className="field">
            <label htmlFor="publishedAt">Data de publicação</label>
            <input
              className="input"
              id="publishedAt"
              type="date"
              value={publishedAt}
              onChange={(event) => setPublishedAt(event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="categoryId">Categoria</label>
            <select
              className="select"
              id="categoryId"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              required
            >
              <option value="">Selecione</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="sourceId">Fonte</label>
            <select
              className="select"
              id="sourceId"
              value={sourceId}
              onChange={(event) => setSourceId(event.target.value)}
              required
            >
              <option value="">Selecione</option>
              {sources.map((source) => (
                <option key={source.id} value={source.id}>
                  {source.name}
                </option>
              ))}
            </select>
          </div>
          <div className="form-actions">
            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving ? 'Carregando' : 'Salvar'}
            </button>
            <Link className="link-cancel" to="/news">
              Cancelar
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}
