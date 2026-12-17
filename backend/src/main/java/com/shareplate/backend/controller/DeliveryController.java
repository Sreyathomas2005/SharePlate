
package com.shareplate.backend.controller;

import java.util.List;
import java.util.Map;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.shareplate.backend.dto.DeliveryResponse;
import com.shareplate.backend.service.DeliveryService;

@RestController
@RequestMapping("/api/deliveries")
public class DeliveryController {

    private final DeliveryService deliveryService;

    public DeliveryController(DeliveryService deliveryService) {
        this.deliveryService = deliveryService;
    }

    @GetMapping("/available")
    public List<DeliveryResponse> getAvailableDeliveries() {
        return deliveryService.getAvailableDeliveries();
    }

    @PostMapping("/{deliveryId}/accept")
    public DeliveryResponse acceptDelivery(
            @PathVariable Long deliveryId,
            Authentication authentication) {

        return deliveryService.acceptDelivery(
                authentication.getName(), deliveryId);
    }

    @GetMapping("/my")
    public List<DeliveryResponse> getMyDeliveries(
            Authentication authentication) {

        return deliveryService.getMyDeliveries(
                authentication.getName());
    }

    @PostMapping("/{deliveryId}/verify-pickup")
    public DeliveryResponse verifyPickupOtp(
            @PathVariable Long deliveryId,
            @RequestBody Map<String, String> request,
            Authentication authentication) {

        return deliveryService.verifyPickupOtp(
                authentication.getName(),
                deliveryId,
                request.get("otp"));
    }

    @PostMapping("/{deliveryId}/verify-delivery")
    public DeliveryResponse verifyDeliveryOtp(
            @PathVariable Long deliveryId,
            @RequestBody Map<String, String> request,
            Authentication authentication) {

        return deliveryService.verifyDeliveryOtp(
                authentication.getName(),
                deliveryId,
                request.get("otp"));
    }

    @GetMapping("/{deliveryId}/pickup-otp")
    public Map<String, String> getPickupOtp(
            @PathVariable Long deliveryId,
            Authentication authentication) {

        return Map.of(
                "otp",
                deliveryService.getPickupOtp(
                        authentication.getName(), deliveryId));
    }

    @GetMapping("/{deliveryId}/delivery-otp")
    public Map<String, String> getDeliveryOtp(
            @PathVariable Long deliveryId,
            Authentication authentication) {

        return Map.of(
                "otp",
                deliveryService.getDeliveryOtp(
                        authentication.getName(), deliveryId));
    }

    @GetMapping("/donation/{donationId}/pickup-otp")
    public Map<String, String> getPickupOtpByDonation(
            @PathVariable Long donationId,
            Authentication authentication) {

        return Map.of(
                "otp",
                deliveryService.getPickupOtpByDonation(
                        authentication.getName(), donationId));
    }

    @GetMapping("/claim/{claimId}/delivery-otp")
    public Map<String, String> getDeliveryOtpByClaim(
            @PathVariable Long claimId,
            Authentication authentication) {

        return Map.of(
                "otp",
                deliveryService.getDeliveryOtpByClaim(
                        authentication.getName(), claimId));
    }
}
