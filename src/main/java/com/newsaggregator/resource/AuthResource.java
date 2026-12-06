package com.newsaggregator.resource;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import com.newsaggregator.config.property.NewsAggregatorProperty;
import com.newsaggregator.model.dto.RegisterRequest;
import com.newsaggregator.model.dto.TokenResponse;
import com.newsaggregator.model.dto.UserResponse;
import com.newsaggregator.model.entities.User;
import com.newsaggregator.service.AuthService;
import com.newsaggregator.service.UserService;

@RestController
public class AuthResource {

    private static final String REFRESH_COOKIE = "refreshToken";

    private final AuthService authService;
    private final UserService userService;
    private final boolean cookieSecure;

    public AuthResource(AuthService authService, UserService userService, NewsAggregatorProperty property) {
        this.authService = authService;
        this.userService = userService;
        this.cookieSecure = property.isCookieSecure();
    }

    @PostMapping("/auth/register")
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse register(@Valid @RequestBody RegisterRequest request) {
        return userService.register(request);
    }

    @PostMapping(path = "/oauth/token", params = "grant_type=password")
    public TokenResponse login(@RequestParam String username, @RequestParam String password,
            HttpServletResponse response) {
        User user = authService.authenticate(username, password);
        return issueTokens(user, response);
    }

    @PostMapping(path = "/oauth/token", params = "grant_type=refresh_token")
    public TokenResponse refresh(@CookieValue(name = REFRESH_COOKIE, required = false) String refreshToken,
            HttpServletResponse response) {
        User user = authService.validateRefreshToken(refreshToken);
        return issueTokens(user, response);
    }

    @DeleteMapping("/tokens/revoke")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void revoke(HttpServletResponse response) {
        addRefreshCookie(response, "", 0);
    }

    private TokenResponse issueTokens(User user, HttpServletResponse response) {
        addRefreshCookie(response, authService.createRefreshToken(user), authService.getRefreshTokenSeconds());
        return new TokenResponse(authService.createAccessToken(user), authService.getAccessTokenSeconds());
    }

    private void addRefreshCookie(HttpServletResponse response, String value, long maxAgeSeconds) {
        ResponseCookie cookie = ResponseCookie.from(REFRESH_COOKIE, value)
            .httpOnly(true)
            .secure(cookieSecure)
            .path("/oauth/token")
            .maxAge(maxAgeSeconds)
            .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }
}
