package com.newsaggregator.model.dao;

import java.util.List;
import java.util.Optional;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import com.newsaggregator.model.entities.Category;

@Repository
public class CategoryDAO {

    @PersistenceContext
    private EntityManager entityManager;

    @Transactional
    public Category save(Category category) {
        entityManager.persist(category);
        return category;
    }

    @Transactional
    public Category update(Category category) {
        return entityManager.merge(category);
    }

    @Transactional
    public void delete(Long id) {
        Category category = entityManager.find(Category.class, id);
        if (category != null) {
            entityManager.remove(category);
        }
    }

    public Optional<Category> findById(Long id) {
        return Optional.ofNullable(entityManager.find(Category.class, id));
    }

    public List<Category> findAll() {
        return entityManager
            .createQuery("SELECT c FROM Category c", Category.class)
            .getResultList();
    }

    public Optional<Category> findByName(String name) {
        List<Category> categories = entityManager
            .createQuery("SELECT c FROM Category c WHERE c.name = :name", Category.class)
            .setParameter("name", name)
            .getResultList();
        return categories.stream().findFirst();
    }
}
