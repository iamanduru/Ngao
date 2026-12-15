package com.ngao.entity;

import com.ngao.enums.UserRole;
import jakarta.persistence.*;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(
        name = "users",
        uniqueConstraints = {
                @UniqueConstraint (
                        name = "uk_users_email",
                        columnNames = "email"
                )
        }
)

public class UserAccount {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;


    @Column (
        nullable  = false,
        length = 60
    )

    private String name;

    @Column (
        nullable = false,
        unique = true,
        length = 150
    )
    private String email;

    @Column (
        name = "password_hash",
        nullable = false,
        length = 255
    )
    private String passwordHash;

    @Enumerated (EnumType.STRING)
    @Column (
        nullable = false,
        length = 20
    )
    private UserRole role;

    @Column(
        name = "is_active",
        nullable = false
    )
    private boolean active = true;

    @Column (
        name = "created_at",
        nullable = false,
        updatable = false
    )
    private LocalDateTime createdAt;

    @Column  (
        name = "updated_at",
        nullable = false
    )
    private LocalDateTime updatedAt;

    //No argument constructor for JPA
    protected UserAccount() {

    }

    public UserAccount(
        String name,
        String email,
        String passwordHash,
        UserRole role
    ) {
        this.name = name;
        this.email = email;
        this.passwordHash = passwordHash;
        this.role = role;
        this.active = true;
    }

    @PrePersist 
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public UUID getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }
    public void setEmail(String email) {
        this.email = email;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public void setPasswordHash(String passwordHash) {
        this.passwordHash = passwordHash;
    }

    public UserRole getRole() {
        return role;
    }

    public void setRole(UserRole role) {
        this.role = role;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

}
