package com.newsaggregator.model.dto;

import java.time.LocalDateTime;

import com.newsaggregator.model.entities.News;
import com.newsaggregator.model.entities.ReadHistory;

public class ReadHistoryResponse {

    private final Long id;
    private final LocalDateTime readAt;
    private final News news;

    public ReadHistoryResponse(ReadHistory readHistory) {
        this.id = readHistory.getId();
        this.readAt = readHistory.getReadAt();
        this.news = readHistory.getNews();
    }

    public Long getId() {
        return id;
    }

    public LocalDateTime getReadAt() {
        return readAt;
    }

    public News getNews() {
        return news;
    }
}
