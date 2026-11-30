package com.newsaggregator.model.dto;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public class NewsDataResponse {

    private String status;
    private List<NewsDataArticle> results;

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public List<NewsDataArticle> getResults() {
        return results;
    }

    public void setResults(List<NewsDataArticle> results) {
        this.results = results;
    }
}
