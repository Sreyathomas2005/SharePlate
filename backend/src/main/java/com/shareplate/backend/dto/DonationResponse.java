
package com.shareplate.backend.dto;

import java.time.LocalDateTime;

import com.shareplate.backend.model.Donation;

public class DonationResponse {

    private Long id;
    private Long donorId;
    private String donorName;
    private String foodName;
    private String description;
    private Integer quantity;
    private String unit;
    private String pickupAddress;
    private String city;
    private LocalDateTime expiryTime;
    private LocalDateTime createdAt;
    private String status;

    public DonationResponse(Donation donation) {
        this.id = donation.getId();
        this.donorId = donation.getDonor().getId();
        this.donorName = donation.getDonor().getName();
        this.foodName = donation.getFoodName();
        this.description = donation.getDescription();
        this.quantity = donation.getQuantity();
        this.unit = donation.getUnit();
        this.pickupAddress = donation.getPickupAddress();
        this.city = donation.getCity();
        this.expiryTime = donation.getExpiryTime();
        this.createdAt = donation.getCreatedAt();
        this.status = donation.getStatus();
    }

    public Long getId() { return id; }
    public Long getDonorId() { return donorId; }
    public String getDonorName() { return donorName; }
    public String getFoodName() { return foodName; }
    public String getDescription() { return description; }
    public Integer getQuantity() { return quantity; }
    public String getUnit() { return unit; }
    public String getPickupAddress() { return pickupAddress; }
    public String getCity() { return city; }
    public LocalDateTime getExpiryTime() { return expiryTime; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public String getStatus() { return status; }
}
