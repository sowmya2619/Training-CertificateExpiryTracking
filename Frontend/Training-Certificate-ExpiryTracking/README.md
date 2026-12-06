# CertTrack React Frontend

React + Vite frontend for the Training & Certification Expiry Tracker Spring Boot API.

## Requirements
- Node.js 18 or newer
- Spring Boot backend running on port 8081 (or update `API_BASE` in `src/App.jsx`)

## Install and run
```bash
npm install
npm run dev
```
Open the URL printed by Vite, normally `http://localhost:5173`.

## Backend endpoints used
- `GET /api/certifications`
- `POST /api/certifications`
- `PUT /api/certifications/{id}`
- `DELETE /api/certifications/{id}`
- `GET /api/certifications/search?employeeName=...&certificationName=...&department=...`

The frontend computes expiry status from `expiryDate`; no extra database column is required.

If your backend port differs, edit:
```js
const API_BASE = "http://localhost:8081/api/certifications";
```
in `src/App.jsx`.

For local development, the Spring controller must allow requests from `http://localhost:5173`. You can temporarily use `@CrossOrigin(origins = "http://localhost:5173")`.
