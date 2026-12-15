package com.studyspace.finder.model;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

import java.time.Instant;
import java.time.LocalTime;

@Entity
public class StudySpace {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String building;
    private String floor;

    @Enumerated(EnumType.STRING)
    private SpaceType type;

    private String description;
    private int capacity;
    private int occupiedSeats;
    private boolean quiet;
    private boolean hasSockets;
    private boolean groupWork;
    private LocalTime openFrom;
    private LocalTime openTo;
    private String photoUrl;
    private Instant lastUpdated;

    protected StudySpace() {
    }

    public StudySpace(String name, String building, String floor, SpaceType type, String description,
                      int capacity, int occupiedSeats, boolean quiet, boolean hasSockets, boolean groupWork,
                      LocalTime openFrom, LocalTime openTo, String photoUrl) {
        this.name = name;
        this.building = building;
        this.floor = floor;
        this.type = type;
        this.description = description;
        this.capacity = capacity;
        this.occupiedSeats = occupiedSeats;
        this.quiet = quiet;
        this.hasSockets = hasSockets;
        this.groupWork = groupWork;
        this.openFrom = openFrom;
        this.openTo = openTo;
        this.photoUrl = photoUrl;
        this.lastUpdated = Instant.now();
    }

    /** Sets occupancy clamped to [0, capacity] and bumps lastUpdated. Returns true if the value changed. */
    public boolean changeOccupancy(int newOccupiedSeats) {
        int clamped = Math.max(0, Math.min(capacity, newOccupiedSeats));
        if (clamped == occupiedSeats) {
            return false;
        }
        occupiedSeats = clamped;
        lastUpdated = Instant.now();
        return true;
    }

    public void touch() {
        lastUpdated = Instant.now();
    }

    public boolean isOpenAt(LocalTime time) {
        if (openFrom.equals(openTo)) {
            return true; // 24h
        }
        if (openFrom.isBefore(openTo)) {
            return !time.isBefore(openFrom) && time.isBefore(openTo);
        }
        // overnight, e.g. 08:00 - 02:00
        return !time.isBefore(openFrom) || time.isBefore(openTo);
    }

    public int getFreeSeats() {
        return capacity - occupiedSeats;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getBuilding() { return building; }
    public String getFloor() { return floor; }
    public SpaceType getType() { return type; }
    public String getDescription() { return description; }
    public int getCapacity() { return capacity; }
    public int getOccupiedSeats() { return occupiedSeats; }
    public boolean isQuiet() { return quiet; }
    public boolean isHasSockets() { return hasSockets; }
    public boolean isGroupWork() { return groupWork; }
    public LocalTime getOpenFrom() { return openFrom; }
    public LocalTime getOpenTo() { return openTo; }
    public String getPhotoUrl() { return photoUrl; }
    public Instant getLastUpdated() { return lastUpdated; }
}
