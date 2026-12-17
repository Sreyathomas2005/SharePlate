
package com.shareplate.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.shareplate.backend.dto.ClaimResponse;
import com.shareplate.backend.service.ClaimService;

@RestController
@RequestMapping("/api/claims")
public class ClaimController {

    private final ClaimService claimService;

    public ClaimController(ClaimService claimService) {
        this.claimService = claimService;
    }

    @PostMapping("/{donationId}")
    @ResponseStatus(HttpStatus.CREATED)
    public ClaimResponse claimDonation(
            @PathVariable Long donationId,
            Authentication authentication) {

        return claimService.claimDonation(
                authentication.getName(), donationId);
    }

    @GetMapping("/my")
    public List<ClaimResponse> getMyClaims(
            Authentication authentication) {

        return claimService.getMyClaims(authentication.getName());
    }
}
