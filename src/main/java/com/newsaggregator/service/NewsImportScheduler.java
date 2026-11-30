package com.newsaggregator.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import com.newsaggregator.model.dto.ImportResult;

@Component
public class NewsImportScheduler {

    private static final Logger log = LoggerFactory.getLogger(NewsImportScheduler.class);

    private final NewsImportService importService;
    private final boolean enabled;

    public NewsImportScheduler(NewsImportService importService,
            @Value("${newsdata.import-enabled:true}") boolean enabled) {
        this.importService = importService;
        this.enabled = enabled;
    }

    @Scheduled(cron = "${newsdata.import-cron:0 0 */6 * * *}")
    public void importAutomatically() {
        if (!enabled) {
            return;
        }
        try {
            ImportResult result = importService.importNews(null);
            log.info("Importação automática: {} importadas, {} ignoradas, {} avisos/erros",
                result.getImported(), result.getSkipped(), result.getMessages().size());
        } catch (RuntimeException ex) {
            log.warn("Importação automática não executada: {}", ex.getMessage());
        }
    }
}
