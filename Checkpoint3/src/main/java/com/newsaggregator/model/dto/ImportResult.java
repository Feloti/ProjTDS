package com.newsaggregator.model.dto;

import java.util.ArrayList;
import java.util.List;

public class ImportResult {

    private int imported;
    private int skipped;
    private final List<String> messages = new ArrayList<>();

    public void addImported() {
        imported++;
    }

    public void addSkipped() {
        skipped++;
    }

    public void addMessage(String message) {
        messages.add(message);
    }

    public int getImported() {
        return imported;
    }

    public int getSkipped() {
        return skipped;
    }

    public List<String> getMessages() {
        return messages;
    }
}
