# VaxBook - Comprehensive Project Documentation

Welcome to **VaxBook**, a full-stack MERN application designed to streamline the process of finding, comparing, and booking vaccine slots at various hospitals. 

This document provides an exhaustive, component-by-component breakdown of the project architecture, design choices, database schema, and core business logic. It is structured to help you understand and explain every detail of the system in an interview setting.

---

## 1. Project Overview & Objective

**The Problem:** Citizens often struggle to find nearby hospitals with specific vaccines in stock, check their daily availability, compare pricing, and book a slot without running into overbooking issues.
**The Solution:** A unified platform with role-based access.
*   **Citizens (Patients)** can search for vaccines by city/pincode, view real-time availability, get alternative suggestions if a vaccine is out of stock, and secure a booking.
*   **Hospital Admins** can manage their hospital's daily vaccine capacity, set dynamic pricing per day, and view incoming citizen bookings.

---

## 2. Technology Stack & Architecture

This application strictly follows the **MERN** architecture:
*   **MongoDB:** NoSQL database used for flexible document storage.
    *   *Note on Setup:* We use `mongodb-memory-server` for this project. This automatically spins up a fresh, in-memory MongoDB instance every time the backend starts, seeding it with mock data immediately. This ensures zero setup friction for anyone reviewing or testing the project.
*   **Express.js:** Fast, unopinionated backend web framework for Node.js used to build the RESTful API.
*   **React (via Vite):** Frontend library for building the user interface. Vite is used instead of Create React App for significantly faster hot-module replacement (HMR) and optimized build times.
*   **Node.js:** JavaScript runtime executing the backend server.

### Other Key Technologies
*   **Mongoose:** Object Data Modeling (ODM) library providing a rigorous schema-based solution to model the application data.
*   **JSON Web Tokens (JWT):** Used for stateless, secure user authentication and role-based route protection.
*   **Vanilla CSS:** Used for styling instead of frameworks like Tailwind, demonstrating a strong grasp of CSS fundamentals, CSS variables (custom properties), Flexbox, CSS Grid, and modern design trends (Glassmorphism).

---

## 3. Database Schema & Data Modeling

The database is divided into 5 core collections to ensure data normalization and efficient querying:

### A. User Model (`models/User.js`)
*   **Fields:** `name`, `email`, `password` (hashed via bcrypt), `role` (`citizen` or `admin`), `hospital` (ObjectId referencing the Hospital model, *only populated if role is admin*).
*   **Logic:** Includes pre-save hooks to hash passwords automatically and a method to compare entered passwords during login.

### B. Hospital Model (`models/Hospital.js`)
*   **Fields:** `name`, `city`, `pincode`.
*   **Purpose:** Acts as the physical location entity. Slots and Admins are tied to this.

### C. Vaccine Model (`models/Vaccine.js`)
*   **Fields:** `name`, `description`.
*   **Purpose:** A "Master List" of vaccines (e.g., Covishield, Covaxin). This prevents data duplication and typos when hospitals add capacities.

### D. Slot Model (`models/Slot.js`)
*   **Fields:** `hospital` (ref), `vaccine` (ref), `date` (String YYYY-MM-DD), `price` (Number), `capacity` (Number), `booked` (Number, default 0).
*   **Logic:** A compound unique index exists on `{ hospital, vaccine, date }` ensuring a hospital cannot create two conflicting capacity records for the exact same vaccine on the exact same day. Availability is calculated dynamically as `(capacity - booked)`.

### E. Booking Model (`models/Booking.js`)
*   **Fields:** `user` (ref), `slot` (ref), `status` (Confirmed/Cancelled), `bookingDate`, `pricePaid`.
*   **Logic:** `pricePaid` is locked in at the time of booking. If an admin changes the slot price tomorrow, the existing booking history is unaffected.

---

## 4. Core Business Logic & Algorithms

