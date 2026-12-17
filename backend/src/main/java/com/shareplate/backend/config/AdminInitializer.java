
package com.shareplate.backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.shareplate.backend.model.User;
import com.shareplate.backend.repository.UserRepository;

@Configuration
public class AdminInitializer {

    @Value("${app.admin.name:}")
    private String adminName;

    @Value("${app.admin.email:}")
    private String adminEmail;

    @Value("${app.admin.password:}")
    private String adminPassword;

    @Bean
    CommandLineRunner createAdmin(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        return args -> {

            if (adminEmail == null || adminEmail.isBlank()
                    || adminPassword == null || adminPassword.isBlank()) {
                System.out.println("Admin initialization skipped: credentials not configured.");
                return;
            }

            if (userRepository.existsByEmail(adminEmail)) {
                System.out.println("Admin account already exists.");
                return;
            }

            User admin = new User();

            admin.setName(
                    adminName == null || adminName.isBlank()
                            ? "SharePlate Admin"
                            : adminName
            );

            admin.setEmail(adminEmail);
            admin.setPassword(passwordEncoder.encode(adminPassword));
            admin.setRole("ADMIN");

            admin.setApprovalStatus("APPROVED");
            admin.setActive(true);

            userRepository.save(admin);

            System.out.println("Initial Admin account created successfully.");
        };
    }
}
