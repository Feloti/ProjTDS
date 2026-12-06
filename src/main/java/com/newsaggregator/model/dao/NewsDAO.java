package com.newsaggregator.model.dao;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.newsaggregator.model.dto.NewsFilter;
import com.newsaggregator.model.entities.News;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.TypedQuery;

@Repository
public class NewsDAO {

    @PersistenceContext
    private EntityManager entityManager;

    @Transactional
    public News save(News news) {
        entityManager.persist(news);
        return news;
    }

    @Transactional
    public News update(News news) {
        return entityManager.merge(news);
    }

    @Transactional
    public void delete(Long id) {
        News news = entityManager.find(News.class, id);
        if (news != null) {
            entityManager.remove(news);
        }
    }

    public Optional<News> findById(Long id) {
        return Optional.ofNullable(entityManager.find(News.class, id));
    }

    public List<News> findAll() {
        return entityManager
            .createQuery("SELECT n FROM News n", News.class)
            .getResultList();
    }

    public Optional<News> findByUrl(String url) {
        List<News> result = entityManager
            .createQuery("SELECT n FROM News n WHERE n.url = :url", News.class)
            .setParameter("url", url)
            .getResultList();
        return result.stream().findFirst();
    }

    public List<News> search(NewsFilter filter, List<Long> categoryIds, int offset, int limit) {
        Map<String, Object> params = new HashMap<>();
        String where = buildWhere(filter, categoryIds, params);

        TypedQuery<News> query = entityManager.createQuery(
            "SELECT n FROM News n JOIN FETCH n.category JOIN FETCH n.source" + where
                + " ORDER BY n.publishedAt DESC NULLS LAST, n.id DESC",
            News.class);
        for (Map.Entry<String, Object> param : params.entrySet()) {
            query.setParameter(param.getKey(), param.getValue());
        }
        query.setFirstResult(offset);
        query.setMaxResults(limit);
        return query.getResultList();
    }

    public long count(NewsFilter filter, List<Long> categoryIds) {
        Map<String, Object> params = new HashMap<>();
        String where = buildWhere(filter, categoryIds, params);

        TypedQuery<Long> query = entityManager.createQuery(
            "SELECT COUNT(n) FROM News n" + where, Long.class);
        for (Map.Entry<String, Object> param : params.entrySet()) {
            query.setParameter(param.getKey(), param.getValue());
        }
        return query.getSingleResult();
    }

    private String buildWhere(NewsFilter filter, List<Long> categoryIds, Map<String, Object> params) {
        StringBuilder where = new StringBuilder(" WHERE 1 = 1");

        if (filter.getTitle() != null && !filter.getTitle().isBlank()) {
            where.append(" AND LOWER(n.title) LIKE :title");
            params.put("title", "%" + filter.getTitle().trim().toLowerCase() + "%");
        }
        if (filter.getCategoryId() != null) {
            where.append(" AND n.category.id = :categoryId");
            params.put("categoryId", filter.getCategoryId());
        }
        if (filter.getSourceId() != null) {
            where.append(" AND n.source.id = :sourceId");
            params.put("sourceId", filter.getSourceId());
        }
        if (filter.getStartDate() != null) {
            where.append(" AND n.publishedAt >= :startDateTime");
            params.put("startDateTime", filter.getStartDate().atStartOfDay());
        }
        if (filter.getEndDate() != null) {
            where.append(" AND n.publishedAt < :endDateTime");
            params.put("endDateTime", filter.getEndDate().plusDays(1).atStartOfDay());
        }
        if (categoryIds != null) {
            where.append(" AND n.category.id IN :categoryIds");
            params.put("categoryIds", categoryIds);
        }
        return where.toString();
    }
}
