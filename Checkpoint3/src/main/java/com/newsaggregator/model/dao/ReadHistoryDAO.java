package com.newsaggregator.model.dao;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.newsaggregator.model.entities.ReadHistory;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

@Repository
public class ReadHistoryDAO {

    @PersistenceContext
    private EntityManager entityManager;

    @Transactional
    public ReadHistory save(ReadHistory readHistory) {
        entityManager.persist(readHistory);
        return readHistory;
    }

    @Transactional
    public ReadHistory update(ReadHistory readHistory) {
        return entityManager.merge(readHistory);
    }

    @Transactional
    public void delete(Long id) {
        ReadHistory readHistory = entityManager.find(ReadHistory.class, id);
        if (readHistory != null) {
            entityManager.remove(readHistory);
        }
    }

    public Optional<ReadHistory> findById(Long id) {
        return Optional.ofNullable(entityManager.find(ReadHistory.class, id));
    }

    public List<ReadHistory> findAll() {
        return entityManager
            .createQuery("SELECT r FROM ReadHistory r", ReadHistory.class)
            .getResultList();
    }

    public List<ReadHistory> findByUserId(Long userId) {
        return entityManager
            .createQuery("SELECT r FROM ReadHistory r JOIN FETCH r.news n JOIN FETCH n.category JOIN FETCH n.source "
                + "WHERE r.user.id = :userId ORDER BY r.readAt DESC, r.id DESC", ReadHistory.class)
            .setParameter("userId", userId)
            .getResultList();
    }
}
