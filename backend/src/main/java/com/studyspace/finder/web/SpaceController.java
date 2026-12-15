package com.studyspace.finder.web;

import com.studyspace.finder.auth.AuthService;
import com.studyspace.finder.model.ReportLevel;
import com.studyspace.finder.service.SpaceEventBroadcaster;
import com.studyspace.finder.service.SpaceFilter;
import com.studyspace.finder.service.SpaceService;
import com.studyspace.finder.service.SpaceView;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.List;

import static org.springframework.http.HttpHeaders.AUTHORIZATION;

@RestController
@RequestMapping("/api/spaces")
public class SpaceController {

    private final SpaceService spaceService;
    private final SpaceEventBroadcaster broadcaster;
    private final AuthService authService;

    public SpaceController(SpaceService spaceService, SpaceEventBroadcaster broadcaster, AuthService authService) {
        this.spaceService = spaceService;
        this.broadcaster = broadcaster;
        this.authService = authService;
    }

    @GetMapping
    public List<SpaceView> list(@RequestParam(required = false) Boolean quiet,
                                @RequestParam(required = false) Boolean sockets,
                                @RequestParam(required = false) Boolean groupWork,
                                @RequestParam(required = false) Boolean openNow) {
        return spaceService.findAll(new SpaceFilter(quiet, sockets, groupWork, openNow));
    }

    @GetMapping(value = "/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter stream() {
        return broadcaster.subscribe(spaceService.findAll(SpaceFilter.NONE));
    }

    @GetMapping("/{id}")
    public SpaceView get(@PathVariable Long id) {
        return spaceService.findById(id);
    }

    // Reading is open to everyone; changing occupancy needs a signed-in student.

    @PostMapping("/{id}/check-in")
    public SpaceView checkIn(@PathVariable Long id, @RequestHeader(value = AUTHORIZATION, required = false) String auth) {
        return spaceService.checkIn(id, authService.requireUser(auth));
    }

    @PostMapping("/{id}/check-out")
    public SpaceView checkOut(@PathVariable Long id, @RequestHeader(value = AUTHORIZATION, required = false) String auth) {
        return spaceService.checkOut(id, authService.requireUser(auth));
    }

    @PostMapping("/{id}/reports")
    public SpaceView report(@PathVariable Long id, @Valid @RequestBody ReportRequest request,
                            @RequestHeader(value = AUTHORIZATION, required = false) String auth) {
        authService.requireUser(auth);
        return spaceService.report(id, request.level());
    }

    public record ReportRequest(@NotNull ReportLevel level) {
    }
}
