package com.newsaggregator.resource;

import java.time.LocalDateTime;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import com.newsaggregator.event.ResourceCreatedEvent;
import com.newsaggregator.model.dto.NewsFilter;
import com.newsaggregator.model.dto.PageResponse;
import com.newsaggregator.model.entities.News;
import com.newsaggregator.service.NewsService;

@RestController
@RequestMapping("/news")
public class NewsResource {

    private final NewsService newsService;
    private final ApplicationEventPublisher publisher;

    public NewsResource(NewsService newsService, ApplicationEventPublisher publisher) {
        this.newsService = newsService;
        this.publisher = publisher;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('ROLE_SEARCH_NEWS')")
    public PageResponse<News> search(NewsFilter filter,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return newsService.search(filter, page, size);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_SEARCH_NEWS')")
    public News findById(@PathVariable Long id) {
        return newsService.findById(id);
    }

    @PostMapping
    @PreAuthorize("hasAuthority('ROLE_REGISTER_NEWS')")
    public ResponseEntity<News> create(@Valid @RequestBody News news, HttpServletResponse response) {
        News saved = newsService.create(news);
        publisher.publishEvent(new ResourceCreatedEvent(this, response, saved.getId()));
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_REGISTER_NEWS')")
    public News update(@PathVariable Long id, @Valid @RequestBody News news) {
        return newsService.update(id, news);
    }

    @PutMapping("/{id}/published-at")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('ROLE_REGISTER_NEWS')")
    public void updatePublishedAt(@PathVariable Long id, @RequestBody LocalDateTime publishedAt) {
        newsService.updatePublishedAt(id, publishedAt);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('ROLE_REMOVE_NEWS')")
    public void delete(@PathVariable Long id) {
        newsService.delete(id);
    }
}
