package com.computer.minesweeper.repository;

import com.computer.minesweeper.model.GameResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Optional;

public interface GameResultRepository extends JpaRepository<GameResult, Long> {

    @Query("""
            SELECT g FROM GameResult g 
            WHERE g.difficulty = :difficulty         
            AND g.won = true
            AND g.timeSeconds = (SELECT MIN(g2.timeSeconds) FROM GameResult g2
            WHERE g2.username = g.username
            AND g2.difficulty = :difficulty
            AND g2.won = true)
            ORDER BY g.timeSeconds ASC
            """)
    List<GameResult> findBestPerUserByDifficulty(@Param("difficulty") String difficulty, Pageable pageable);

    long countByUsernameAndDifficultyAndWonTrue(String username, String difficulty);
    long countByUsernameAndDifficultyAndWonFalse(String username, String difficulty);

    Optional<GameResult> findTopByUsernameAndDifficultyAndWonTrueOrderByTimeSecondsAsc(String username, String difficulty);

}
