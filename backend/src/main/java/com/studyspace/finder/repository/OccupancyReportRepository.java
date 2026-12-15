package com.studyspace.finder.repository;

import com.studyspace.finder.model.OccupancyReport;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.List;

public interface OccupancyReportRepository extends JpaRepository<OccupancyReport, Long> {

    List<OccupancyReport> findBySpaceIdAndCreatedAtAfterOrderByCreatedAtDesc(Long spaceId, Instant after);

    List<OccupancyReport> findByCreatedAtAfterOrderByCreatedAtDesc(Instant after);
}
