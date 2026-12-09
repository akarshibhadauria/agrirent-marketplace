# AgriRent Marketplace

Full-stack agricultural equipment rental marketplace connecting farmers and equipment owners with geospatial proximity discovery, dual-role workflows, smart escrow state management, and simulated dynamic IoT device activation.

## Architecture Diagram

```text
+-------------------------------------------------------------------+
|                     Client Layer (Browser)                        |
|        Next.js (App Router), TypeScript, Tailwind CSS             |
+---------------------------------+---------------------------------+
                                  |
             HTTPS / REST APIs & Real-Time Events (Socket.io)
                                  |
                                  v
+-------------------------------------------------------------------+
|                      Application Backend                          |
|         Node.js, Express.js, JWT Auth, Middleware, Controllers    |
|  +-----------------------+  +------------------+  +------------+  |
|  | Geo Proximity Search  |  | Escrow State Mgt |  | 6-Digit    |  |
|  | ($geoNear)            |  | HELD_IN_ESCROW / |  | IoT Sim    |  |
|  |                       |  | RELEASED / etc.  |  | Activation |  |
|  +-----------------------+  +------------------+  +------------+  |
+---------------------------------+---------------------------------+
                                  |
                           Mongoose ODM
                                  |
                                  v
+-------------------------------------------------------------------+
|                        Database Layer                             |
|                     MongoDB (Users, Equipment,                    |
|                        Bookings / Escrow)                         |
+-------------------------------------------------------------------+
Tech Stack
Frontend: Next.js (App Router), TypeScript, Tailwind CSS

Backend: Node.js, Express.js, REST APIs, Socket.io

Database & Auth: MongoDB, Mongoose, JWT Authentication

Key Features
Equipment Discovery & Proximity Search: Browse, filter, and list agricultural machinery with location-based proximity search ($geoNear).

Dual-Role Workflows: Dedicated flows for equipment owners and renters/farmers.

Smart Escrow State Machine: Tracks booking payment and rental states cleanly across HELD_IN_ESCROW, RELEASED, DISPUTED, and REFUNDED.

Simulated 6-Digit IoT Activation: Dynamic 6-digit activation code flow for equipment handover and rental session start.

Project Structure
backend/ — Express server, routes, controllers, models, middleware, and database config

frontend-next/ — Next.js App Router frontend (app/, components/, lib/, types/)

README.md — Project overview, architecture, and setup guide

Local Setup
1. Backend
Bash
cd backend
npm install
# Configure .env with PORT, MONGO_URI, and JWT_SECRET
npm run dev
2. Frontend
Bash
cd frontend-next
npm install
# Configure .env.local with NEXT_PUBLIC_API_URL
npm run dev
Deployment
Backend & Frontend: Can be deployed together on Render (backend and frontend-next services).
