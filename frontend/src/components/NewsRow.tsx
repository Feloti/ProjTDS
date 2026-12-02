import type { ReactNode } from 'react';
import type { News } from '../types/model';

interface NewsRowProps {
  news: News;
  onRead?: (news: News) => void;
  children?: ReactNode;
}

function formatPublishedAt(publishedAt: string | null): string {
  if (!publishedAt) {
    return '-';
  }
  const parts = publishedAt.split('-');
  if (parts.length !== 3) {
    return publishedAt;
  }
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function NewsRow({ news, onRead, children }: NewsRowProps) {
  const hasActions = children !== undefined && children !== false && children !== null;

  return (
    <tr>
      <td>
        <a
          href={news.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onRead?.(news)}
        >
          {news.title}
        </a>
      </td>
      <td>{news.source.name}</td>
      <td>{news.category.name}</td>
      <td>{formatPublishedAt(news.publishedAt)}</td>
      {hasActions && <td>{children}</td>}
    </tr>
  );
}
