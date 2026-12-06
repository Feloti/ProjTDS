package com.newsaggregator.model.dao;

import java.util.List;

import org.springframework.stereotype.Repository;

import com.newsaggregator.model.entities.Permission;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

@Repository
public class PermissionDAO {

    @PersistenceContext
    private EntityManager entityManager;

    public List<Permission> findByDescriptions(List<String> descriptions) {
        return entityManager
            .createQuery("SELECT p FROM Permission p WHERE p.description IN :descriptions", Permission.class)
            .setParameter("descriptions", descriptions)
            .getResultList();
    }
}
