package com.studyspace.finder.auth;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.List;

/** auth.allowed-domains: e-mail domains that may sign in, e.g. student.uni.edu */
@ConfigurationProperties(prefix = "auth")
public record AuthProperties(List<String> allowedDomains) {

    public AuthProperties {
        allowedDomains = allowedDomains == null ? List.of()
                : allowedDomains.stream().map(d -> d.trim().toLowerCase()).filter(d -> !d.isEmpty()).toList();
    }
}
