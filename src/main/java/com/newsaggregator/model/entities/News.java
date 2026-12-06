package com.newsaggregator.model.entities;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

@Entity
@Table(name = "news")
public class News {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 500)
    @NotNull(message = "O título da notícia é obrigatório")
    @Size(max = 500, message = "O título da notícia deve ter no máximo 500 caracteres")
    private String title;

    @Column(length = 2000)
    @Size(max = 2000, message = "A descrição da notícia deve ter no máximo 2000 caracteres")
    private String description;

    @Column(nullable = false, unique = true, length = 1000)
    @NotBlank(message = "A URL da notícia é obrigatória")
    @Size(max = 1000, message = "A URL da notícia deve ter no máximo 1000 caracteres")
    @Pattern(regexp = "^https?://.+", message = "O link da notícia deve começar com http:// ou https://")
    private String url;

    @Column(name = "image_url", length = 1000)
    @Size(max = 1000, message = "A URL da imagem deve ter no máximo 1000 caracteres")
    private String imageUrl;

    @NotNull(message = "A fonte da notícia é obrigatória")
    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "source_id", nullable = false)
    private Source source;

    @NotNull(message = "A categoria da notícia é obrigatória")
    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    @Column(name = "published_at")
    private LocalDateTime publishedAt;

    public News() {
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getUrl() {
        return url;
    }

    public void setUrl(String url) {
        this.url = url;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public Source getSource() {
        return source;
    }

    public void setSource(Source source) {
        this.source = source;
    }

    public Category getCategory() {
        return category;
    }

    public void setCategory(Category category) {
        this.category = category;
    }

    public LocalDateTime getPublishedAt() {
        return publishedAt;
    }

    public void setPublishedAt(LocalDateTime publishedAt) {
        this.publishedAt = publishedAt;
    }
}
