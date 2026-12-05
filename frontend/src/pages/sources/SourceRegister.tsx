import { useEffect, useState } from 'react';
import type { SyntheticEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import * as sourceApi from '../../api/sourceApi';
import { PageHeader } from '../../components/PageHeader';
import { StateMessage } from '../../components/StateMessage';
import { handleError } from '../../utils/handleError';

export function SourceRegister() {
  const { id } = useParams();
  const navigate = useNavigate();

  const sourceId = id ? Number(id) : null;
  const isEditing = sourceId !== null;

  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [active, setActive] = useState(true);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (sourceId === null) {
      return;
    }
    if (Number.isNaN(sourceId) || sourceId <= 0) {
      alert('ID de fonte inválido.');
      navigate('/sources', { replace: true });
      return;
    }

    let ignore = false;

    async function loadSource(targetId: number) {
      setLoading(true);
      try {
        const data = await sourceApi.findById(targetId);
        if (!ignore) {
          setName(data.name);
          setUrl(data.url);
          setActive(data.active);
        }
      } catch (error: unknown) {
        if (!ignore) {
          handleError(error);
          navigate('/sources', { replace: true });
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void loadSource(sourceId);
    return () => {
      ignore = true;
    };
  }, [sourceId, navigate]);

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = { name, url, active };
      if (sourceId !== null) {
        await sourceApi.update(sourceId, payload);
      } else {
        await sourceApi.create(payload);
      }
      navigate('/sources');
    } catch (error: unknown) {
      handleError(error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page">
      <PageHeader title={isEditing ? 'Editar fonte' : 'Nova fonte'} />

      {loading ? (
        <StateMessage message="Carregando" loading />
      ) : (
        <form className="card form" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="name">Nome</label>
            <input
              className="input"
              id="name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={150}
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
          <div className="field field--check">
            <input
              id="active"
              type="checkbox"
              checked={active}
              onChange={(event) => setActive(event.target.checked)}
            />
            <label htmlFor="active">Fonte ativa</label>
          </div>
          <div className="form-actions">
            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving ? 'Carregando' : 'Salvar'}
            </button>
            <Link className="link-cancel" to="/sources">
              Cancelar
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}
