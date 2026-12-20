package com.computer.minesweeper.controller;

import com.computer.minesweeper.dto.GameResultRequestDTO;
import com.computer.minesweeper.dto.GameResultResponseDTO;
import com.computer.minesweeper.dto.StatsResponseDTO;
import com.computer.minesweeper.service.GameResultService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/scores")
public class GameResultController {

    private final GameResultService gameResultService;

    public GameResultController(GameResultService gameResultService) {
        this.gameResultService = gameResultService;
    }

    @PostMapping
    public ResponseEntity<GameResultResponseDTO> saveResult(
            @Valid @RequestBody GameResultRequestDTO request, Authentication authentication) {
        String username = authentication.getName();
        GameResultResponseDTO saved = gameResultService.saveResult(username, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @GetMapping
    public ResponseEntity<List<GameResultResponseDTO>> getLeaderboard (@RequestParam(defaultValue = "easy") String difficulty) {
        return ResponseEntity.ok(gameResultService.getLeaderboard(difficulty));
    }

    @GetMapping("/stats")
    public ResponseEntity<StatsResponseDTO> getStats(@RequestParam(defaultValue = "easy") String difficulty, Authentication auth) {
        String username = auth.getName();
        return ResponseEntity.ok(gameResultService.getStats(username, difficulty));
    }


}
