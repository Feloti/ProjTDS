package com.newsaggregator.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;
import com.newsaggregator.model.dao.CategoryDAO;
import com.newsaggregator.model.dao.NewsDAO;
import com.newsaggregator.model.dao.SourceDAO;
import com.newsaggregator.model.dto.NewsFilter;
import com.newsaggregator.model.dto.PageResponse;
import com.newsaggregator.model.entities.Category;
import com.newsaggregator.model.entities.News;
import com.newsaggregator.model.entities.Source;
import com.newsaggregator.service.exception.BusinessException;
import com.newsaggregator.service.exception.ResourceNotFoundException;

@Service
public class NewsService {

    private final NewsDAO newsDAO;
    private final CategoryDAO categoryDAO;
    private final SourceDAO sourceDAO;
    private final UserService userService;

    public NewsService(NewsDAO newsDAO, CategoryDAO categoryDAO, SourceDAO sourceDAO, UserService userService) {
        this.newsDAO = newsDAO;
        this.categoryDAO = categoryDAO;
        this.sourceDAO = sourceDAO;
        this.userService = userService;
    }

    public PageResponse<News> search(NewsFilter filter, int page, int size) {
        validateSearch(filter, page, size);

        List<News> content = newsDAO.search(filter, null, page * size, size);
        long total = newsDAO.count(filter, null);
        return new PageResponse<>(content, page, size, total);
    }

    public PageResponse<News> feed(Long userId, NewsFilter filter, int page, int size) {
        validateSearch(filter, page, size);

        List<Long> categoryIds = userService.findPreferences(userId).stream()
            .filter(Category::isActive)
            .map(Category::getId)
            .toList();
        if (categoryIds.isEmpty()) {
            return new PageResponse<>(new ArrayList<>(), page, size, 0);
        }

        List<News> content = newsDAO.search(filter, categoryIds, page * size, size);
        long total = newsDAO.count(filter, categoryIds);
        return new PageResponse<>(content, page, size, total);
    }

    public News findById(Long id) {
        return newsDAO.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Notícia não encontrada"));
    }

    public News create(News input) {
        Category category = findActiveCategory(input.getCategory());
        Source source = findActiveSource(input.getSource());
        checkUrlAvailable(input.getUrl(), null);

        News news = new News();
        copyData(input, news, category, source);
        return newsDAO.save(news);
    }

    public News update(Long id, News input) {
        News news = findById(id);
        Category category = findActiveCategory(input.getCategory());
        Source source = findActiveSource(input.getSource());
        checkUrlAvailable(input.getUrl(), id);

        copyData(input, news, category, source);
        return newsDAO.update(news);
    }

    public void updatePublishedAt(Long id, LocalDateTime publishedAt) {
        if (publishedAt == null) {
            throw new BusinessException("A data de publicação é obrigatória (formato yyyy-MM-ddTHH:mm:ss)");
        }
        News news = findById(id);
        news.setPublishedAt(publishedAt);
        newsDAO.update(news);
    }

    public void delete(Long id) {
        findById(id);
        newsDAO.delete(id);
    }

    private void copyData(News from, News to, Category category, Source source) {
        to.setTitle(from.getTitle().trim());
        to.setDescription(from.getDescription());
        to.setUrl(from.getUrl().trim());
        to.setImageUrl(from.getImageUrl());
        to.setPublishedAt(from.getPublishedAt());
        to.setCategory(category);
        to.setSource(source);
    }

    private Category findActiveCategory(Category reference) {
        if (reference == null || reference.getId() == null) {
            throw new BusinessException("Categoria inexistente ou inativa");
        }
        return categoryDAO.findById(reference.getId())
            .filter(Category::isActive)
            .orElseThrow(() -> new BusinessException("Categoria inexistente ou inativa"));
    }

    private Source findActiveSource(Source reference) {
        if (reference == null || reference.getId() == null) {
            throw new BusinessException("Fonte inexistente ou inativa");
        }
        return sourceDAO.findById(reference.getId())
            .filter(Source::isActive)
            .orElseThrow(() -> new BusinessException("Fonte inexistente ou inativa"));
    }

    private void checkUrlAvailable(String url, Long currentId) {
        Optional<News> found = newsDAO.findByUrl(url.trim());
        if (found.isPresent() && !found.get().getId().equals(currentId)) {
            throw new BusinessException("Já existe uma notícia cadastrada com este link");
        }
    }

    private void validateSearch(NewsFilter filter, int page, int size) {
        if (page < 0) {
            throw new BusinessException("O parâmetro 'page' deve ser maior ou igual a 0");
        }
        if (size < 1 || size > 100) {
            throw new BusinessException("O parâmetro 'size' deve estar entre 1 e 100");
        }
        if ((long) page * size > Integer.MAX_VALUE) {
            throw new BusinessException("O parâmetro 'page' é muito grande");
        }
        if (filter.getStartDate() != null && filter.getEndDate() != null
                && filter.getStartDate().isAfter(filter.getEndDate())) {
            throw new BusinessException("A data inicial não pode ser maior que a data final");
        }
    }
}
