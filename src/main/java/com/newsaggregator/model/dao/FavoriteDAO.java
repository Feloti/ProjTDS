package com.newsaggregator.model.dao;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.newsaggregator.model.entities.Favorite;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

@Repository
public class FavoriteDAO {

    @PersistenceContext
    private EntityManager entityManager;

    @Transactional
    public Favorite save(Favorite favorite) {
        entityManager.persist(favorite);
        return favorite;
    }

    @Transactional
    public Favorite update(Favorite favorite) {
        return entityManager.merge(favorite);
    }

    @Transactional
    public void delete(Long id) {
        Favorite favorite = entityManager.find(Favorite.class, id);
        if (favorite != null) {
            entityManager.remove(favorite);
        }
    }

    public Optional<Favorite> findById(Long id) {
        return Optional.ofNullable(entityManager.find(Favorite.class, id));
    }

    public List<Favorite> findAll() {
        return entityManager
            .createQuery("SELECT f FROM Favorite f", Favorite.class)
            .getResultList();
    }

    public List<Favorite> findByUserId(Long userId) {
        return entityManager
            //.createQuery("SELECT f FROM Favorite f WHERE f.user.id = :userId", Favorite.class)
            .createQuery("SELECT f FROM Favorite f JOIN FETCH f.news n JOIN FETCH n.category JOIN FETCH n.source "
                + "WHERE f.user.id = :userId ORDER BY f.createdAt DESC, f.id DESC", Favorite.class)
            .setParameter("userId", userId)
            .getResultList();
    }

    public Optional<Favorite> findByUserIdAndNewsId(Long userId, Long newsId) {
        List<Favorite> favorites = entityManager
            .createQuery("SELECT f FROM Favorite f WHERE f.user.id = :userId AND f.news.id = :newsId", Favorite.class)
            .setParameter("userId", userId)
            .setParameter("newsId", newsId)
            .getResultList();
        return favorites.stream().findFirst();
    }
}
