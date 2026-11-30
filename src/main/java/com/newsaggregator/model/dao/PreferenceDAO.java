package com.newsaggregator.model.dao;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.newsaggregator.model.entities.Category;
import com.newsaggregator.model.entities.Preference;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

@Repository
public class PreferenceDAO {

    @PersistenceContext
    private EntityManager entityManager;

    @Transactional
    public Preference save(Preference preference) {
        entityManager.persist(preference);
        return preference;
    }

    @Transactional
    public Preference update(Preference preference) {
        return entityManager.merge(preference);
    }

    @Transactional
    public void delete(Long id) {
        Preference preference = entityManager.find(Preference.class, id);
        if (preference != null) {
            entityManager.remove(preference);
        }
    }

    public Optional<Preference> findById(Long id) {
        return Optional.ofNullable(entityManager.find(Preference.class, id));
    }

    public List<Preference> findAll() {
        return entityManager
            .createQuery("SELECT p FROM Preference p", Preference.class)
            .getResultList();
    }

    public List<Category> findCategoriesByUserId(Long userId) {
        return entityManager
            .createQuery("SELECT c FROM Preference p JOIN p.category c WHERE p.user.id = :userId ORDER BY c.name", Category.class)
            .setParameter("userId", userId)
            .getResultList();
    }

    @Transactional
    public void deleteByUserId(Long userId) {
        entityManager
            .createQuery("DELETE FROM Preference p WHERE p.user.id = :userId")
            .setParameter("userId", userId)
            .executeUpdate();
    }
}
