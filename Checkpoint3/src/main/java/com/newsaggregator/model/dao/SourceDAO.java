package com.newsaggregator.model.dao;

import java.util.List;
import java.util.Optional;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import com.newsaggregator.model.entities.Source;

@Repository
public class SourceDAO {

    @PersistenceContext
    private EntityManager entityManager;

    @Transactional
    public Source save(Source source) {
        entityManager.persist(source);
        return source;
    }

    @Transactional
    public Source update(Source source) {
        return entityManager.merge(source);
    }

    @Transactional
    public void delete(Long id) {
        Source source = entityManager.find(Source.class, id);
        if (source != null) {
            entityManager.remove(source);
        }
    }

    public Optional<Source> findById(Long id) {
        return Optional.ofNullable(entityManager.find(Source.class, id));
    }

    public List<Source> findAll() {
        return entityManager
            .createQuery("SELECT s FROM Source s ORDER BY s.name", Source.class)
            .getResultList();
    }

    public Optional<Source> findByName(String name) {
        List<Source> sources = entityManager
            .createQuery("SELECT s FROM Source s WHERE s.name = :name", Source.class)
            .setParameter("name", name)
            .getResultList();
        return sources.stream().findFirst();
    }
}
