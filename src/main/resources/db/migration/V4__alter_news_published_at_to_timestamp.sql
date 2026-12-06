ALTER TABLE news
    ALTER COLUMN published_at TYPE TIMESTAMP USING published_at::timestamp;
