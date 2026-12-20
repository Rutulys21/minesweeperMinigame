package com.computer.minesweeper.websocket;

import com.computer.minesweeper.model.GameRoom;
import com.computer.minesweeper.service.GameRoomService;
import lombok.RequiredArgsConstructor;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

@Component
@RequiredArgsConstructor
public class WebSocketEventListener {
    private final GameRoomService gameRoomService;
    private final SimpMessagingTemplate messagingTemplate;

    @EventListener
    private void handleDisconnect(SessionDisconnectEvent event) {
        StompHeaderAccessor accessor = StompHeaderAccessor.wrap(event.getMessage());

        if(accessor.getUser() == null) return;
        String username = accessor.getUser().getName();

        String roomCode = gameRoomService.getRoomCodeForUser(username);
        if(roomCode == null) return;

        GameRoom room = gameRoomService.getRoom(roomCode);
        if(room == null) return;

        if(!"FINISHED".equals(room.getStatus())) {
            room.setStatus("ABANDONED");
            messagingTemplate.convertAndSend("/topic/room/"+ roomCode, room);
        }
    }



}
