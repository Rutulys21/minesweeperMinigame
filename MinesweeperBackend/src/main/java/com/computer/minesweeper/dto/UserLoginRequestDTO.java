package com.computer.minesweeper.dto;

import jakarta.validation.constraints.NotBlank;

public record UserLoginRequestDTO(
        @NotBlank String username,
        @NotBlank String password
) {
}
