
package com.shareplate.backend.service;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.shareplate.backend.dto.ClaimResponse;
import com.shareplate.backend.model.Claim;
import com.shareplate.backend.model.Delivery;
import com.shareplate.backend.model.Donation;
import com.shareplate.backend.model.User;
import com.shareplate.backend.repository.ClaimRepository;
import com.shareplate.backend.repository.DeliveryRepository;
import com.shareplate.backend.repository.DonationRepository;
import com.shareplate.backend.repository.UserRepository;

@Service
public class ClaimService {

    private final ClaimRepository claimRepository;
    private final DonationRepository donationRepository;
    private final UserRepository userRepository;
    private final DeliveryRepository deliveryRepository;

    private final SecureRandom secureRandom = new SecureRandom();

    public ClaimService(
            ClaimRepository claimRepository,
            DonationRepository donationRepository,
            UserRepository userRepository,
            DeliveryRepository deliveryRepository) {
        this.claimRepository = claimRepository;
        this.donationRepository = donationRepository;
        this.userRepository = userRepository;
        this.deliveryRepository = deliveryRepository;
    }

    @Transactional
    public ClaimResponse claimDonation(String email, Long donationId) {

        User ngo = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        if (!"NGO".equals(ngo.getRole())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only NGOs can claim donations");
        }

        Donation donation = donationRepository.findByIdForUpdate(donationId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Donation not found"));

        if (!"AVAILABLE".equals(donation.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This donation is no longer available");
        }

        if (donation.getExpiryTime() == null ||
                !donation.getExpiryTime().isAfter(LocalDateTime.now())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This donation has expired");
        }

        Claim claim = new Claim();
        claim.setDonation(donation);
        claim.setNgo(ngo);
        claim.setQuantityRequested(donation.getQuantity());
        claim.setStatus("CONFIRMED");
        claim.setClaimedAt(LocalDateTime.now());

        donation.setStatus("CLAIMED");

        donationRepository.save(donation);
        Claim savedClaim = claimRepository.save(claim);

        Delivery delivery = new Delivery();
        delivery.setClaim(savedClaim);
        delivery.setStatus("PENDING");
        delivery.setPickupOtp(generateOtp());
        delivery.setDeliveryOtp(generateOtp());

        deliveryRepository.save(delivery);

        return new ClaimResponse(savedClaim);
    }

    public List<ClaimResponse> getMyClaims(String email) {

        User ngo = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        if (!"NGO".equals(ngo.getRole())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only NGOs can view their claims");
        }

        return claimRepository.findByNgo(ngo)
                .stream()
                .map(ClaimResponse::new)
                .toList();
    }

    private String generateOtp() {
        return String.valueOf(100000 + secureRandom.nextInt(900000));
    }
}
