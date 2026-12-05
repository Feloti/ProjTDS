import axios from 'axios';
import type { ApiError } from '../types/model';

export function handleError(error: unknown): void {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      alert('Não foi possível conectar à API');
      return;
    }

    if (error.response.status === 401 || error.response.status === 403) {
      return;
    }

    const data: unknown = error.response.data;
    if (Array.isArray(data)) {
      const messages = data
        .filter(
          (item): item is ApiError =>
            typeof item === 'object' &&
            item !== null &&
            'userMessage' in item &&
            typeof (item as ApiError).userMessage === 'string',
        )
        .map((item) => item.userMessage);

      if (messages.length > 0) {
        alert(messages.join('\n'));
        return;
      }
    }

    alert('Erro ao processar a requisição.');
    return;
  }

  alert('Ocorreu um erro inesperado.');
}



