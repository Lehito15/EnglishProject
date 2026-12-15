package com.studyspace.finder.auth;

import com.studyspace.finder.model.AppUser;
import com.studyspace.finder.repository.AppUserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.util.Base64;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Pattern;

/**
 * Prototype sign-in: any address in an allowed student domain gets a session token.
 * There is no password or e-mail verification yet, so this only keeps non-students out by
 * honesty. Tokens live in memory and, like the H2 data, are gone after a restart.
 */
@Service
public class AuthService {

    private static final Pattern EMAIL = Pattern.compile("^[a-z0-9._%+-]+@([a-z0-9-]+\\.)+[a-z]{2,}$");
    private static final SecureRandom RANDOM = new SecureRandom();

    private final AppUserRepository users;
    private final AuthProperties properties;
    private final Map<String, Long> sessions = new ConcurrentHashMap<>();

    public AuthService(AppUserRepository users, AuthProperties properties) {
        this.users = users;
        this.properties = properties;
    }

    public record Session(String token, AppUser user) {
    }

    public Session login(String rawEmail) {
        String email = rawEmail == null ? "" : rawEmail.trim().toLowerCase();
        if (!EMAIL.matcher(email).matches()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter a valid e-mail address");
        }
        String domain = email.substring(email.indexOf('@') + 1);
        if (!properties.allowedDomains().contains(domain)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Only student addresses can sign in (@" + String.join(", @", properties.allowedDomains()) + ")");
        }
        AppUser user = users.findByEmail(email).orElseGet(() -> users.save(new AppUser(email)));
        String token = newToken();
        sessions.put(token, user.getId());
        return new Session(token, user);
    }

    public void logout(String authorizationHeader) {
        String token = tokenFrom(authorizationHeader);
        if (token != null) {
            sessions.remove(token);
        }
    }

    /** The signed-in user for an "Authorization: Bearer ..." header, or 401. */
    public AppUser requireUser(String authorizationHeader) {
        String token = tokenFrom(authorizationHeader);
        Long userId = token == null ? null : sessions.get(token);
        if (userId == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Please sign in");
        }
        return users.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Please sign in"));
    }

    private static String tokenFrom(String header) {
        if (header == null || !header.startsWith("Bearer ")) {
            return null;
        }
        return header.substring("Bearer ".length()).trim();
    }

    private static String newToken() {
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}
