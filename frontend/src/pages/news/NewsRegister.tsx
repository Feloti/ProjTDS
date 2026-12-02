import { useEffect, useState } from 'react';
import type { SyntheticEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import * as categoryApi from '../../api/categoryApi';
import * as newsApi from '../../api/newsApi';
import * as sourceApi from '../../api/sourceApi';
import type { Category, NewsInput, Source } from '../../types/model';
import { handleError } from '../../utils/handleError';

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
            setPublishedAt(news.publishedAt ?? '');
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
    if (publishedAt !== '') {
      payload.publishedAt = publishedAt;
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
    <div>
      <h1>{isEditing ? 'Editar notícia' : 'Nova notícia'}</h1>

      {loading ? (
        <p>Carregando...</p>
      ) : (
        <form onSubmit={handleSubmit}>
          <div>
            <label htmlFor="title">Título</label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={500}
              required
            />
          </div>
          <div>
            <label htmlFor="url">URL</label>
            <input
              id="url"
              type="url"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              maxLength={1000}
              required
            />
          </div>
          <div>
            <label htmlFor="description">Descrição</label>
            <textarea
              id="description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={2000}
              rows={4}
            />
          </div>
          <div>
            <label htmlFor="imageUrl">URL da imagem</label>
            <input
              id="imageUrl"
              type="url"
              value={imageUrl}
              onChange={(event) => setImageUrl(event.target.value)}
              maxLength={1000}
            />
          </div>
          <div>
            <label htmlFor="publishedAt">Data de publicação</label>
            <input
              id="publishedAt"
              type="date"
              value={publishedAt}
              onChange={(event) => setPublishedAt(event.target.value)}
            />
          </div>
          <div>
            <label htmlFor="categoryId">Categoria</label>
            <select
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
          <div>
            <label htmlFor="sourceId">Fonte</label>
            <select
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
          <div>
            <button type="submit" disabled={saving}>
              {saving ? 'Carregando...' : 'Salvar'}
            </button>{' '}
            <Link to="/news">Cancelar</Link>
          </div>
        </form>
      )}
    </div>
  );
}
