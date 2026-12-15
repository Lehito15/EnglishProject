package com.studyspace.finder.model;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(indexes = @Index(columnList = "spaceId, createdAt"))
public class OccupancyReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long spaceId;

    @Enumerated(EnumType.STRING)
    private ReportLevel level;

    private Instant createdAt;

    protected OccupancyReport() {
    }

    public OccupancyReport(Long spaceId, ReportLevel level) {
        this.spaceId = spaceId;
        this.level = level;
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public Long getSpaceId() { return spaceId; }
    public ReportLevel getLevel() { return level; }
    public Instant getCreatedAt() { return createdAt; }
}
