
package com.newsaggregator.model.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

@Entity
@Table(name = "sources")
public class Source {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "O nome da fonte é obrigatório")
    @Size(max = 150, message = "O nome da fonte deve ter no máximo 150 caracteres")
    @Column(nullable = false, length = 150)
    private String name;
    @NotBlank(message = "A URL da fonte é obrigatória")
    @Size(max = 1000, message = "A URL da fonte deve ter no máximo 1000 caracteres")
    @Pattern(regexp = "^https?://.+", message = "A URL da fonte deve começar com http:// ou https://")
    @Column(nullable = false, length = 1000)
    private String url;

    @Column(nullable = false)
    private boolean active = true;

    public Source() {
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getUrl() {
        return url;
    }

    public void setUrl(String url) {
        this.url = url;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }
}
