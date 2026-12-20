package com.computer.minesweeper.controller;

import com.computer.minesweeper.dto.ProgressUpdateMessage;
import com.computer.minesweeper.model.GameRoom;
import com.computer.minesweeper.service.GameRoomService;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.security.Principal;

@Controller
@RequiredArgsConstructor
public class GameSocketController {
    private final GameRoomService gameRoomService;
    private final SimpMessagingTemplate messagingTemplate;

    @MessageMapping("/room/{code}/progress")
    public void handleProgress(@DestinationVariable String code, @Payload ProgressUpdateMessage message, Principal principal) {
        GameRoom room = gameRoomService.getRoom(code);
        if (room == null) return;

        String actualUsername = principal.getName();

        GameRoom.PlayerProgress progress;
        GameRoom.PlayerProgress opponentProgress;
        if(actualUsername.equals(room.getPlayer1Username())) {
            progress = room.getPlayer1Progress();
            opponentProgress = room.getPlayer2Progress();
        } else if (actualUsername.equals(room.getPlayer2Username())) {
            progress = room.getPlayer2Progress();
            opponentProgress = room.getPlayer1Progress();
        } else {
            return; // nepažįstamas žaidėjas, ignoruojam
        }

        progress.setRevealedPercent(message.getRevealedPercent());
        progress.setFlagsUsed(message.getFlagsUsed());
        progress.setElapsedSeconds(message.getElapsedSeconds());
        progress.setGameStatus(message.getGameStatus());

        boolean thisPlayerFinished = isFinished(progress.getGameStatus());
        boolean opponentFinished = isFinished(opponentProgress.getGameStatus());

        if("won".equals(progress.getGameStatus())  && room.getWinner() == null) {
            room.setWinner(actualUsername);
        }

        if(thisPlayerFinished && opponentFinished) {
            room.setStatus("FINISHED");
        }

        messagingTemplate.convertAndSend("/topic/room/" + code, room);
        gameRoomService.checkRoom(code);
    }

    private boolean isFinished(String gameStatus) {
        return "won".equals(gameStatus) || "lost".equals(gameStatus);
    }
}
