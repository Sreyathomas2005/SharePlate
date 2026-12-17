
package com.shareplate.backend.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.shareplate.backend.dto.DeliveryResponse;
import com.shareplate.backend.model.Delivery;
import com.shareplate.backend.model.User;
import com.shareplate.backend.repository.DeliveryRepository;
import com.shareplate.backend.repository.UserRepository;

@Service
public class DeliveryService {

    private final DeliveryRepository deliveryRepository;
    private final UserRepository userRepository;

    public DeliveryService(
            DeliveryRepository deliveryRepository,
            UserRepository userRepository) {
        this.deliveryRepository = deliveryRepository;
        this.userRepository = userRepository;
    }

    public List<DeliveryResponse> getAvailableDeliveries() {
        return deliveryRepository.findByStatus("PENDING")
                .stream()
                .filter(delivery -> delivery.getVolunteer() == null)
                .map(DeliveryResponse::new)
                .toList();
    }

    @Transactional
    public DeliveryResponse acceptDelivery(String email, Long deliveryId) {

        User volunteer = getUser(email);
        checkVolunteer(volunteer);

        Delivery delivery = getDelivery(deliveryId);

        if (!"PENDING".equals(delivery.getStatus())
                || delivery.getVolunteer() != null) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This delivery is no longer available");
        }

        delivery.setVolunteer(volunteer);
        delivery.setStatus("ASSIGNED");
        delivery.setAssignedAt(LocalDateTime.now());

        return new DeliveryResponse(deliveryRepository.save(delivery));
    }

    public List<DeliveryResponse> getMyDeliveries(String email) {

        User volunteer = getUser(email);
        checkVolunteer(volunteer);

        return deliveryRepository.findByVolunteer(volunteer)
                .stream()
                .map(DeliveryResponse::new)
                .toList();
    }

    @Transactional
    public DeliveryResponse verifyPickupOtp(
            String email, Long deliveryId, String otp) {

        User volunteer = getUser(email);
        checkVolunteer(volunteer);

        Delivery delivery = getDelivery(deliveryId);
        checkAssignedVolunteer(delivery, volunteer);

        if (!"ASSIGNED".equals(delivery.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Pickup verification is not available now");
        }

        if (delivery.getPickupOtp() == null
                || !delivery.getPickupOtp().equals(otp)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Incorrect pickup OTP");
        }

        delivery.setPickupOtp(null);
        delivery.setStatus("PICKED_UP");

        return new DeliveryResponse(deliveryRepository.save(delivery));
    }

    @Transactional
    public DeliveryResponse verifyDeliveryOtp(
            String email, Long deliveryId, String otp) {

        User volunteer = getUser(email);
        checkVolunteer(volunteer);

        Delivery delivery = getDelivery(deliveryId);
        checkAssignedVolunteer(delivery, volunteer);

        if (!"PICKED_UP".equals(delivery.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Delivery verification is not available now");
        }

        if (delivery.getDeliveryOtp() == null
                || !delivery.getDeliveryOtp().equals(otp)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Incorrect delivery OTP");
        }

        delivery.setDeliveryOtp(null);
        delivery.setStatus("DELIVERED");
        delivery.setDeliveredAt(LocalDateTime.now());

        return new DeliveryResponse(deliveryRepository.save(delivery));
    }

    public String getPickupOtp(String email, Long deliveryId) {

        Delivery delivery = getDelivery(deliveryId);

        String donorEmail = delivery.getClaim()
                .getDonation()
                .getDonor()
                .getEmail();

        if (!donorEmail.equals(email)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only the donor can view the pickup OTP");
        }

        if (!"ASSIGNED".equals(delivery.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Pickup OTP is available after volunteer acceptance");
        }

        return delivery.getPickupOtp();
    }

    public String getDeliveryOtp(String email, Long deliveryId) {

        Delivery delivery = getDelivery(deliveryId);

        String ngoEmail = delivery.getClaim()
                .getNgo()
                .getEmail();

        if (!ngoEmail.equals(email)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only the claiming NGO can view the delivery OTP");
        }

        if (!"PICKED_UP".equals(delivery.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Delivery OTP is available after pickup verification");
        }

        return delivery.getDeliveryOtp();
    }

    public String getPickupOtpByDonation(String email, Long donationId) {

        Delivery delivery = deliveryRepository
                .findByClaim_Donation_Id(donationId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Delivery not found"));

        return getPickupOtpForDelivery(email, delivery);
    }

    public String getDeliveryOtpByClaim(String email, Long claimId) {

        Delivery delivery = deliveryRepository
                .findByClaim_Id(claimId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Delivery not found"));

        return getDeliveryOtpForClaim(email, delivery);
    }

    private String getPickupOtpForDelivery(
            String email, Delivery delivery) {

        String donorEmail = delivery.getClaim()
                .getDonation()
                .getDonor()
                .getEmail();

        if (!donorEmail.equals(email)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only the donor can view the pickup OTP");
        }

        if (!"ASSIGNED".equals(delivery.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Pickup OTP is available after volunteer acceptance");
        }

        return delivery.getPickupOtp();
    }

    private String getDeliveryOtpForClaim(
            String email, Delivery delivery) {

        String ngoEmail = delivery.getClaim()
                .getNgo()
                .getEmail();

        if (!ngoEmail.equals(email)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only the claiming NGO can view the delivery OTP");
        }

        if (!"PICKED_UP".equals(delivery.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Delivery OTP is available after pickup verification");
        }

        return delivery.getDeliveryOtp();
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"));
    }

    private Delivery getDelivery(Long deliveryId) {
        return deliveryRepository.findById(deliveryId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Delivery not found"));
    }

    private void checkVolunteer(User user) {
        if (!"VOLUNTEER".equals(user.getRole())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only volunteers can perform this action");
        }
    }

    private void checkAssignedVolunteer(
            Delivery delivery, User volunteer) {

        if (delivery.getVolunteer() == null
                || !delivery.getVolunteer().getId()
                        .equals(volunteer.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "This delivery is not assigned to you");
        }
    }
}
