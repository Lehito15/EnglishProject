package com.studyspace.finder.simulator;

import com.studyspace.finder.repository.StudySpaceRepository;
import com.studyspace.finder.service.SpaceService;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

/**
 * Stands in for real occupancy sensors / Wi-Fi counts: every few seconds a few random spaces
 * gain or lose some people. Turn off with simulator.enabled=false.
 */
@Component
@ConditionalOnProperty(name = "simulator.enabled", havingValue = "true", matchIfMissing = true)
public class SensorSimulator {

    private final StudySpaceRepository spaces;
    private final SpaceService spaceService;

    public SensorSimulator(StudySpaceRepository spaces, SpaceService spaceService) {
        this.spaces = spaces;
        this.spaceService = spaceService;
    }

    @Scheduled(fixedDelayString = "${simulator.interval-ms:4000}", initialDelay = 3000)
    public void tick() {
        ThreadLocalRandom random = ThreadLocalRandom.current();
        List<Long> ids = new ArrayList<>(spaces.findAll().stream().map(s -> s.getId()).toList());
        Collections.shuffle(ids);
        int howMany = random.nextInt(1, 4); // 1-3 spaces per tick
        for (Long id : ids.subList(0, Math.min(howMany, ids.size()))) {
            int delta = random.nextInt(-3, 4); // -3..+3 people
            if (delta != 0) {
                spaceService.applySensorReading(id, delta);
            }
        }
    }
}
