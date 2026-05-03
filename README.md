# ESG-FP Real-Time Monitoring System

A comprehensive monitoring system for Environmental, Social, and Governance (ESG) metrics for Zimbabwean commercial banks.

## Architecture

- **Frontend**: Next.js 14 with Tailwind CSS
- **Backend**: Node.js/Express with MongoDB
- **Database**: MongoDB
- **Containerization**: Docker & Docker Compose

## Features

- Real-time ESG scoring and monitoring
- Advanced risk prediction engine
- Interactive heatmap for indicator adoption
- Profit attribution and valuation calculator
- Compliance tracking
- Multi-year Excel (XLSX) Report Export with mock historical data (2018-2026)
- Dark mode support

## Prerequisites

- Node.js 18+
- Docker and Docker Compose (recommended)
- MongoDB (if running without Docker)
- npm or yarn

## Getting Started

### Method 1: Using Docker (Recommended)

The easiest way to run the entire stack (Frontend, Backend, and MongoDB) without worrying about local dependencies is using Docker Compose.

1. Ensure Docker Desktop is installed and running on your machine.
2. From the root directory of the project, run:
   ```bash
   docker-compose up --build
   ```
3. Once all containers are running, you can access:
   - **Frontend Dashboard**: [http://localhost:3000](http://localhost:3000)
   - **Backend API**: [http://localhost:5000](http://localhost:5000)

### Method 2: Local Development

If you prefer to run the services locally without Docker, follow these steps:

#### 1. Database Setup
Make sure you have a local instance of MongoDB running on your machine (default port `27017`).

#### 2. Backend Setup
```bash
cd backend
npm install
```
Create a `.env` file in the `backend` directory with the following variables:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/esg_monitoring
CORS_ORIGIN=http://localhost:3000
JWT_SECRET=your_super_secret_key_12345
```
Start the backend server:
```bash
npm run dev
```

#### 3. Frontend Setup
Open a new terminal window:
```bash
cd frontend
npm install
```
Create a `.env.local` file in the `frontend` directory:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```
Start the frontend application:
```bash
npm run dev
```
The application will be available at [http://localhost:3000](http://localhost:3000).

## Generating Reports
To test the Excel report generation feature, navigate to the dashboard, select **Excel (XLSX)** format under the Reports section, and download it. The report contains data for banks spanning from 2018 to 2026.