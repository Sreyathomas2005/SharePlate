
package com.shareplate.backend.dto;

public class AdminStatsResponse {

    private long totalUsers;
    private long totalDonations;
    private long totalClaims;
    private long totalDeliveries;

    public AdminStatsResponse(
            long totalUsers,
            long totalDonations,
            long totalClaims,
            long totalDeliveries) {

        this.totalUsers = totalUsers;
        this.totalDonations = totalDonations;
        this.totalClaims = totalClaims;
        this.totalDeliveries = totalDeliveries;
    }

    public long getTotalUsers() { return totalUsers; }
    public long getTotalDonations() { return totalDonations; }
    public long getTotalClaims() { return totalClaims; }
    public long getTotalDeliveries() { return totalDeliveries; }
}
