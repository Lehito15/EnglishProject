package com.studyspace.finder.service;

import com.studyspace.finder.model.AppUser;
import com.studyspace.finder.model.OccupancyReport;
import com.studyspace.finder.model.ReportLevel;
import com.studyspace.finder.model.StudySpace;
import com.studyspace.finder.repository.AppUserRepository;
import com.studyspace.finder.repository.OccupancyReportRepository;
import com.studyspace.finder.repository.StudySpaceRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalTime;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.function.IntUnaryOperator;
import java.util.stream.Collectors;

/**
 * All occupancy changes (check-in/out, simulated sensors) go through here, so every change
 * is saved and pushed to connected clients. Mutations are synchronized: one instance, a demo.
 */
@Service
public class SpaceService {

    public static final Duration FEEDBACK_WINDOW = Duration.ofMinutes(30);
    /** At or above this share of free seats a space is "free"; below it (but not 0) it is "busy". */
    private static final double FREE_THRESHOLD = 0.3;

    private final StudySpaceRepository spaces;
    private final OccupancyReportRepository reports;
    private final AppUserRepository users;
    private final SpaceEventBroadcaster broadcaster;

    public SpaceService(StudySpaceRepository spaces, OccupancyReportRepository reports,
                        AppUserRepository users, SpaceEventBroadcaster broadcaster) {
        this.spaces = spaces;
        this.reports = reports;
        this.users = users;
        this.broadcaster = broadcaster;
    }

    public List<SpaceView> findAll(SpaceFilter filter) {
        Map<Long, List<OccupancyReport>> recentReports = reports
                .findByCreatedAtAfterOrderByCreatedAtDesc(Instant.now().minus(FEEDBACK_WINDOW))
                .stream()
                .collect(Collectors.groupingBy(OccupancyReport::getSpaceId));
        LocalTime now = LocalTime.now();
        return spaces.findAll().stream()
                .filter(s -> filter.matches(s, now))
                .sorted(Comparator.comparing(StudySpace::getId))
                .map(s -> toView(s, recentReports.getOrDefault(s.getId(), List.of())))
                .toList();
    }

    public SpaceView findById(Long id) {
        return toView(get(id));
    }

    /** Takes a seat for the user; if they were checked in somewhere else, that seat is freed first. */
    public synchronized SpaceView checkIn(Long id, AppUser user) {
        StudySpace space = get(id);
        if (id.equals(user.getCheckedInSpaceId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You are already checked in to " + space.getName());
        }
        if (space.getFreeSeats() <= 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "No free seats left in " + space.getName());
        }
        if (user.getCheckedInSpaceId() != null) {
            spaces.findById(user.getCheckedInSpaceId()).ifPresent(previous -> changeOccupancy(previous, n -> n - 1));
        }
        user.setCheckedInSpaceId(id);
        users.save(user);
        return changeOccupancy(space, n -> n + 1);
    }

    public synchronized SpaceView checkOut(Long id, AppUser user) {
        StudySpace space = get(id);
        if (!id.equals(user.getCheckedInSpaceId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You are not checked in to " + space.getName());
        }
        user.setCheckedInSpaceId(null);
        users.save(user);
        // Clamped at 0: the simulated sensors may already have counted the student out.
        return changeOccupancy(space, n -> n - 1);
    }

    /** Used by the sensor simulator: moves occupancy by delta, clamped to [0, capacity]. */
    public synchronized void applySensorReading(Long id, int delta) {
        StudySpace space = get(id);
        changeOccupancy(space, n -> n + delta);
    }

    public SpaceView report(Long id, ReportLevel level) {
        StudySpace space = get(id);
        reports.save(new OccupancyReport(space.getId(), level));
        space.touch();
        spaces.save(space);
        SpaceView view = toView(space);
        broadcaster.publish(view);
        return view;
    }

    private SpaceView changeOccupancy(StudySpace space, IntUnaryOperator change) {
        if (space.changeOccupancy(change.applyAsInt(space.getOccupiedSeats()))) {
            spaces.save(space);
            SpaceView view = toView(space);
            broadcaster.publish(view);
            return view;
        }
        return toView(space);
    }

    private StudySpace get(Long id) {
        return spaces.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Study space " + id + " not found"));
    }

    private SpaceView toView(StudySpace s) {
        return toView(s, reports.findBySpaceIdAndCreatedAtAfterOrderByCreatedAtDesc(
                s.getId(), Instant.now().minus(FEEDBACK_WINDOW)));
    }

    private SpaceView toView(StudySpace s, List<OccupancyReport> recentReports) {
        return new SpaceView(
                s.getId(), s.getName(), s.getBuilding(), s.getFloor(), s.getType(), s.getDescription(),
                s.getCapacity(), s.getOccupiedSeats(), s.getFreeSeats(), statusOf(s),
                s.isQuiet(), s.isHasSockets(), s.isGroupWork(),
                s.getOpenFrom(), s.getOpenTo(), s.isOpenAt(LocalTime.now()),
                s.getPhotoUrl(), s.getLastUpdated(), feedbackOf(recentReports));
    }

    private static SpaceView.Status statusOf(StudySpace s) {
        if (s.getFreeSeats() <= 0) {
            return SpaceView.Status.FULL;
        }
        double freeShare = (double) s.getFreeSeats() / s.getCapacity();
        return freeShare >= FREE_THRESHOLD ? SpaceView.Status.FREE : SpaceView.Status.BUSY;
    }

    /** recentReports must be sorted newest first. */
    private static SpaceView.Feedback feedbackOf(List<OccupancyReport> recentReports) {
        if (recentReports.isEmpty()) {
            return SpaceView.Feedback.NONE;
        }
        Map<ReportLevel, Long> counts = recentReports.stream()
                .collect(Collectors.groupingBy(OccupancyReport::getLevel, Collectors.counting()));
        // Most reported level wins; on a tie, the level of the newest report among the tied ones.
        long max = counts.values().stream().mapToLong(Long::longValue).max().orElse(0);
        ReportLevel dominant = recentReports.stream()
                .map(OccupancyReport::getLevel)
                .filter(level -> counts.get(level) == max)
                .findFirst()
                .orElse(null);
        return new SpaceView.Feedback(
                counts.getOrDefault(ReportLevel.QUIET, 0L).intValue(),
                counts.getOrDefault(ReportLevel.CROWDED, 0L).intValue(),
                counts.getOrDefault(ReportLevel.FULL, 0L).intValue(),
                dominant,
                recentReports.get(0).getCreatedAt());
    }
}
