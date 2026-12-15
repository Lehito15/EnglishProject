package com.studyspace.finder.auth;

import com.studyspace.finder.model.AppUser;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpHeaders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final AuthProperties properties;

    public AuthController(AuthService authService, AuthProperties properties) {
        this.authService = authService;
        this.properties = properties;
    }

    /** Lets the login screen say which domains are accepted. */
    @GetMapping("/config")
    public AuthConfig config() {
        return new AuthConfig(properties.allowedDomains());
    }

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        AuthService.Session session = authService.login(request.email());
        return new LoginResponse(session.token(), UserView.of(session.user()));
    }

    @GetMapping("/me")
    public UserView me(@RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization) {
        return UserView.of(authService.requireUser(authorization));
    }

    @PostMapping("/logout")
    public void logout(@RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization) {
        authService.logout(authorization);
    }

    public record LoginRequest(@NotBlank String email) {
    }

    public record LoginResponse(String token, UserView user) {
    }

    public record AuthConfig(List<String> allowedDomains) {
    }

    public record UserView(String email, Long checkedInSpaceId) {
        static UserView of(AppUser user) {
            return new UserView(user.getEmail(), user.getCheckedInSpaceId());
        }
    }
}
