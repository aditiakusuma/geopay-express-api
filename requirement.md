# **🛠 Backend Engineering Challenge: GeoPay Express**

## **1\. Background**

GeoPay Express is a premium location-based service platform. You are required to build a core module to handle new order creations (bookings). The workflow involves multi-branch geographical validation, dynamic pricing calculation, and payment gateway integration.

## **2\. Tech Stack & Requirements**

* **Language:** TypeScript (Node.js/Bun/Deno).  
* **Database:** PostgreSQL.  
* **External API:** Google Places API & Stripe API.  
* **Authentication:** Implement a basic registration and login system to secure the API.

## **3\. Main Feature Specifications**

### **A. Core Booking Engine (POST /api/v1/bookings)**

1. **Automated Branch Assignment:**  
   * The system must automatically identify the most relevant branch to serve the destination coordinates obtained from the google\_place\_id.  
   * Bookings must be rejected if the location is outside the service radius of any available branch.  
2. **Dynamic Tiered Pricing:**  
   The system must calculate costs dynamically based on tiered rules stored in the database. **Hardcoding pricing rules is strictly prohibited.**  
   * **Schema Flexibility:** The database schema must allow administrators to add or modify distance tiers without changing the application code.  
   * **Calculation Model:** Must support a combination of base (flat) fees and progressive (per unit of distance) fees.  
   * *Example Scenario:* Distance 0-5 KM follows a different pricing logic than distance 5-15 KM (progressive).

### **B. Reliability & Compliance (Implicit Challenge)**

1. **Payment Synchronization:** Design a mechanism to ensure that the order status in the database is always synchronized with the Stripe transaction status automatically, even if network disruptions occur during the process.  
2. **Data & Transaction Integrity:** Ensure there are no "dangling transactions" (e.g., successful payment but order data fails to update). The system must be capable of handling duplicate data transmissions from third parties without compromising internal data integrity.  
3. **Cost & Legal Awareness:** Design an efficient strategy for using external APIs to minimize operational costs while respecting the Terms of Service (ToS) of the service providers, particularly regarding privacy and location data retention.

### **C. Simulation Endpoints (Internal Testing)**

Provide manual endpoints to simulate various Stripe statuses to facilitate testing:

1. POST /api/v1/test/simulate-payment-success \-\> Input: payment\_intent\_id.  
2. POST /api/v1/test/simulate-payment-failed \-\> Input: payment\_intent\_id.

## **4\. Acceptance Criteria**

| Criteria | Expectation |
| :---- | :---- |
| **Logic Accuracy** | Pricing calculation is accurate based on distance tiers and consistent rounding. |
| **System Design** | The database schema supports dynamic addition of branches and new pricing rules. |
| **Security** | Sensitive data (passwords) is hashed, and endpoints are protected from unauthorized access or external data manipulation. |
| **Reliability** | The system is resilient to partial failures and can recover data status automatically. |
| **Atomicity** | Critical data status changes are performed as a whole (all-or-nothing). |

## **5\. Expected Outputs**

1. **Source Code:** A private repository (GitHub/GitLab) with modular and type-safe code.  
2. **Database Artifacts:** DDL/Migration files along with **Seeder Data** (Dummy data for various Branches and Pricing Rules).  
3. **Documentation (README):**  
   * Instructions for running the application locally (Docker Compose is highly recommended).  
   * API Documentation (Postman Collection or Swagger).  
   * **Technical Brief:** A brief explanation of your architectural decisions regarding **payment synchronization** and **external API efficiency**.

# **6\. 🎥 Task Submission Requirements**

## **1️Time Limit**

* The maximum development time allowed is **3 (three) calendar days** from the official start date.

---

## **2️Source Code Submission**

* The complete project must be uploaded to a **public GitLab repository**.  
* The repository must be accessible without authentication.  
* The repository must include:  
  * Full application source code  
  * Database migration files  
  * Seeder data  
  * `.env.example` file  
  * Structured and clear `README.md`  
* A clean and meaningful commit history is highly encouraged.

---

## **3️Video Demonstration**

You must provide a video demonstration with the following requirements:

* Maximum duration: **10 minutes**  
* Clear explanation (English preferred)  
* Screen recording must include:  
  * High-level architecture overview  
  * Database schema explanation  
  * Core booking flow execution  
  * Dynamic pricing validation  
  * Stripe payment flow  
  * Simulation endpoints usage  
  * Demonstration of failure handling or recovery mechanism

---

## **4️Video Hosting Requirements**

* The video must be uploaded to a cloud platform (e.g., Google Drive, YouTube Unlisted, Dropbox, etc.).  
* The video link must:  
  * Be publicly accessible (no login required)  
  * Remain accessible for **at least 15 days**

---

## **5️ README Requirement**

* The public video link must be clearly included in the `README.md`.  
* The `README.md` must contain:  
  * Setup & installation instructions  
  * Environment configuration guide  
  * API documentation reference (Swagger or Postman)  
  * A brief technical explanation of architectural decisions

---

