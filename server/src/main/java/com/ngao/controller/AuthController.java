package com.ngao.controller;

import com.ngao.dto.request.RegisterRequest;
import com.ngao.dto.response.UserAccountResponse;
import com.ngao.service.AuthService;

import jakarta.validation.Valid;

import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.security.core.Authentication;
import org.springframework.security.web.csrf.CsrfToken;

import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController 
@RequestMapping ("/api/auth")
public class AuthController {
    private final AuthService authService;

    //Constructor injection
    public AuthController(AuthService authService){
        this.authService = authService;
    }

    //Register Reporter
    @PostMapping("/register")
    public ResponseEntity<UserAccountResponse> register(
        @Valid @RequestBody RegisterRequest request
    ){
        UserAccountResponse response = authService.register(request);

        return ResponseEntity.status(HttpStatus.CREATED).cacheControl(CacheControl.noStore()).body(response);
    }

    //Current Authenticated account
    @GetMapping("/me")
    public ResponseEntity<UserAccountResponse> getCurrentAccount(
        Authentication authentication
    ) {
        UserAccountResponse response = authService.getCurrentAccount(authentication.getName());

        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(response);
    }

    //CSRF Token
    @GetMapping("/csrf")
    public ResponseEntity<Map<String, String>> getCsrfToken(
            CsrfToken csrfToken
    ) {

        Map<String, String> response = Map.of(

                "token",
                csrfToken.getToken(),

                "headerName",
                csrfToken.getHeaderName(),

                "parameterName",
                csrfToken.getParameterName()

        );

        return ResponseEntity
                .ok()
                .cacheControl(CacheControl.noStore())
                .body(response);

    }

}
