
package com.shareplate.backend.dto;

import java.time.LocalDateTime;

import com.shareplate.backend.model.Claim;

public class ClaimResponse {

    private Long id;
    private Long donationId;
    private String foodName;
    private String description;
    private Integer quantityRequested;
    private String unit;
    private String pickupAddress;
    private String city;
    private String donorName;
    private String status;
    private LocalDateTime expiryTime;
    private LocalDateTime claimedAt;

    public ClaimResponse(Claim claim) {
        this.id = claim.getId();
        this.donationId = claim.getDonation().getId();
        this.foodName = claim.getDonation().getFoodName();
        this.description = claim.getDonation().getDescription();
        this.quantityRequested = claim.getQuantityRequested();
        this.unit = claim.getDonation().getUnit();
        this.pickupAddress = claim.getDonation().getPickupAddress();
        this.city = claim.getDonation().getCity();
        this.donorName = claim.getDonation().getDonor().getName();
        this.status = claim.getStatus();
        this.expiryTime = claim.getDonation().getExpiryTime();
        this.claimedAt = claim.getClaimedAt();
    }

    public Long getId() { return id; }
    public Long getDonationId() { return donationId; }
    public String getFoodName() { return foodName; }
    public String getDescription() { return description; }
    public Integer getQuantityRequested() { return quantityRequested; }
    public String getUnit() { return unit; }
    public String getPickupAddress() { return pickupAddress; }
    public String getCity() { return city; }
    public String getDonorName() { return donorName; }
    public String getStatus() { return status; }
    public LocalDateTime getExpiryTime() { return expiryTime; }
    public LocalDateTime getClaimedAt() { return claimedAt; }
}
