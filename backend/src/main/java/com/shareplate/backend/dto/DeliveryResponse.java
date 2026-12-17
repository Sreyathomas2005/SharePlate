
package com.shareplate.backend.dto;

import java.time.LocalDateTime;

import com.shareplate.backend.model.Delivery;

public class DeliveryResponse {

    private Long id;
    private Long claimId;
    private Long donationId;
    private String foodName;
    private String donorName;
    private String ngoName;
    private String pickupAddress;
    private String city;
    private Integer quantity;
    private String unit;
    private String status;
    private LocalDateTime expiryTime;
    private LocalDateTime assignedAt;

    public DeliveryResponse(Delivery delivery) {

        this.id = delivery.getId();
        this.claimId = delivery.getClaim().getId();
        this.donationId = delivery.getClaim().getDonation().getId();
        this.foodName = delivery.getClaim().getDonation().getFoodName();
        this.donorName = delivery.getClaim().getDonation().getDonor().getName();
        this.ngoName = delivery.getClaim().getNgo().getName();
        this.pickupAddress = delivery.getClaim().getDonation().getPickupAddress();
        this.city = delivery.getClaim().getDonation().getCity();
        this.quantity = delivery.getClaim().getQuantityRequested();
        this.unit = delivery.getClaim().getDonation().getUnit();
        this.status = delivery.getStatus();
        this.expiryTime = delivery.getClaim().getDonation().getExpiryTime();
        this.assignedAt = delivery.getAssignedAt();
    }

    public Long getId() { return id; }
    public Long getClaimId() { return claimId; }
    public Long getDonationId() { return donationId; }
    public String getFoodName() { return foodName; }
    public String getDonorName() { return donorName; }
    public String getNgoName() { return ngoName; }
    public String getPickupAddress() { return pickupAddress; }
    public String getCity() { return city; }
    public Integer getQuantity() { return quantity; }
    public String getUnit() { return unit; }
    public String getStatus() { return status; }
    public LocalDateTime getExpiryTime() { return expiryTime; }
    public LocalDateTime getAssignedAt() { return assignedAt; }
}
