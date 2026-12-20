package com.computer.minesweeper.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UserRegisterRequestDTO(
        @NotBlank(message = "Vartotojo vardas privalomas")
        @Size(min = 3, max = 20, message = "Vardas turi būti 3-20 simbolių")
        String username,
        @NotBlank(message = "Slaptažodis privalomas")
        @Size(min = 6, message = "Slaptažodis turi būti bent 6 simbolių")
        String password
) {}
