package com.newsaggregator.config;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;

import com.newsaggregator.config.property.NewsAggregatorProperty;

@Configuration
@EnableScheduling
@EnableConfigurationProperties(NewsAggregatorProperty.class)
public class WebConfig {

}
