
package com.shareplate.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.shareplate.backend.dto.DonationRequest;
import com.shareplate.backend.dto.DonationResponse;
import com.shareplate.backend.dto.SmartMatchResponse;
import com.shareplate.backend.service.DonationService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/donations")
public class DonationController {

    private final DonationService donationService;

    public DonationController(DonationService donationService) {
        this.donationService = donationService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public DonationResponse createDonation(
            @Valid @RequestBody DonationRequest request,
            Authentication authentication) {

        return donationService.createDonation(
                authentication.getName(), request);
    }

    @GetMapping("/available")
    public List<DonationResponse> getAvailableDonations() {
        return donationService.getAvailableDonations();
    }

    @GetMapping("/my")
    public List<DonationResponse> getMyDonations(
            Authentication authentication) {

        return donationService.getMyDonations(
                authentication.getName());
    }

    @GetMapping("/smart-matches")
    public List<SmartMatchResponse> getSmartMatches(
            Authentication authentication) {

        return donationService.getSmartMatches(
                authentication.getName());
    }
}
