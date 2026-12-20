package com.computer.minesweeper.model;

import lombok.Data;

@Data
public class GameRoom {
    private String code;
    private String player1Username;
    private String player2Username;
    private PlayerProgress player1Progress = new PlayerProgress();
    private PlayerProgress player2Progress = new PlayerProgress();
    private String status = "WAITING";
    private String winner;


    @Data
    public static class PlayerProgress {
        private int revealedPercent = 0;
        private int flagsUsed = 0;
        private int elapsedSeconds = 0;
        private String gameStatus = "ready"; //playing/ won/ lost
    }

}
