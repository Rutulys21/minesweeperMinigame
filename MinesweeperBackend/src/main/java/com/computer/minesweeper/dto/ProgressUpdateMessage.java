package com.computer.minesweeper.dto;

import lombok.Data;

@Data
public class ProgressUpdateMessage {
    private String username;
    private int revealedPercent;
    private int flagsUsed;
    private int elapsedSeconds;
    private String gameStatus;
}
