package com.computer.minesweeper.service;

import com.computer.minesweeper.model.GameRoom;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class GameRoomService {
    private final Map<String, GameRoom> rooms = new ConcurrentHashMap<>();
    private final String CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private final SecureRandom random = new SecureRandom();
    private final Map<String, String> usernameToRoom = new ConcurrentHashMap<>();

    private final Map<String, Long> roomLastActivity = new ConcurrentHashMap<>();

    public GameRoom createRoom(String creatorUsername) {
        String code = generateUniqueCode();
        GameRoom room = new GameRoom();
        room.setCode(code);
        room.setPlayer1Username(creatorUsername);
        rooms.put(code, room);
        usernameToRoom.put(creatorUsername, code);
        checkRoom(code);
        return room;
    }

    public GameRoom joinRoom(String code, String joinerUsername) {
        GameRoom room = rooms.get(code);
        if(room == null) {
            throw new IllegalArgumentException("Kambarys neegzistuoja");
        }
        if(room.getPlayer2Username() != null) {
            throw new IllegalArgumentException(("Kambarys jau pilnas"));
        }

        room.setPlayer2Username(joinerUsername);
        room.setStatus("IN_PROGRESS");
        usernameToRoom.put(joinerUsername, code);
        checkRoom(code);
        return room;
    }

    public GameRoom getRoom(String code) {
        return rooms.get(code);
    }

    public String getRoomCodeForUser(String username) {
        return usernameToRoom.get(username);
    }

    public void checkRoom(String code) {
        roomLastActivity.put(code, System.currentTimeMillis());
    }

    @Scheduled(fixedRate = 60_000)
    public void cleanupOldRooms() {
        long cutOff = System.currentTimeMillis() - (30 * 60 * 1000);
        rooms.keySet().stream()
                .filter(code -> {
                    Long lastActivity = roomLastActivity.get(code);
                    return lastActivity == null || lastActivity < cutOff;
                }).toList().forEach(this::removeRoom);
    }

    public void removeRoom(String code) {
        GameRoom room = rooms.get(code);
        if(room != null) {
            usernameToRoom.remove(room.getPlayer1Username());
            usernameToRoom.remove(room.getPlayer2Username());
            rooms.remove(code);
        }
    }

    public String generateUniqueCode() {
        String code;
        do {
            StringBuilder sb = new StringBuilder();
            for(int i = 0; i < 6; i++) {
                sb.append(CHARS.charAt(random.nextInt(CHARS.length())));
            }
            code = sb.toString();
        } while (rooms.containsKey(code));

        return code;
    }
}
