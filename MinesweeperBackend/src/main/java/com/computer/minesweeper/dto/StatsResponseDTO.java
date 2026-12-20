package com.computer.minesweeper.dto;

public record StatsResponseDTO(
        String difficulty,
        long wins,
        long losses,
        long totalWIns,
        double winRatePercent,
        Integer bestTimeSeconds
)
{}
