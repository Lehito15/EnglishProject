package com.studyspace.finder.service;

import com.studyspace.finder.model.ReportLevel;
import com.studyspace.finder.model.SpaceType;

import java.time.Instant;
import java.time.LocalTime;

/** What the frontend receives, both from REST and the SSE stream. */
public record SpaceView(
        Long id,
        String name,
        String building,
        String floor,
        SpaceType type,
        String description,
        int capacity,
        int occupiedSeats,
        int freeSeats,
        Status status,
        boolean quiet,
        boolean hasSockets,
        boolean groupWork,
        LocalTime openFrom,
        LocalTime openTo,
        boolean openNow,
        String photoUrl,
        Instant lastUpdated,
        Feedback feedback
) {
    public enum Status { FREE, BUSY, FULL }

    /** Crowd-sourced reports from the last {@link SpaceService#FEEDBACK_WINDOW}. */
    public record Feedback(int quiet, int crowded, int full, ReportLevel dominant, Instant lastReportAt) {
        public static final Feedback NONE = new Feedback(0, 0, 0, null, null);
    }
}
