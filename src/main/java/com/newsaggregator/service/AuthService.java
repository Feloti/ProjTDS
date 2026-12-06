package com.newsaggregator.service;

import java.time.Instant;
import java.util.List;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.stereotype.Service;
import com.newsaggregator.config.property.NewsAggregatorProperty;
import com.newsaggregator.model.dao.UserDAO;
import com.newsaggregator.model.entities.Permission;
import com.newsaggregator.model.entities.User;
import com.newsaggregator.service.exception.BusinessException;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtEncoder jwtEncoder;
    private final JwtDecoder jwtDecoder;
    private final UserDAO userDAO;
    private final long accessTokenSeconds;
    private final long refreshTokenSeconds;

    public AuthService(AuthenticationManager authenticationManager, JwtEncoder jwtEncoder, JwtDecoder jwtDecoder,
            UserDAO userDAO, NewsAggregatorProperty property) {
        this.authenticationManager = authenticationManager;
        this.jwtEncoder = jwtEncoder;
        this.jwtDecoder = jwtDecoder;
        this.userDAO = userDAO;
        this.accessTokenSeconds = property.getAccessTokenSeconds();
        this.refreshTokenSeconds = property.getRefreshTokenSeconds();
    }

    public User authenticate(String email, String password) {
        String normalizedEmail = email != null ? email.trim().toLowerCase() : "";
        try {
            authenticationManager.authenticate(
                UsernamePasswordAuthenticationToken.unauthenticated(normalizedEmail, password));
        } catch (AuthenticationException ex) {
            throw new BusinessException("E-mail ou senha inválidos");
        }
        return userDAO.findByEmail(normalizedEmail)
            .orElseThrow(() -> new BusinessException("E-mail ou senha inválidos"));
    }

    public User validateRefreshToken(String refreshToken) {
        if (refreshToken == null) {
            throw new BusinessException("Refresh token não informado");
        }
        Jwt jwt;
        try {
            jwt = jwtDecoder.decode(refreshToken);
        } catch (JwtException ex) {
            throw new BusinessException("Refresh token inválido ou expirado");
        }
        if (!"refresh".equals(jwt.getClaimAsString("type"))) {
            throw new BusinessException("Refresh token inválido ou expirado");
        }
        return userDAO.findByEmail(jwt.getSubject())
            .filter(User::isActive)
            .orElseThrow(() -> new BusinessException("Refresh token inválido ou expirado"));
    }

    public String createAccessToken(User user) {
        List<String> authorities = user.getPermissions().stream()
            .map(Permission::getDescription)
            .toList();
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
            .subject(user.getEmail())
            .issuedAt(now)
            .expiresAt(now.plusSeconds(accessTokenSeconds))
            .claim("userId", user.getId())
            .claim("name", user.getName())
            .claim("authorities", authorities)
            .build();
        return jwtEncoder.encode(JwtEncoderParameters.from(claims)).getTokenValue();
    }

    public String createRefreshToken(User user) {
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
            .subject(user.getEmail())
            .issuedAt(now)
            .expiresAt(now.plusSeconds(refreshTokenSeconds))
            .claim("type", "refresh")
            .build();
        return jwtEncoder.encode(JwtEncoderParameters.from(claims)).getTokenValue();
    }

    public long getAccessTokenSeconds() {
        return accessTokenSeconds;
    }

    public long getRefreshTokenSeconds() {
        return refreshTokenSeconds;
    }
}
