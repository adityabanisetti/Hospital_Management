# MediConnect Backend

Backend REST API for **MediConnect – Hospital Appointment Portal** (Phase 1: Patient Registration, Firebase Authentication, User Profile Retrieval, and MySQL Storage).

---

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MySQL (`mysql2/promise` with parameterized queries)
- **Authentication:** Firebase Authentication + Firebase Admin SDK

---

## Project Structure

```text
backend/
├── config/
│   ├── db.js
│   └── firebase.js
├── controllers/
│   └── authController.js
├── database/
│   └── database.sql
├── middleware/
│   └── authMiddleware.js
├── routes/
│   └── authRoutes.js
├── .env
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js
```

---

## Setup Instructions

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. MySQL Database Setup

1. Ensure MySQL Server is installed and running locally.
2. Run the schema script in [`database/database.sql`](database/database.sql):

```bash
mysql -u root -p < database/database.sql
```

This creates the `mediconnect` database and the `users` table (`id`, `firebase_uid`, `full_name`, `email`, `phone`, `role`, `created_at`, `updated_at`). Passwords are **not** stored in MySQL—Firebase Authentication handles passwords.

### 3. Firebase Admin SDK Setup

1. Open the **Firebase Console** and select your project.
2. Enable **Authentication → Sign-in method → Email/Password**.
3. Go to **Project Settings → Service Accounts** and click **Generate new private key**.
4. Copy the values from the downloaded JSON into `backend/.env`:
   - `FIREBASE_PROJECT_ID` ← `project_id`
   - `FIREBASE_CLIENT_EMAIL` ← `client_email`
   - `FIREBASE_PRIVATE_KEY` ← `private_key` (keep wrapped in double quotes with `\n` escapes)
5. Never commit `.env` or service-account JSON files to Git.

### 4. Configure Environment Variables

Fill in `backend/.env` using `backend/.env.example` as a reference:

```env
PORT=5000
CORS_ORIGIN=http://localhost:5173

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=mediconnect

FIREBASE_PROJECT_ID=your-firebase-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

### 5. Run the Server

- Development (with `nodemon`):
  ```bash
  npm run dev
  ```
- Production:
  ```bash
  npm start
  ```

---

## Frontend Integration Guide

### Base URL & CORS

- **API Base URL:** `http://localhost:5000`
- **Allowed Frontend Origin:** `http://localhost:5173` (Vite dev server)

### Authentication & Token Flow

1. **Register (Patient):**
   - Frontend calls Firebase Client SDK `createUserWithEmailAndPassword(auth, email, password)`.
   - Frontend retrieves the ID token via `const idToken = await userCredential.user.getIdToken()`.
   - Frontend sends `POST /api/auth/register` with `Authorization: Bearer <idToken>` and `{ full_name, phone }`.
   - Backend verifies the Firebase token, extracts `uid` and `email`, assigns `role = 'patient'` on the server, and inserts the user into MySQL.
2. **Login:**
   - Frontend calls Firebase Client SDK `signInWithEmailAndPassword(auth, email, password)`.
   - Frontend obtains the fresh ID token via `await user.getIdToken()`.
   - Frontend calls `GET /api/auth/me` with `Authorization: Bearer <idToken>` to load the user's MySQL profile and `role`.
3. **Password Reset & Sign-Out:**
   - Handled directly on the frontend using Firebase Client SDK (`sendPasswordResetEmail`, `signOut`).

### Authorization Header

Send the Firebase ID token on every protected request:

```http
Authorization: Bearer <FIREBASE_ID_TOKEN>
Content-Type: application/json
```

---

## API Reference

### 1. Health Check

`GET /api/health`

**Response (`200 OK`):**
```json
{
  "success": true,
  "status": "ok",
  "service": "mediconnect-backend",
  "timestamp": "2026-12-17T14:35:00.000Z",
  "dependencies": {
    "mysql": "connected",
    "firebase": "initialized"
  }
}
```

---

### 2. Patient Registration

`POST /api/auth/register`

**Headers:**
```http
Authorization: Bearer <FIREBASE_ID_TOKEN>
Content-Type: application/json
```

**Request Body:**
```json
{
  "full_name": "Jane Doe",
  "phone": "+1 555-010-9988"
}
```

> **Note:** Do not send `role`. Public self-registration always assigns `patient` on the server. Attempting to send `doctor` or `admin` returns `403 Forbidden`.

**Example Frontend Fetch Call:**
```js
const idToken = await auth.currentUser.getIdToken();

const response = await fetch('http://localhost:5000/api/auth/register', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${idToken}`,
  },
  body: JSON.stringify({
    full_name: 'Jane Doe',
    phone: '+1 555-010-9988',
  }),
});

const data = await response.json();
```

**Success Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Patient registered successfully",
  "user": {
    "id": 1,
    "firebase_uid": "abc123firebaseUid",
    "full_name": "Jane Doe",
    "email": "jane.doe@example.com",
    "phone": "+1 555-010-9988",
    "role": "patient",
    "created_at": "2026-12-17T14:35:10.000Z",
    "updated_at": "2026-12-17T14:35:10.000Z"
  }
}
```

---

### 3. Get Logged-in User Profile

`GET /api/auth/me`

**Headers:**
```http
Authorization: Bearer <FIREBASE_ID_TOKEN>
```

**Example Frontend Fetch Call:**
```js
const idToken = await auth.currentUser.getIdToken();

const response = await fetch('http://localhost:5000/api/auth/me', {
  method: 'GET',
  headers: {
    Authorization: `Bearer ${idToken}`,
  },
});

const data = await response.json();
```

**Success Response (`200 OK`):**
```json
{
  "success": true,
  "user": {
    "id": 1,
    "firebase_uid": "abc123firebaseUid",
    "full_name": "Jane Doe",
    "email": "jane.doe@example.com",
    "phone": "+1 555-010-9988",
    "role": "patient",
    "created_at": "2026-12-17T14:35:10.000Z",
    "updated_at": "2026-12-17T14:35:10.000Z"
  }
}
```

---

### Error Responses

All errors return JSON in this format:

```json
{
  "success": false,
  "message": "Human-readable error description"
}
```

| Status | Meaning |
| --- | --- |
| `400` | Missing or invalid input fields (e.g., `full_name`, malformed JSON) |
| `401` | Missing, malformed, invalid, or expired Firebase ID token |
| `403` | Disallowed role in self-registration or insufficient role permissions |
| `404` | Route not found or user profile not yet registered in MySQL |
| `409` | Duplicate registration (Firebase UID or email already exists) |
| `500` | Unexpected server error |
| `503` | MySQL or Firebase Admin SDK credentials are not configured |
