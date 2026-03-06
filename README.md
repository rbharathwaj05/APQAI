# MediCore - Healthcare AI Portal

MediCore is a full-stack healthcare platform powered by modern web technologies and local AI (Ollama). It provides a seamless interface for patients to book appointments, submit symptoms, and chat with an AI health assistant, while empowering medical staff to triage queries, manage schedules, and review AI-generated clinical summaries.

## 🚀 Key Features

### Patient Experience
- **Symptom Triage**: Submit symptoms for instant AI analysis, summarizing severity and routing to the right department.
- **AI Health Assistant**: Chat with an integrated conversational AI for health advice before consulting a doctor.
- **Appointment Booking**: Find availability and schedule appointments with doctors across various departments.
- **Notification System**: Real-time alerts for appointment confirmations, status changes, and staff replies.
- **Stunning UI**: A warm, clinical, and reassuring interface with modern 3D splash elements.

### Staff & Admin Roles
- **Triage Inbox**: Review patient queries enhanced by AI summaries and urgency scores.
- **AI Reply Drafting**: Let the AI suggest a medical reply based on the patient's symptoms and analysis.
- **Schedule Management**: Doctors & receptionists can view, complete, or cancel appointments.
- **Admin Analytics**: A comprehensive dashboard built with Recharts to monitor system health, triage efficiency, and scheduling trends.

---

## 🏗️ Technology Stack

- **Frontend**: React (Vite), React Router v6, Tailwind CSS, Recharts, Spline (3D), Lucide React.
- **Backend**: Node.js, Express.js.
- **Database**: PostgreSQL hosted on Neon (via Prisma ORM).
- **AI Integration**: Ollama (running locally with the `llama3.2:1b` model) integrated seamlessly into the backend via explicit APIs.
- **Authentication**: JWT-based role-based access control (RBAC).

---

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v18+)
- Local installation of [Ollama](https://ollama.com/) with the model `llama3.2:1b` downloaded (`ollama run llama3.2:1b`).
- A PostgreSQL connection string (from Neon or local instance).

### 1. Backend Setup

1. Open a terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `backend/` directory based on `.env.example`:
   ```env
   PORT=5000
   DATABASE_URL="postgresql://user:password@host/db?sslmode=require"
   JWT_SECRET="your_jwt_secret_key"
   JWT_EXPIRES_IN="7d"

   # Ollama Configuration
   OLLAMA_URL="http://127.0.0.1:11434/api/generate"
   OLLAMA_MODEL="llama3.2:1b"
   ```
4. Push the Prisma schema to the database:
   ```bash
   npx prisma db push
   ```
5. Seed the database with sample data (Doctors, Patients, Queries, Appointments):
   ```bash
   npm run seed
   ```
6. Start the backend server:
   ```bash
   npm run dev
   ```
   *The server should run on http://localhost:5000.*

### 2. Frontend Setup

1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `frontend/` directory (you can copy `.env.example`):
   ```env
   VITE_API_BASE_URL=http://localhost:5000/api
   ```
4. Start the frontend development server:
   ```bash
   npm run dev
   ```
   *The app should be accessible at http://localhost:5173.*

---

## 🔐 Demo Accounts

After running the seed script (`npm run seed`), you can log in with the following default credentials. The universal password is **`password123`**.

- **Admin Analytics**: `admin@medicore.ai`
- **Doctor (Cardiology)**: `dr.rostova@medicore.ai`
- **Doctor (General)**: `dr.webb@medicore.ai`
- **Receptionist**: `sarah@medicore.ai`
- **Patient 1**: `alice@example.com` (Has queries & appointments)
- **Patient 2**: `bob@example.com`

---

## 🎨 Architectural Highlights

1. **Proxy AI Pattern**: The frontend never talks to Ollama directly. All AI traffic is routed securely through the backend, preventing the exposure of LLM models and instructions to the public web.
2. **Contextual AI**: Query logic automatically runs 3 concurrent AI prompts securely in the backend (Summary, Department Routing, Urgency Score), saving doctors massive triage time.

---

## ✨ Features Coming Soon

- **Sockets / WebRTC**: Real-time telemedicine video chat between doctors and patients.
- **Calendar Integrations**: Sync appointments seamlessly to Google or Outlook.
- **Mobile SDK**: Packaging the app natively via React Native wrapper.
