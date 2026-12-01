package com.newsaggregator.service;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.newsaggregator.model.dao.CategoryDAO;
import com.newsaggregator.model.entities.Category;
import com.newsaggregator.service.exception.BusinessException;
import com.newsaggregator.service.exception.ResourceNotFoundException;

@Service
public class CategoryService {

    private final CategoryDAO categoryDAO;

    public CategoryService(CategoryDAO categoryDAO) {
        this.categoryDAO = categoryDAO;
    }

    public List<Category> findAll() {
        return categoryDAO.findAll();
    }

    public Category findById(Long id) {
        return categoryDAO.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Categoria não encontrada"));
    }

    public Category create(Category input) {
        checkNameAvailable(input.getName(), null);

        Category category = new Category();
        category.setName(input.getName().trim());
        category.setActive(input.isActive());
        return categoryDAO.save(category);
    }

    public Category update(Long id, Category input) {
        Category category = findById(id);
        checkNameAvailable(input.getName(), id);

        category.setName(input.getName().trim());
        category.setActive(input.isActive());
        return categoryDAO.update(category);
    }

    public void updateActive(Long id, Boolean active) {
        if (active == null) {
            throw new BusinessException("O valor de 'active' é obrigatório (true ou false)");
        }
        Category category = findById(id);
        category.setActive(active);
        categoryDAO.update(category);
    }

    public void delete(Long id) {
        findById(id);
        categoryDAO.delete(id);
    }

    private void checkNameAvailable(String name, Long currentId) {
        Optional<Category> found = categoryDAO.findByName(name.trim());
        if (found.isPresent() && !found.get().getId().equals(currentId)) {
            throw new BusinessException("Já existe uma categoria com o nome '" + name.trim() + "'");
        }
    }
}
