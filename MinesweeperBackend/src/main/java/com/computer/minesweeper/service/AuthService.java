package com.computer.minesweeper.service;

import com.computer.minesweeper.dto.UserAuthResponseDTO;
import com.computer.minesweeper.dto.UserLoginRequestDTO;
import com.computer.minesweeper.dto.UserRegisterRequestDTO;
import com.computer.minesweeper.model.User;
import com.computer.minesweeper.repository.UserRepository;
import com.computer.minesweeper.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {
    final private UserRepository userRepository;
    final private PasswordEncoder passwordEncoder;
    final private JwtUtil jwtUtil;


    public UserAuthResponseDTO register(UserRegisterRequestDTO request) {
        if(userRepository.existsByUsername(request.username())) {
            throw new IllegalStateException("Varotojo vardas jau užimtas");
        }

        User user = new User();
        user.setUsername(request.username());
        user.setPassword(passwordEncoder.encode(request.password()));
        userRepository.save(user);

        String token = jwtUtil.generateToken(user.getUsername());
        return new UserAuthResponseDTO(token, user.getUsername());
    }

    public UserAuthResponseDTO login(UserLoginRequestDTO request) {
        User user = userRepository.findByUsername(request.username()).orElseThrow(() -> new IllegalStateException("Neteisingas vardas"));

        if(!passwordEncoder.matches(request.password(), user.getPassword())){
            throw new IllegalStateException("Neteisingas slaptažodis");
        }

        String token = jwtUtil.generateToken(user.getUsername());
        return new UserAuthResponseDTO(token, user.getUsername());
    }


}
