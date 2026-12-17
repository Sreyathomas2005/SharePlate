
package com.shareplate.backend.dto;

public class AuthResponse {

    private String token;
    private Long userId;
    private String name;
    private String email;
    private String role;
    private String approvalStatus;
    private boolean active;

    public AuthResponse() {}

    public AuthResponse(
            String token,
            Long userId,
            String name,
            String email,
            String role,
            String approvalStatus,
            boolean active) {

        this.token = token;
        this.userId = userId;
        this.name = name;
        this.email = email;
        this.role = role;
        this.approvalStatus = approvalStatus;
        this.active = active;
    }

    public String getToken() { return token; }
    public Long getUserId() { return userId; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getRole() { return role; }
    public String getApprovalStatus() { return approvalStatus; }
    public boolean isActive() { return active; }
}
