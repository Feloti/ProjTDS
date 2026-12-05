import type { ReactNode } from 'react';
import type { News } from '../types/model';

interface ArticleCardProps {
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

export function ArticleCard({ news, onRead, children }: ArticleCardProps) {
  const hasActions = children !== undefined && children !== false && children !== null;

  return (
    <article className="article">
      <h2 className="article-title">
        <a
          href={news.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onRead?.(news)}
        >
          {news.title}
        </a>
      </h2>
      <p className="article-meta">
        <span className="article-source">{news.source.name}</span>
        <span className="tag">{news.category.name}</span>
        <span className="article-date">{formatPublishedAt(news.publishedAt)}</span>
      </p>
      {hasActions && <div className="article-actions">{children}</div>}
    </article>
  );
}
