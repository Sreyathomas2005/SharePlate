# SharePlate - Smart Food Redistribution Platform

SharePlate is a full-stack web application designed to reduce food waste by connecting food donors with NGOs and volunteers. It helps redistribute surplus food to people in need through a structured donation, claiming, and delivery process.

## Features

### User Roles
- **Donor:** Register, log in, and create food donations.
- **NGO:** Browse available donations and claim food.
- **Volunteer:** Accept delivery assignments and verify pickups and deliveries.
- **Admin:** Backend support for admin account initialization and administration.

### Core Functionality
- Secure user registration and login.
- Role-based dashboards and access control.
- Food donation management.
- NGO donation claiming.
- Volunteer delivery acceptance.
- OTP-based pickup and delivery verification.
- MySQL database integration.
- JWT authentication and BCrypt password encryption.

## How to Use SharePlate

### 1. Donor – Post a Food Donation
1. Register or log in using a DONOR account.
2. Open the donor dashboard.
3. Select the option to add a food donation.
4. Enter the food name, description, quantity, unit, pickup address, city, and expiry time.
5. Submit the donation.
6. Track your posted donations and their status.

### 2. NGO – Browse and Claim Donations
1. Register or log in using an NGO account.
2. Open the NGO dashboard.
3. Browse available food donations.
4. Select a suitable donation.
5. Claim the donation.
6. Track your claimed donations.

### 3. Volunteer – Accept and Complete Deliveries
1. Register or log in using a VOLUNTEER account.
2. Open the volunteer dashboard.
3. View available delivery assignments.
4. Accept a delivery.
5. Collect the food from the donor.
6. Verify pickup using the pickup OTP.
7. Deliver the food to the NGO and verify delivery using the delivery OTP.
8. Complete the delivery process.

### 4. Admin
The application includes backend admin functionality for initializing an administrator account through environment variables. Admin access can be configured separately.

## Complete Workflow

**Donor posts food → NGO claims donation → Volunteer accepts delivery → Pickup OTP verification → Delivery OTP verification → Delivery completed.**

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Java, Spring Boot |
| Database | MySQL |
| Authentication | Spring Security, JWT, BCrypt |
| Build Tools | Maven, npm |
| Version Control | Git, GitHub |

## Project Structure

```text
SharePlate/
â”œâ”€â”€ backend/
â”‚   â”œâ”€â”€ src/
â”‚   â”œâ”€â”€ pom.xml
â”‚   â””â”€â”€ mvnw
â”œâ”€â”€ frontend/
â”‚   â”œâ”€â”€ public/
â”‚   â”œâ”€â”€ src/
â”‚   â”œâ”€â”€ package.json
â”‚   â””â”€â”€ vite.config.js
â”œâ”€â”€ .gitignore
â””â”€â”€ README.md
```

## Prerequisites

- Java 25 or compatible configured Java environment
- Maven
- Node.js and npm
- MySQL 8+

## Setup and Installation

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd SharePlate
```

### 2. Configure MySQL

Create the database:

```sql
CREATE DATABASE shareplate_db;
```

### 3. Configure Backend Environment Variables

Set the following environment variables before starting the backend:

- `DB_PASSWORD` - MySQL password
- `JWT_SECRET` - Secure Base64-encoded JWT signing secret (at least 256 bits)
- `ADMIN_NAME` - Optional admin name
- `ADMIN_EMAIL` - Optional admin email
- `ADMIN_PASSWORD` - Optional admin password

Admin initialization is skipped if admin credentials are not configured.

### 4. Run the Backend

```bash
cd backend
mvn spring-boot:run
```

Backend runs at:

`http://localhost:8081`

### 5. Run the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL displayed in your terminal, usually:

`http://localhost:5173`

## Security

- Passwords are hashed using BCrypt.
- JWT-based stateless authentication.
- Role-based authorization.
- Sensitive credentials are supplied through environment variables and should not be committed.

## Future Enhancements

- Location-based donation discovery.
- Advanced food-to-NGO matching.
- Analytics and impact dashboards.
- Notifications for donation and delivery updates.
- Deployment and cloud database integration.

## Application Screenshots

### 1. Homepage
![SharePlate Homepage](screenshots/01-homepage.png)

### 2. Donation Posted
![Donation Posted](screenshots/02-donation-posted.png)

### 3. Post Donation Form
![Post Donation](screenshots/03-post-donation.png)

### 4. NGO Dashboard
![NGO Dashboard](screenshots/04-ngo-dashboard.png)

### 5. Volunteer Dashboard
![Volunteer Dashboard](screenshots/05-volunteer-dashboard.png)

### 6. Completed Delivery
![Completed Delivery](screenshots/06-delivery-completed.png)

## Author

**Sreya Mary Thomas**  
B.Tech - Computer Science and Engineering  
SRM Institute of Science and Technology
