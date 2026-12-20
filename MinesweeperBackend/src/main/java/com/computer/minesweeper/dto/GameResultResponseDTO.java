package com.computer.minesweeper.dto;

import java.time.LocalDateTime;

public record GameResultResponseDTO(Long id,
                                    String username,
                                    String difficulty,
                                    boolean won,
                                    Integer timeSeconds,
                                    LocalDateTime playedAt)
{}
