package com.newsaggregator.client;

import java.net.http.HttpClient;
import java.time.Duration;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

import com.newsaggregator.model.dto.NewsDataResponse;
import com.newsaggregator.service.exception.BusinessException;
import com.newsaggregator.service.exception.ExternalApiException;

@Component
public class NewsDataClient {

    private final RestClient restClient;
    private final String apiKey;
    private final String country;
    private final String language;
    private final String domainUrls;

    public NewsDataClient(
            @Value("${newsdata.base-url:https://newsdata.io/api/1}") String baseUrl,
            @Value("${newsdata.api-key:}") String apiKey,
            @Value("${newsdata.country:}") String country,
            @Value("${newsdata.language:en}") String language,
            @Value("${newsdata.domain-urls:}") String domainUrls) {
        HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();
        JdkClientHttpRequestFactory requestFactory = new JdkClientHttpRequestFactory(httpClient);
        requestFactory.setReadTimeout(Duration.ofSeconds(20));

        this.restClient = RestClient.builder()
            .baseUrl(baseUrl)
            .requestFactory(requestFactory)
            .build();
        this.apiKey = apiKey;
        this.country = country;
        this.language = language;
        this.domainUrls = domainUrls;
    }

    public NewsDataResponse latest(String category) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new BusinessException(
                "Chave da NewsData.io não configurada. Defina a variável de ambiente NEWSDATA_API_KEY");
        }

        try {
            return restClient.get()
                .uri(uriBuilder -> {
                    uriBuilder.path("/latest")
                        .queryParam("category", category);
                    if (!language.isBlank()) {
                        uriBuilder.queryParam("language", language);
                    }
                    if (!country.isBlank()) {
                        uriBuilder.queryParam("country", country);
                    }
                    if (!domainUrls.isBlank()) {
                        uriBuilder.queryParam("domainurl", domainUrls);
                    }
                    return uriBuilder.build();
                })
                .header("X-ACCESS-KEY", apiKey)
                .retrieve()
                .body(NewsDataResponse.class);
        } catch (RestClientResponseException ex) {

            String body = ex.getResponseBodyAsString().replace(apiKey, "***");
            if (body.length() > 300) {
                body = body.substring(0, 300);
            }
            throw new ExternalApiException(
                "A NewsData.io respondeu HTTP " + ex.getStatusCode().value() + ": " + body);
        } catch (RestClientException ex) {
            throw new ExternalApiException("Não foi possível conectar à NewsData.io");
        }
    }
}
