import type { ReactNode } from 'react';
import { ExternalLink } from 'lucide-react';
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
  const [datePart] = publishedAt.split('T');
  const parts = datePart.split('-');
  if (parts.length !== 3) {
    return publishedAt;
  }
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function NewsRow({ news, onRead, children }: NewsRowProps) {
  const hasActions = children !== undefined && children !== false && children !== null;

  return (
    <tr>
      <td className="cell-title">
        <a
          className="news-link"
          href={news.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onRead?.(news)}
        >
          <span>{news.title}</span>
          <ExternalLink
            size={14}
            strokeWidth={1.75}
            className="news-link-icon"
            aria-hidden="true"
          />
        </a>
      </td>
      <td className="cell-source">{news.source.name}</td>
      <td className="cell-category">
        <span className="tag">{news.category.name}</span>
      </td>
      <td className="cell-date">{formatPublishedAt(news.publishedAt)}</td>
      {hasActions && (
        <td className="cell-actions">
          <div className="row-actions">{children}</div>
        </td>
      )}
    </tr>
  );
}