### The "Harder Version" Requirement: Intelligent Search & Alternatives
Located in `backend/routes/slotRoutes.js` (`GET /search`).
When a citizen searches for a specific vaccine (e.g., Covaxin) in a specific city:
1.  **Regex Matching:** We use regular expressions to flexibly match the user's query against Hospital Names, Cities, and Pincodes.
2.  **Primary Query:** We fetch slots matching the hospital IDs, the requested date, and the specific `vaccineId`.
3.  **Out of Stock Detection:** The backend iterates through the found slots. If *all* found slots have a capacity where `(capacity - booked) <= 0`, it flags the requested vaccine as out of stock.
4.  **Alternative Suggestion:** If flagged, the backend runs a secondary query to find slots at the *same* matched hospitals, on the *same* date, but where `vaccine != requested_vaccine` AND `(capacity - booked) > 0`.
5.  **Response:** The API returns both arrays (`slots` and `alternatives`). The React frontend dynamically renders a warning UI if alternatives are returned.

### Safe Booking & Preventing Overbooking
Located in `backend/routes/bookingRoutes.js` (`POST /`).
1.  **Capacity Check:** Before creating a booking, the backend explicitly checks if `slot.capacity - slot.booked <= 0`. If true, the request is immediately rejected.
2.  **Duplicate Check:** The system queries the database to ensure the `req.user._id` does not already have an active ('Confirmed') booking for this exact `slotId`.
3.  **Atomic Updates:** The `slot.booked` integer is incremented (`+= 1`) and saved, followed by the creation of the `Booking` document. *(Note: While standard saves are used here for compatibility with the standalone in-memory database, in a production Replica Set environment, this would be wrapped in a Mongoose Session/Transaction to ensure ACID compliance).*

---

## 5. API Endpoints Overview

*   **Auth (`/api/auth`)**
    *   `POST /login`: Validates credentials, returns JWT and user role.
*   **Slots (`/api/slots`)**
    *   `GET /search`: Public route. Takes `query`, `vaccineId`, `date`. Returns available slots and intelligent alternatives.
    *   `GET /admin`: Protected (Admin). Returns all slots across all hospitals.
    *   `POST /`: Protected (Admin). Creates a new daily capacity slot.
*   **Bookings (`/api/bookings`)**
    *   `POST /`: Protected (Citizen). Creates a booking and decrements slot availability.
    *   `GET /mybookings`: Protected (Citizen). Fetches booking history for the logged-in user.
    *   `PUT /:id/cancel`: Protected (Citizen). Cancels a booking and frees up the slot capacity.
    *   `GET /admin`: Protected (Admin). Fetches all bookings to display on the dashboard.

---

## 6. Frontend Architecture (React)

### State Management
*   **Context API (`AuthContext.jsx`):** Used to manage global user state. It wraps the entire application, checking `localStorage` for an existing JWT on initial load. It provides `user`, `login`, and `logout` functions to any component that needs them.

### Routing & Protection
*   **React Router DOM:** Used for Single Page Application (SPA) navigation.
*   **`ProtectedRoute` Component:** A custom wrapper component in `App.jsx`. It checks the `AuthContext`. If no user is logged in, it redirects to `/login`. If a `role` is specified (e.g., `<ProtectedRoute role="admin">`), it verifies the user's role before granting access, ensuring Citizens cannot access the Admin Dashboard.

### Core UI Components
*   **`SearchBar.jsx`:** A controlled component form managing local state for city/pincode, vaccine type, and date. Lifts state up to `Home.jsx` on submit.
*   **`VaccineCard.jsx`:** A reusable presentation component. It dynamically alters its UI (disabling buttons, changing colors to red) if `isOutOfStock` is true. It handles the API call to book a slot and passes a success callback to refresh the parent's data.

### Styling Philosophy (Vanilla CSS)
*   **CSS Variables (`:root`):** Defined in `index.css` to maintain a strict color palette and utility sizes, ensuring absolute consistency across the app without needing a framework.
*   **Glassmorphism:** Achieved using `rgba()` background colors combined with `backdrop-filter: blur(16px)` and subtle white borders (`rgba(255, 255, 255, 0.1)`).
*   **Micro-interactions:** Buttons utilize `transform: scale(0.97)` on `:active` to provide immediate tactile feedback when clicked. Elements fade in on load using custom `@keyframes fadeIn`.

---

## 7. How to run the project locally

1.  Open terminal in the `backend` folder.
2.  Run `npm install` followed by `npm run dev`. (This starts the server on port 5000 and seeds the database).
3.  Open a second terminal in the `frontend` folder.
4.  Run `npm install` followed by `npm run dev`. (This starts the React app on port 5173).
5.  Visit `http://localhost:5173` in your browser.
