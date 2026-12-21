# Roamly – Travel & Stays

React + Vite frontend using Firebase Authentication and Cloud Firestore.

## Setup

1. Install Node.js (use a current LTS release).
2. Open this folder in a terminal.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Copy `.env.example` to `.env` and enter the configuration values for your own Firebase web app.
5. In Firebase Console, enable Email/Password Authentication and create a Firestore database.
6. Publish Firestore Security Rules that match the collections used by this app. Admin access depends on the signed-in user's `users/{uid}` document having `role: "admin"`.
7. Start the development server:

   ```bash
   npm run dev
   ```

## Useful commands

```bash
npm run dev
npm run lint
npm run build
```

## Important application notes

- Host-submitted documents are created in `properties` with `status: "Pending"`.
- The admin property manager can approve or decline submissions.
- The public Stays page displays host properties whose status is `Approved`, alongside the local sample listings.
- Stay and experience bookings are stored in each user's subcollections under `users/{uid}`.
- The current payment flow is a demonstration only. It does not collect or verify real payments.
- Firebase configuration is intentionally not included. Never commit your private `.env` file.
