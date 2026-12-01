package com.newsaggregator.service;

import java.net.URI;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import com.newsaggregator.client.NewsDataClient;
import com.newsaggregator.model.dao.CategoryDAO;
import com.newsaggregator.model.dao.SourceDAO;
import com.newsaggregator.model.dto.ImportResult;
import com.newsaggregator.model.dto.NewsDataArticle;
import com.newsaggregator.model.dto.NewsDataResponse;
import com.newsaggregator.model.entities.Category;
import com.newsaggregator.model.entities.News;
import com.newsaggregator.model.entities.Source;
import com.newsaggregator.service.exception.BusinessException;
import com.newsaggregator.service.exception.ExternalApiException;

@Service
public class NewsImportService {
    private static final Map<String, String> CATEGORY_NAMES = Map.of(
        "technology", "Tecnologia",
        "sports", "Esportes",
        "business", "Economia",
        "health", "Saúde",
        "science", "Ciência",
        "entertainment", "Entretenimento",
        "politics", "Política",
        "world", "Mundo",
        "environment", "Meio ambiente");

    private static final DateTimeFormatter PUB_DATE_FORMAT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
    private static final ZoneId BRAZIL_ZONE = ZoneId.of("America/Sao_Paulo");

    private final NewsDataClient client;
    private final NewsService newsService;
    private final CategoryService categoryService;
    private final SourceService sourceService;
    private final CategoryDAO categoryDAO;
    private final SourceDAO sourceDAO;
    private final List<String> categories;

    public NewsImportService(NewsDataClient client, NewsService newsService, CategoryService categoryService,
            SourceService sourceService, CategoryDAO categoryDAO, SourceDAO sourceDAO,
            @Value("${newsdata.categories:technology,sports,business,health,science,entertainment}") String categories) {
        this.client = client;
        this.newsService = newsService;
        this.categoryService = categoryService;
        this.sourceService = sourceService;
        this.categoryDAO = categoryDAO;
        this.sourceDAO = sourceDAO;
        this.categories = Arrays.stream(categories.split(","))
            .map(String::trim)
            .filter(name -> !name.isEmpty())
            .toList();
    }

    public ImportResult importNews(String onlyCategory) {
        List<String> apiCategories = categories;
        if (onlyCategory != null && !onlyCategory.isBlank()) {
            apiCategories = List.of(onlyCategory.trim().toLowerCase());
        }

        ImportResult result = new ImportResult();
        for (String apiCategory : apiCategories) {
            try {
                importCategory(apiCategory, result);
            } catch (ExternalApiException ex) {
                result.addMessage(apiCategory + ": " + ex.getMessage());
            }
        }
        return result;
    }

    private void importCategory(String apiCategory, ImportResult result) {
        String categoryName = CATEGORY_NAMES.getOrDefault(apiCategory, capitalize(apiCategory));

        Optional<Category> existing = categoryDAO.findByName(categoryName);
        if (existing.isPresent() && !existing.get().isActive()) {
            result.addMessage("Categoria '" + categoryName + "' está inativa: não foi importada");
            return;
        }

        NewsDataResponse response = client.latest(apiCategory);
        if (response == null || response.getResults() == null || response.getResults().isEmpty()) {
            return;
        }

        Category category = existing.orElseGet(() -> createCategory(categoryName));
        for (NewsDataArticle article : response.getResults()) {
            try {
                if (importArticle(article, category)) {
                    result.addImported();
                } else {
                    result.addSkipped();
                }
            } catch (RuntimeException ex) {
                result.addMessage("Notícia não importada (" + article.getLink() + "): " + ex.getMessage());
            }
        }
    }

    private boolean importArticle(NewsDataArticle article, Category category) {
        String title = cut(clean(article.getTitle()), 500);
        String link = clean(article.getLink());
        if (title == null || !isHttpUrl(link) || link.length() > 1000) {
            return false;
        }

        Source source = findOrCreateSource(article);
        if (source == null || !source.isActive()) {
            return false;
        }

        News news = new News();
        news.setTitle(title);
        news.setDescription(cut(clean(article.getDescription()), 2000));
        news.setUrl(link);
        news.setImageUrl(imageOrNull(article.getImageUrl()));
        news.setPublishedAt(parseDate(article.getPubDate()));
        news.setCategory(category);
        news.setSource(source);

        try {
            newsService.create(news);
            return true;
        } catch (BusinessException ex) {
            return false;
        }
    }

    private Category createCategory(String name) {
        Category category = new Category();
        category.setName(name);
        return categoryService.create(category);
    }

    private Source findOrCreateSource(NewsDataArticle article) {
        String name = clean(article.getSourceName());
        if (name == null) {
            name = clean(article.getSourceId());
        }
        if (name == null) {
            return null;
        }
        name = cut(name, 150);

        Optional<Source> found = sourceDAO.findByName(name);
        if (found.isPresent()) {
            return found.get();
        }

        String url = sourceUrl(article);
        if (url == null) {
            return null;
        }
        Source source = new Source();
        source.setName(name);
        source.setUrl(url);
        return sourceService.create(source);
    }

    private String sourceUrl(NewsDataArticle article) {
        String url = clean(article.getSourceUrl());
        if (isHttpUrl(url) && url.length() <= 1000) {
            return url;
        }
        try {
            URI uri = URI.create(article.getLink().trim());
            if (uri.getScheme() != null && uri.getHost() != null) {
                return uri.getScheme() + "://" + uri.getHost();
            }
        } catch (IllegalArgumentException ex) {
        }
        return null;
    }

    private LocalDate parseDate(String pubDate) {
        if (pubDate != null) {
            try {
                return LocalDateTime.parse(pubDate.trim(), PUB_DATE_FORMAT)
                    .atOffset(ZoneOffset.UTC)
                    .atZoneSameInstant(BRAZIL_ZONE)
                    .toLocalDate();
            } catch (DateTimeParseException ex) {
            }
        }
        return LocalDate.now();
    }

    private String imageOrNull(String imageUrl) {
        String url = clean(imageUrl);
        return isHttpUrl(url) && url.length() <= 1000 ? url : null;
    }

    private String clean(String text) {
        if (text == null) {
            return null;
        }
        String trimmed = text.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private String cut(String text, int max) {
        if (text == null || text.length() <= max) {
            return text;
        }
        return text.substring(0, max);
    }

    private boolean isHttpUrl(String text) {
        return text != null && text.matches("^https?://.+");
    }

    private String capitalize(String text) {
        return Character.toUpperCase(text.charAt(0)) + text.substring(1);
    }
}
