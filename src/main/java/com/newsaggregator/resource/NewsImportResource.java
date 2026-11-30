package com.newsaggregator.resource;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.newsaggregator.model.dto.ImportResult;
import com.newsaggregator.service.NewsImportService;

@RestController
@RequestMapping("/news/import")
public class NewsImportResource {

    private final NewsImportService importService;

    public NewsImportResource(NewsImportService importService) {
        this.importService = importService;
    }

    @PostMapping
    @PreAuthorize("hasAuthority('ROLE_IMPORT_NEWS')")
    public ImportResult importNews(@RequestParam(required = false) String category) {
        return importService.importNews(category);
    }
}

