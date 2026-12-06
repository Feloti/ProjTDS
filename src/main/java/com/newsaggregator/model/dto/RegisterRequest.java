package com.newsaggregator.model.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class RegisterRequest {

    @NotBlank(message = "O nome do usuário é obrigatório")
    @Size(max = 100, message = "O nome do usuário deve ter no máximo 100 caracteres")
    private String name;

    @NotBlank(message = "O e-mail do usuário é obrigatório")
    @Email(message = "O e-mail do usuário deve ser válido")
    @Size(max = 150, message = "O e-mail do usuário deve ter no máximo 150 caracteres")
    private String email;

    @NotBlank(message = "A senha do usuário é obrigatória")
    @Size(min = 8, message = "A senha do usuário deve ter no mínimo 8 caracteres")
    private String password;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }
}
