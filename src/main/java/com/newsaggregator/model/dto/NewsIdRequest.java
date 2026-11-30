package com.newsaggregator.model.dto;

import jakarta.validation.constraints.NotNull;

public class NewsIdRequest {

    @NotNull(message = "O id da notícia é obrigatório")
    private Long newsId;

    public Long getNewsId() {
        return newsId;
    }

    public void setNewsId(Long newsId) {
        this.newsId = newsId;
    }
}
