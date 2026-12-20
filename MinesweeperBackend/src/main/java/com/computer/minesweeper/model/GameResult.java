package com.computer.minesweeper.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "game_results")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class GameResult {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String username;

    @Column(nullable = false)
    private String difficulty; // "easy" | "medium" | "hard"

    @Column(name = "time_seconds")
    private Integer timeSeconds;

    @Column(nullable = false)
    private LocalDateTime playedAt;

    @Column(nullable = false)
    private boolean won;

    @PrePersist
    protected void onCreate() {
        this.playedAt = LocalDateTime.now();
    }
}