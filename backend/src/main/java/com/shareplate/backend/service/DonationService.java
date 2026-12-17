
package com.shareplate.backend.service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.shareplate.backend.dto.DonationRequest;
import com.shareplate.backend.dto.DonationResponse;
import com.shareplate.backend.dto.SmartMatchResponse;
import com.shareplate.backend.model.Donation;
import com.shareplate.backend.model.User;
import com.shareplate.backend.repository.DonationRepository;
import com.shareplate.backend.repository.UserRepository;

@Service
public class DonationService {

    private final DonationRepository donationRepository;
    private final UserRepository userRepository;

    public DonationService(
            DonationRepository donationRepository,
            UserRepository userRepository) {
        this.donationRepository = donationRepository;
        this.userRepository = userRepository;
    }

    public DonationResponse createDonation(
            String email, DonationRequest request) {

        User donor = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Donor not found"));

        if (!"DONOR".equals(donor.getRole())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only donors can create donations");
        }

        if (!request.getExpiryTime().isAfter(LocalDateTime.now())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Expiry time must be in the future");
        }

        Donation donation = new Donation();
        donation.setDonor(donor);
        donation.setFoodName(request.getFoodName());
        donation.setDescription(request.getDescription());
        donation.setQuantity(request.getQuantity());
        donation.setUnit(request.getUnit());
        donation.setPickupAddress(request.getPickupAddress());
        donation.setCity(request.getCity());
        donation.setExpiryTime(request.getExpiryTime());
        donation.setStatus("AVAILABLE");

        Donation saved = donationRepository.save(donation);

        return new DonationResponse(saved);
    }

    public List<DonationResponse> getAvailableDonations() {
        return donationRepository.findByStatus("AVAILABLE")
                .stream()
                .filter(d -> d.getExpiryTime() != null &&
                        d.getExpiryTime().isAfter(LocalDateTime.now()))
                .map(DonationResponse::new)
                .toList();
    }

    public List<DonationResponse> getMyDonations(String email) {

        User donor = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        return donationRepository.findByDonor(donor)
                .stream()
                .map(DonationResponse::new)
                .toList();
    }

    public List<SmartMatchResponse> getSmartMatches(String email) {

        User ngo = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "NGO not found"));

        if (!"NGO".equals(ngo.getRole())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only NGOs can view smart matches");
        }

        if (!ngo.isActive() ||
                !"APPROVED".equals(ngo.getApprovalStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Your NGO account is not approved or active");
        }

        LocalDateTime now = LocalDateTime.now();

        List<SmartMatchResponse> matches = new ArrayList<>();

        List<Donation> donations =
                donationRepository.findByStatus("AVAILABLE");

        for (Donation donation : donations) {

            if (donation.getExpiryTime() == null ||
                    !donation.getExpiryTime().isAfter(now)) {
                continue;
            }

            int score = 0;
            List<String> reasons = new ArrayList<>();

            // City matching: 50 points
            if (ngo.getCity() != null &&
                    donation.getCity() != null &&
                    ngo.getCity().trim().equalsIgnoreCase(
                            donation.getCity().trim())) {

                score += 50;
                reasons.add("Same city");
            }

            // Quantity suitability: 25 points
            if (donation.getQuantity() != null &&
                    donation.getQuantity() > 0) {

                score += 25;
                reasons.add("Food quantity available");
            }

            // Expiry urgency: up to 25 points
            long hoursRemaining = Duration.between(
                    now, donation.getExpiryTime()).toHours();

            if (hoursRemaining <= 6) {
                score += 25;
                reasons.add("Urgent: expires within 6 hours");
            } else if (hoursRemaining <= 24) {
                score += 20;
                reasons.add("Expires within 24 hours");
            } else if (hoursRemaining <= 48) {
                score += 10;
                reasons.add("Expires within 48 hours");
            } else {
                reasons.add("Sufficient time for collection");
            }

            SmartMatchResponse response = new SmartMatchResponse();

            response.setDonationId(donation.getId());
            response.setFoodName(donation.getFoodName());
            response.setDescription(donation.getDescription());
            response.setQuantity(donation.getQuantity());
            response.setUnit(donation.getUnit());
            response.setPickupAddress(donation.getPickupAddress());
            response.setCity(donation.getCity());
            response.setExpiryTime(donation.getExpiryTime());
            response.setDonorName(donation.getDonor().getName());

            response.setMatchScore(score);
            response.setMatchReason(String.join(", ", reasons));

            matches.add(response);
        }

        matches.sort(
                Comparator.comparing(
                        SmartMatchResponse::getMatchScore).reversed()
        );

        return matches;
    }
}
