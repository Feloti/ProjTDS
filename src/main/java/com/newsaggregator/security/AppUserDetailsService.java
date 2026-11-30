package com.newsaggregator.security;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import com.newsaggregator.model.dao.UserDAO;
import com.newsaggregator.model.entities.Permission;
import com.newsaggregator.model.entities.User;

@Service
public class AppUserDetailsService implements UserDetailsService {

    private final UserDAO userDAO;

    public AppUserDetailsService(UserDAO userDAO) {
        this.userDAO = userDAO;
    }

    @Override
    public UserDetails loadUserByUsername(String email) {
        User user = userDAO.findByEmail(email)
            .orElseThrow(() -> new UsernameNotFoundException("Usuário não encontrado"));

        String[] authorities = user.getPermissions().stream()
            .map(Permission::getDescription)
            .toArray(String[]::new);

        return org.springframework.security.core.userdetails.User.withUsername(user.getEmail())
            .password(user.getPassword())
            .authorities(authorities)
            .disabled(!user.isActive())
            .build();
    }
}

