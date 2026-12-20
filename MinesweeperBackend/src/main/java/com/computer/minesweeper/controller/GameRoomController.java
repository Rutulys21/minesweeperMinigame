package com.computer.minesweeper.controller;

import com.computer.minesweeper.service.GameRoomService;
import lombok.RequiredArgsConstructor;
import com.computer.minesweeper.model.GameRoom;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/rooms")
@RequiredArgsConstructor
public class GameRoomController {
    private final GameRoomService gameRoomService;
    private final SimpMessagingTemplate messagingTemplate;

    @PostMapping
    public ResponseEntity<?> createRoom(Authentication authentication) {
        GameRoom room = gameRoomService.createRoom(authentication.getName());
        return ResponseEntity.ok(room);
    }

    @PostMapping("/{code}/join")
    public ResponseEntity<?> joinRoom(@PathVariable String code, Authentication authentication) {
        try {
            GameRoom room = gameRoomService.joinRoom(code, authentication.getName());
            messagingTemplate.convertAndSend("/topic/room" + code, room);
            return ResponseEntity.ok(room);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(404).body(e.getMessage());
        } catch (IllegalStateException e) {
            return ResponseEntity.status(409).body(e.getMessage());
        }
    }

    @GetMapping("/{code}")
    public ResponseEntity<?> getRoom(@PathVariable String code) {
        GameRoom room = gameRoomService.getRoom(code);
        if(room == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(room);
    }
}
