
package com.shareplate.backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.shareplate.backend.dto.AdminStatsResponse;
import com.shareplate.backend.dto.AdminUserResponse;
import com.shareplate.backend.dto.ClaimResponse;
import com.shareplate.backend.dto.DeliveryResponse;
import com.shareplate.backend.dto.DonationResponse;
import com.shareplate.backend.service.AdminService;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/stats")
    public AdminStatsResponse getStats() {
        return adminService.getStats();
    }

    @GetMapping("/users")
    public List<AdminUserResponse> getAllUsers() {
        return adminService.getAllUsers();
    }

    @GetMapping("/donations")
    public List<DonationResponse> getAllDonations() {
        return adminService.getAllDonations();
    }

    @GetMapping("/claims")
    public List<ClaimResponse> getAllClaims() {
        return adminService.getAllClaims();
    }

    @GetMapping("/deliveries")
    public List<DeliveryResponse> getAllDeliveries() {
        return adminService.getAllDeliveries();
    }

    @GetMapping("/ngos/pending")
    public List<AdminUserResponse> getPendingNgos() {
        return adminService.getPendingNgos();
    }

    @PutMapping("/ngos/{id}/approve")
    public AdminUserResponse approveNgo(@PathVariable Long id) {
        return adminService.approveNgo(id);
    }

    @PutMapping("/ngos/{id}/reject")
    public AdminUserResponse rejectNgo(@PathVariable Long id) {
        return adminService.rejectNgo(id);
    }

    @PutMapping("/users/{id}/block")
    public AdminUserResponse blockUser(@PathVariable Long id) {
        return adminService.blockUser(id);
    }

    @PutMapping("/users/{id}/unblock")
    public AdminUserResponse unblockUser(@PathVariable Long id) {
        return adminService.unblockUser(id);
    }
}
