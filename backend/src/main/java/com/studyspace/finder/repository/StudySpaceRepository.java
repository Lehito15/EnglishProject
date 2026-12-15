package com.studyspace.finder.repository;

import com.studyspace.finder.model.StudySpace;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StudySpaceRepository extends JpaRepository<StudySpace, Long> {
}
