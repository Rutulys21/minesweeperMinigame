package com.computer.minesweeper.service;

import com.computer.minesweeper.dto.GameResultRequestDTO;
import com.computer.minesweeper.dto.GameResultResponseDTO;
import com.computer.minesweeper.dto.StatsResponseDTO;
import com.computer.minesweeper.model.GameResult;
import com.computer.minesweeper.repository.GameResultRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class GameResultService {
    private final GameResultRepository gameResultRepository;

    public GameResultResponseDTO saveResult(String username, GameResultRequestDTO request) {
        if(request.won() && request.timeSeconds() == null) {
            throw new IllegalArgumentException("Laimėjimui privalomas timeSeconds");
        }

        GameResult result = new GameResult();
        result.setUsername(username);
        result.setDifficulty(request.difficulty());
        result.setWon(request.won());
        result.setTimeSeconds(request.won() ? request.timeSeconds() : null);

        GameResult saved = gameResultRepository.save(result);

        return toDto(saved);
    }

    public List<GameResultResponseDTO> getLeaderboard(String difficulty) {
        Pageable top10 = PageRequest.of(0,10);
        return gameResultRepository.findBestPerUserByDifficulty(difficulty, top10)
                .stream().map(this::toDto).collect(Collectors.toList());
    }

    public StatsResponseDTO getStats(String username, String difficulty) {
        long wins = gameResultRepository.countByUsernameAndDifficultyAndWonTrue(username, difficulty);
        long loses = gameResultRepository.countByUsernameAndDifficultyAndWonFalse(username, difficulty);
        long total = wins + loses;

        double winRate = total == 0 ? 0 : Math.round((double) wins / total * 1000.0 ) / 10.0;
        Integer bestTime = gameResultRepository.
                findTopByUsernameAndDifficultyAndWonTrueOrderByTimeSecondsAsc(username, difficulty).map(GameResult::getTimeSeconds).orElse(null);

        return new StatsResponseDTO(difficulty,wins,loses,total,winRate,bestTime);
    }

    private GameResultResponseDTO toDto(GameResult result) {
        return new GameResultResponseDTO(
                result.getId(),
                result.getUsername(),
                result.getDifficulty(),
                result.isWon(),
                result.getTimeSeconds(),
                result.getPlayedAt());
    }
}
