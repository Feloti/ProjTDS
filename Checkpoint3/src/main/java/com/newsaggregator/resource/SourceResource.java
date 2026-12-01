package com.newsaggregator.resource;

import java.util.List;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import com.newsaggregator.event.ResourceCreatedEvent;
import com.newsaggregator.model.entities.Source;
import com.newsaggregator.service.SourceService;

@RestController
@RequestMapping("/sources")
public class SourceResource {

    private final SourceService sourceService;
    private final ApplicationEventPublisher publisher;

    public SourceResource(SourceService sourceService, ApplicationEventPublisher publisher) {
        this.sourceService = sourceService;
        this.publisher = publisher;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('ROLE_SEARCH_SOURCE')")
    public List<Source> findAll() {
        return sourceService.findAll();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_SEARCH_SOURCE')")
    public Source findById(@PathVariable Long id) {
        return sourceService.findById(id);
    }

    @PostMapping
    @PreAuthorize("hasAuthority('ROLE_REGISTER_SOURCE')")
    public ResponseEntity<Source> create(@Valid @RequestBody Source source, HttpServletResponse response) {
        Source saved = sourceService.create(source);
        publisher.publishEvent(new ResourceCreatedEvent(this, response, saved.getId()));
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_REGISTER_SOURCE')")
    public Source update(@PathVariable Long id, @Valid @RequestBody Source source) {
        return sourceService.update(id, source);
    }

    @PutMapping("/{id}/active")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('ROLE_REGISTER_SOURCE')")
    public void updateActive(@PathVariable Long id, @RequestBody Boolean active) {
        sourceService.updateActive(id, active);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('ROLE_REMOVE_SOURCE')")
    public void delete(@PathVariable Long id) {
        sourceService.delete(id);
    }
}

