package com.newsaggregator.model.dto;

import java.util.List;

import jakarta.validation.constraints.NotNull;

public class PreferenceRequest {

    @NotNull(message = "A lista de categorias é obrigatória")
    private List<@NotNull(message = "Os ids das categorias não podem ser nulos") Long> categoryIds;

    public List<Long> getCategoryIds() {
        return categoryIds;
    }

    public void setCategoryIds(List<Long> categoryIds) {
        this.categoryIds = categoryIds;
    }
}
