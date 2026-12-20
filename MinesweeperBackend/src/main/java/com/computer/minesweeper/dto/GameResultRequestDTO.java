package com.computer.minesweeper.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public record GameResultRequestDTO(
        @Pattern(regexp = "easy|medium|hard", message = "Difficulty turi būti easy, medium, hard")
        String difficulty,

        @NotNull(message = "won laukas privalomas")
        boolean won,

        @Min(value = 0, message = "Laikas turi būti teigiamas")
        Integer timeSeconds
) {}
