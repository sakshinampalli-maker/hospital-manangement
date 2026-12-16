# ArogyaCare HMS — Full-Stack MERN Hospital Management System

A complete **MERN (MongoDB, Express.js, React.js, Node.js)** Hospital Management System featuring a public hospital website, JWT authentication with role-based access control (Admin, Doctor, Receptionist, Patient), OPD queue & vitals, EMR, IPD ward/bed management, E-Prescriptions, Diagnostics Lab, Pharmacy stock, and Billing with printable receipts.

## Architecture

- **`server/`** — Node.js + Express.js REST API + Mongoose ODM (10 MongoDB models, JWT auth, RBAC middleware, automatic initial DB seeding)
- **`client/`** — React 18 + Vite + React Router v6 + Axios + Lucide Icons

## Prerequisites

1. **Node.js** (v18+ recommended) & `npm`
2. **MongoDB** running locally (`mongodb://127.0.0.1:27017`) OR a MongoDB Atlas connection string in `server/.env`

## Setup & Run Locally

### 1. Install Dependencies
```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 2. Start Backend & Frontend
In Terminal 1 (Backend API — auto-seeds demo data on first boot):
```bash
cd server
npm run dev
```

In Terminal 2 (React Frontend):
```bash
cd client
npm run dev
```

Open **http://localhost:5173** in your browser.

> Optional: To reset & re-seed the database anytime, run `npm run seed` inside `server/`.

## Demo Accounts (Password: `password123`)

| Role | Email | Capabilities |
| :--- | :--- | :--- |
| **Admin** | `admin@arogyacare.in` | Full access: Dashboard, Doctors, Depts, Patients, Wards, Pharmacy, Lab, Billing |
| **Doctor** | `doctor@arogyacare.in` | OPD Queue, EMR, Clinical Consultation, E-Prescriptions, Lab Orders, Wards |
| **Receptionist** | `reception@arogyacare.in` | Patient Registration, Appointments, Vitals, Bed Admission/Discharge, Billing |
| **Patient** | `patient@arogyacare.in` | Self-service portal: Book OPD, View Prescriptions, Lab Reports & Invoices |
