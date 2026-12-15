package com.ngao.service;

import com.ngao.dto.request.RegisterRequest;
import com.ngao.dto.response.UserAccountResponse;
import com.ngao.entity.UserAccount;
import com.ngao.enums.UserRole;
import com.ngao.exception.BusinessRuleException;
import com.ngao.repository.UserAccountRepository;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.access.AccessDeniedException;

@Service 
@Transactional(readOnly = true) 
public class AuthService {
    private final UserAccountRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    //Constructor injection
    public AuthService(
        UserAccountRepository userRepository,
        PasswordEncoder passwordEncoder
    ){
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    //Register reporter
    @Transactional 
    public UserAccountResponse register(
        RegisterRequest request
    ){
        //Check email availability
        if(userRepository.existsByEmail(request.email())) {
            throw new BusinessRuleException(
                "An account could not be created with the information provided."
            );
        }

        //hash password
        String passwordHash = passwordEncoder.encode(request.password());

        //create a reporter account
        UserAccount account = new UserAccount(
            request.name(),
            request.email(),
            passwordHash,
            UserRole.REPORTER
        );

        //Persist the account to DB
        UserAccount savedAccount;
        try {

            savedAccount = userRepository.saveAndFlush(account);

        } catch (DataIntegrityViolationException exception) {

            throw new BusinessRuleException("An account could not be created with the provided information.");
        }

        //Return safe account information
        return toResponse(savedAccount);
    }
    //retrieves the authenticated user's information

    public UserAccountResponse getCurrentAccount(String email){
        UserAccount account = userRepository.findByEmail(email).orElseThrow(() -> new AccessDeniedException("Account not available"));

        if(!account.isActive()) {
            throw new AccessDeniedException("Account is disabled");
        }
        return toResponse(account);
    }

    //Account response mapping

    private UserAccountResponse toResponse(UserAccount account) {
        return  new UserAccountResponse(
            account.getId(),
            account.getName(),
            account.getEmail(),
            account.getRole(),
            account.getCreatedAt()
        );
    }
}
