package com.studyspace.finder.service;

import com.studyspace.finder.model.StudySpace;

import java.time.LocalTime;

/** Optional filters from GET /api/spaces; null means "don't filter on this". */
public record SpaceFilter(Boolean quiet, Boolean sockets, Boolean groupWork, Boolean openNow) {

    public static final SpaceFilter NONE = new SpaceFilter(null, null, null, null);

    boolean matches(StudySpace s, LocalTime now) {
        return (quiet == null || s.isQuiet() == quiet)
                && (sockets == null || s.isHasSockets() == sockets)
                && (groupWork == null || s.isGroupWork() == groupWork)
                && (openNow == null || s.isOpenAt(now) == openNow);
    }
}
