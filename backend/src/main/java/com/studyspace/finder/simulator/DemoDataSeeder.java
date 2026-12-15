package com.studyspace.finder.simulator;

import com.studyspace.finder.model.StudySpace;
import com.studyspace.finder.repository.StudySpaceRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalTime;
import java.util.List;

import static com.studyspace.finder.model.SpaceType.GROUP_ROOM;
import static com.studyspace.finder.model.SpaceType.HALL;
import static com.studyspace.finder.model.SpaceType.LIBRARY;

/** Demo spaces, loaded into the in-memory database at every startup. Replace with real campus data later. */
@Component
public class DemoDataSeeder implements CommandLineRunner {

    private final StudySpaceRepository spaces;

    public DemoDataSeeder(StudySpaceRepository spaces) {
        this.spaces = spaces;
    }

    @Override
    public void run(String... args) {
        if (spaces.count() > 0) {
            return;
        }
        spaces.saveAll(List.of(
                new StudySpace("Main Library – Reading Room", "Main Library", "2nd floor", LIBRARY,
                        "Large silent reading room with long desks and natural light.",
                        120, 74, true, true, false, t(7, 0), t(23, 0), null),
                new StudySpace("Main Library – Ground Floor", "Main Library", "Ground floor", LIBRARY,
                        "Open study area next to the café. Talking at low volume is fine.",
                        60, 51, false, true, true, t(7, 0), t(23, 0), null),
                new StudySpace("Science Library", "Science Building", "1st floor", LIBRARY,
                        "Quiet library with individual carrels and a printer.",
                        40, 18, true, true, false, t(8, 0), t(20, 0), null),
                new StudySpace("Engineering Hall", "Engineering Building", "Ground floor", HALL,
                        "Atrium with tables and sofas. Busy between lectures.",
                        80, 62, false, false, true, t(7, 30), t(21, 0), null),
                new StudySpace("Humanities Hall", "Humanities Building", "1st floor", HALL,
                        "Corridor study benches with a view of the courtyard.",
                        30, 30, false, false, false, t(8, 0), t(19, 0), null),
                new StudySpace("24/7 Study Lounge", "Student Centre", "Basement", HALL,
                        "Always open, with plenty of sockets. Popular at night.",
                        50, 21, false, true, true, t(0, 0), t(0, 0), null),
                new StudySpace("Group Room A", "Main Library", "3rd floor", GROUP_ROOM,
                        "Room for up to 8 people with a whiteboard and a TV screen.",
                        8, 0, false, true, true, t(8, 0), t(22, 0), null),
                new StudySpace("Group Room B", "Main Library", "3rd floor", GROUP_ROOM,
                        "Room for up to 6 people with a whiteboard.",
                        6, 6, false, true, true, t(8, 0), t(22, 0), null),
                new StudySpace("Silent Room", "Science Building", "2nd floor", LIBRARY,
                        "Strict silence, no laptops with loud keyboards. No sockets.",
                        24, 9, true, false, false, t(9, 0), t(18, 0), null)
        ));
    }

    private static LocalTime t(int hour, int minute) {
        return LocalTime.of(hour, minute);
    }
}
