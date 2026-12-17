
package com.shareplate.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.shareplate.backend.model.Claim;
import com.shareplate.backend.model.Donation;
import com.shareplate.backend.model.User;

public interface ClaimRepository extends JpaRepository<Claim, Long> {

    List<Claim> findByNgo(User ngo);

    List<Claim> findByDonation(Donation donation);

    List<Claim> findByStatus(String status);

    boolean existsByDonation(Donation donation);
}
