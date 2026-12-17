
package com.shareplate.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.shareplate.backend.model.Claim;
import com.shareplate.backend.model.Delivery;
import com.shareplate.backend.model.User;

public interface DeliveryRepository extends JpaRepository<Delivery, Long> {

    List<Delivery> findByVolunteer(User volunteer);

    Optional<Delivery> findByClaim(Claim claim);

    Optional<Delivery> findByClaim_Donation_Id(Long donationId);

    Optional<Delivery> findByClaim_Id(Long claimId);

    List<Delivery> findByStatus(String status);
}
