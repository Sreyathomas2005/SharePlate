
package com.shareplate.backend.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.shareplate.backend.dto.AdminStatsResponse;
import com.shareplate.backend.dto.AdminUserResponse;
import com.shareplate.backend.dto.ClaimResponse;
import com.shareplate.backend.dto.DeliveryResponse;
import com.shareplate.backend.dto.DonationResponse;
import com.shareplate.backend.model.User;
import com.shareplate.backend.repository.ClaimRepository;
import com.shareplate.backend.repository.DeliveryRepository;
import com.shareplate.backend.repository.DonationRepository;
import com.shareplate.backend.repository.UserRepository;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final DonationRepository donationRepository;
    private final ClaimRepository claimRepository;
    private final DeliveryRepository deliveryRepository;

    public AdminService(
            UserRepository userRepository,
            DonationRepository donationRepository,
            ClaimRepository claimRepository,
            DeliveryRepository deliveryRepository) {

        this.userRepository = userRepository;
        this.donationRepository = donationRepository;
        this.claimRepository = claimRepository;
        this.deliveryRepository = deliveryRepository;
    }

    public AdminStatsResponse getStats() {
        return new AdminStatsResponse(
            userRepository.count(),
            donationRepository.count(),
            claimRepository.count(),
            deliveryRepository.count()
        );
    }

    public List<AdminUserResponse> getAllUsers() {
        return userRepository.findAll()
            .stream()
            .map(AdminUserResponse::new)
            .toList();
    }

    public List<DonationResponse> getAllDonations() {
        return donationRepository.findAll()
            .stream()
            .map(DonationResponse::new)
            .toList();
    }

    public List<ClaimResponse> getAllClaims() {
        return claimRepository.findAll()
            .stream()
            .map(ClaimResponse::new)
            .toList();
    }

    public List<DeliveryResponse> getAllDeliveries() {
        return deliveryRepository.findAll()
            .stream()
            .map(DeliveryResponse::new)
            .toList();
    }

    public List<AdminUserResponse> getPendingNgos() {
        return userRepository.findAll()
            .stream()
            .filter(user ->
                user.getRole().equals("NGO") &&
                user.getApprovalStatus().equals("PENDING")
            )
            .map(AdminUserResponse::new)
            .toList();
    }

    public AdminUserResponse approveNgo(Long id) {
        User user = getUser(id);

        if (!user.getRole().equals("NGO")) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "This account is not an NGO"
            );
        }

        user.setApprovalStatus("APPROVED");

        return new AdminUserResponse(userRepository.save(user));
    }

    public AdminUserResponse rejectNgo(Long id) {
        User user = getUser(id);

        if (!user.getRole().equals("NGO")) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "This account is not an NGO"
            );
        }

        user.setApprovalStatus("REJECTED");

        return new AdminUserResponse(userRepository.save(user));
    }

    public AdminUserResponse blockUser(Long id) {
        User user = getUser(id);

        if (user.getRole().equals("ADMIN")) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN, "Admin accounts cannot be blocked here"
            );
        }

        user.setActive(false);

        return new AdminUserResponse(userRepository.save(user));
    }

    public AdminUserResponse unblockUser(Long id) {
        User user = getUser(id);

        user.setActive(true);

        return new AdminUserResponse(userRepository.save(user));
    }

    private User getUser(Long id) {
        return userRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "User not found"
            ));
    }
}
