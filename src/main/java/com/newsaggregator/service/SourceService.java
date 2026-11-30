package com.newsaggregator.service;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.newsaggregator.model.dao.SourceDAO;
import com.newsaggregator.model.entities.Source;
import com.newsaggregator.service.exception.BusinessException;
import com.newsaggregator.service.exception.ResourceNotFoundException;

@Service
public class SourceService {

    private final SourceDAO sourceDAO;

    public SourceService(SourceDAO sourceDAO) {
        this.sourceDAO = sourceDAO;
    }

    public List<Source> findAll() {
        return sourceDAO.findAll();
    }

    public Source findById(Long id) {
        return sourceDAO.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Fonte não encontrada"));
    }

    public Source create(Source input) {
        checkNameAvailable(input.getName(), null);

        Source source = new Source();
        source.setName(input.getName().trim());
        source.setUrl(input.getUrl().trim());
        source.setActive(input.isActive());
        return sourceDAO.save(source);
    }

    public Source update(Long id, Source input) {
        Source source = findById(id);
        checkNameAvailable(input.getName(), id);

        source.setName(input.getName().trim());
        source.setUrl(input.getUrl().trim());
        source.setActive(input.isActive());
        return sourceDAO.update(source);
    }

    public void updateActive(Long id, Boolean active) {
        if (active == null) {
            throw new BusinessException("O valor de 'active' é obrigatório (true ou false)");
        }
        Source source = findById(id);
        source.setActive(active);
        sourceDAO.update(source);
    }

    public void delete(Long id) {
        findById(id);
        sourceDAO.delete(id);
    }

    private void checkNameAvailable(String name, Long currentId) {
        Optional<Source> found = sourceDAO.findByName(name.trim());
        if (found.isPresent() && !found.get().getId().equals(currentId)) {
            throw new BusinessException("Já existe uma fonte com o nome '" + name.trim() + "'");
        }
    }
}
