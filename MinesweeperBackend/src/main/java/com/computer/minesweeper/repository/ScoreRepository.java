package com.computer.minesweeper.repository;

import com.computer.minesweeper.model.GameResult;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ScoreRepository extends JpaRepository<GameResult, Long> {
    // Top 10 scores by difficulty
    List<GameResult> findTop10ByDifficultyOrderByTimeSecondsAsc(String difficulty);
}
