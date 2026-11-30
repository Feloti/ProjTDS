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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import com.newsaggregator.event.ResourceCreatedEvent;
import com.newsaggregator.model.dto.NewsFilter;
import com.newsaggregator.model.dto.NewsIdRequest;
import com.newsaggregator.model.dto.PageResponse;
import com.newsaggregator.model.dto.PreferenceRequest;
import com.newsaggregator.model.dto.ReadHistoryResponse;
import com.newsaggregator.model.entities.Category;
import com.newsaggregator.model.entities.News;
import com.newsaggregator.service.NewsService;
import com.newsaggregator.service.UserService;

@RestController
@RequestMapping("/users/{userId}")
@PreAuthorize("hasAuthority('ROLE_PERSONAL_AREA') and #userId == principal.claims['userId']")
public class UserResource {

    private final UserService userService;
    private final NewsService newsService;
    private final ApplicationEventPublisher publisher;

    public UserResource(UserService userService, NewsService newsService, ApplicationEventPublisher publisher) {
        this.userService = userService;
        this.newsService = newsService;
        this.publisher = publisher;
    }

    @GetMapping("/preferences")
    public List<Category> findPreferences(@PathVariable Long userId) {
        return userService.findPreferences(userId);
    }

    @PutMapping("/preferences")
    public List<Category> savePreferences(@PathVariable Long userId, @Valid @RequestBody PreferenceRequest request) {
        return userService.savePreferences(userId, request);
    }

    @GetMapping("/favorites")
    public List<News> findFavorites(@PathVariable Long userId) {
        return userService.findFavorites(userId);
    }

    @PostMapping("/favorites")
    public ResponseEntity<News> addFavorite(@PathVariable Long userId,
            @Valid @RequestBody NewsIdRequest request, HttpServletResponse response) {
        News news = userService.addFavorite(userId, request);
        publisher.publishEvent(new ResourceCreatedEvent(this, response, news.getId()));
        return ResponseEntity.status(HttpStatus.CREATED).body(news);
    }

    @DeleteMapping("/favorites/{newsId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeFavorite(@PathVariable Long userId, @PathVariable Long newsId) {
        userService.removeFavorite(userId, newsId);
    }

    @GetMapping("/history")
    public List<ReadHistoryResponse> findHistory(@PathVariable Long userId) {
        return userService.findHistory(userId);
    }

    @PostMapping("/history")
    public ResponseEntity<ReadHistoryResponse> registerRead(@PathVariable Long userId,
            @Valid @RequestBody NewsIdRequest request, HttpServletResponse response) {
        ReadHistoryResponse saved = userService.registerRead(userId, request);
        publisher.publishEvent(new ResourceCreatedEvent(this, response, saved.getId()));
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @GetMapping("/feed")
    public PageResponse<News> feed(@PathVariable Long userId, NewsFilter filter,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return newsService.feed(userId, filter, page, size);
    }
}

