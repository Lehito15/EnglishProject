package com.studyspace.finder.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

import java.time.Instant;

/** A student, identified only by a university e-mail address (no password in this prototype). */
@Entity
public class AppUser {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String email;

    /** The space the student is checked in to, if any. One at a time. */
    private Long checkedInSpaceId;

    private Instant createdAt;

    protected AppUser() {
    }

    public AppUser(String email) {
        this.email = email;
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public String getEmail() { return email; }
    public Long getCheckedInSpaceId() { return checkedInSpaceId; }
    public void setCheckedInSpaceId(Long checkedInSpaceId) { this.checkedInSpaceId = checkedInSpaceId; }
    public Instant getCreatedAt() { return createdAt; }
}
