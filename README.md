# CitySync — Unified Digital Platform for Inter-Departmental Cooperation & Citizen Grievance Redressal

<p align="center">
  <img src="https://img.shields.io/badge/Platform-CitySync%20Ecosystem-blue?style=for-the-badge&logo=civicrm&logoColor=white" alt="CitySync Platform" />
  <img src="https://img.shields.io/badge/Architecture-Dual--Portal%20System-emerald?style=for-the-badge&logo=blueprint&logoColor=white" alt="Dual Portal System" />
  <img src="https://img.shields.io/badge/Node.js-18%2B%20%7C%20Express%205-green?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js Express 5" />
  <img src="https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 18" />
  <img src="https://img.shields.io/badge/Vite-6.0-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 6" />
  <img src="https://img.shields.io/badge/TailwindCSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Database-MongoDB%20Atlas%20%2F%20Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB Atlas" />
  <img src="https://img.shields.io/badge/GIS-Leaflet%20%26%20OpenStreetMap-199900?style=for-the-badge&logo=openstreetmap&logoColor=white" alt="GIS Integration" />
  <img src="https://img.shields.io/badge/Auth-JWT%20%26%20Bcrypt-orange?style=for-the-badge&logo=jsonwebtokens&logoColor=white" alt="JWT Auth" />
  <img src="https://img.shields.io/badge/i18n-English%20%26%20हिन्दी-red?style=for-the-badge&logo=googletranslate&logoColor=white" alt="Bilingual i18n" />
</p>

> **"One Platform. One City. No More Digging in the Dark."**  
> *A unified civic governance and spatial coordination ecosystem combining an Inter-Departmental Infrastructure Coordination Platform with an official Citizen Grievance & Civic Redressal Portal to end the chronic "dig–repair–dig" cycle across modern smart cities.*

---

## 📑 Table of Contents

1. [Urban Problem Statement & The Chronic Digging Crisis](#-urban-problem-statement)
2. [The CitySync Solution: Dual-Portal Ecosystem](#-the-citysync-solution-dual-portal-ecosystem)
3. [Key Stakeholders & Implementing Agencies](#-key-stakeholders--implementing-agencies)
4. [Ecosystem Architecture & Data Flow](#-ecosystem-architecture--data-flow)
5. [Core Platform 1: Inter-Departmental Coordination Portal](#-core-platform-1-inter-departmental-coordination-portal)
   - [GIS Spatial Registry & Geotagged Projects](#1-gis-spatial-registry--geotagged-projects)
   - [Algorithmic Conflict Detection Engine (Haversine & Temporal)](#2-algorithmic-conflict-detection-engine)
   - [Project Scheduling, Timeline APIs & Utility Sequencing](#3-project-scheduling-timeline-apis--utility-sequencing)
   - [Cross-Department Resource & Equipment Sharing](#4-cross-department-resource--equipment-sharing)
   - [Project Milestones & Field Task Tracking](#5-project-milestones--field-task-tracking)
   - [Staff Citizen Grievance Management (`/grievances`)](#6-staff-citizen-grievance-management-grievances)
   - [Multi-Tier Role-Based Access Control (RBAC) & User Management](#7-multi-tier-role-based-access-control-rbac--user-management)
   - [Real-Time Collision Alerts & Immutable Audit Trail](#8-real-time-collision-alerts--immutable-audit-trail)
   - [Machine Learning Delay & Risk Prediction (Planned)](#9-machine-learning-delay--risk-prediction-planned)
6. [Core Platform 2: CitySyncPublic — Citizen Grievance Portal](#-core-platform-2-citysyncpublic--citizen-grievance-portal)
   - [Geo-Tagged Photo Reporting & Pin-Drop Map Picker](#1-geo-tagged-photo-reporting--pin-drop-map-picker)
   - [Public Civic Transparency Map (`/map`)](#2-public-civic-transparency-map-map)
   - ["Before & After" Resolution Verification](#3-before--after-resolution-verification)
   - [Satisfaction Ratings (1-5 Stars) & Re-Open Workflow](#4-satisfaction-ratings-1-5-stars--re-open-workflow)
   - ["I Am Also Facing This" Community Upvoting (+1)](#5-i-am-also-facing-this-community-upvoting-1)
   - [Dynamic SLA Clocks & Overdue Breach Indicators](#6-dynamic-sla-clocks--overdue-breach-indicators)
   - [In-Portal Notification Center & Profile Management](#7-in-portal-notification-center--profile-management)
   - [Self-Service Password Recovery with 6-Digit OTP](#8-self-service-password-recovery-with-6-digit-otp)
7. [Bilingual Support, Responsive Layout & Institutional Zero-Blue Design](#-bilingual-support-responsive-layout--institutional-zero-blue-design)
8. [Technology Stack](#-technology-stack)
9. [Repository Directory Structure](#-repository-directory-structure)
10. [Quickstart & Installation Guide](#-quickstart--installation-guide)
11. [Pre-Seeded Demo Accounts & Credentials](#-pre-seeded-demo-accounts--credentials)
12. [Automated Testing & Verification](#-automated-testing--verification)
13. [Complete REST API Reference](#-complete-rest-api-reference)
    - [Inter-Departmental Platform APIs (Port 5000)](#inter-departmental-platform-apis-port-5000)
    - [CitySyncPublic Citizen APIs (Port 5001)](#citysyncpublic-citizen-apis-port-5001)
14. [Role & Permissions Matrix](#-role--permissions-matrix)
15. [The 5-Part "Dig-Later" Policy Framework](#-the-5-part-dig-later-policy-framework)
16. [Statutory Governance & Institutional Model](#-statutory-governance--institutional-model)
17. [Capstone Team Roles & Module Distribution](#-capstone-team-roles--module-distribution)
18. [Git Collaboration & Branching Strategy](#-git-collaboration--branching-strategy)
19. [License & Academic Attribution](#-license--academic-attribution)

---

## 🏙️ Urban Problem Statement

Modern municipal governance is characterized by extreme administrative fragmentation. Line departments and utility concessionaires—including the Public Works Department (PWD), Water Supply & Sewerage Board (WSSB), Electricity Distribution Companies (DISCOMs), City Gas Utilities, Metro Rail Corporations, and Telecom Operators—plan, budget, and execute capital civil works inside departmental silos without shared spatial visibility.

This structural disconnect triggers the chronic **"dig–repair–dig" cycle** that plagues urban centers:

```
[1. Municipal PWD]       ────> Lays fresh bituminous asphalt on an arterial road (₹1.5 Crore budget)
           │
           ▼ (60 days later)
[2. City Gas Utility]    ────> Trench-cuts fresh road to lay underground natural gas pipes
           │
           ▼ (90 days later)
[3. Water Board (WSSB)]  ────> Excavates the same road corridor to replace a ruptured trunk sewer main
           │
           ▼ (45 days later)
[4. Electricity DISCOM]  ────> Micro-trenches across the pavement to install high-tension underground feeder cables
           │
           ▼
[Crisis Outcome]         ────> Road structural integrity is destroyed, crater-sized potholes proliferate,
                               taxpayer funds are squandered repeatedly, and traffic gridlock paralyzes the city.
```

### Quantifiable Damages of Uncoordinated Road Excavations:
* **Taxpayer Waste:** Billions in municipal revenues are lost annually resurfacing asphalt roadways that are destroyed within weeks by neighboring utilities.
* **Economic & Productivity Losses:** Repeated trenching generates severe vehicular congestion, supply-chain delays, public transit detours, and commercial disruption.
* **Public Health Hazards & Air Pollution:** Continuous unpaved dirt trenches and debris elevate airborne particulate matter ($\text{PM}_{2.5}$ and $\text{PM}_{10}$), triggering respiratory illnesses.
* **Severe Infrastructure Damage & Outages:** Heavy backhoes and excavators from one agency regularly slice optical fiber backbones, puncture pressurized water trunks, or sever power lines due to zero sub-surface visibility.
* **Citizen Frustration & Low Trust:** Citizens have no transparent channel to track why roads are repeatedly destroyed or hold contractors accountable for delayed restoration.

---

## 💡 The CitySync Solution: Dual-Portal Ecosystem

**CitySync** delivers a unified, digital-first municipal coordination and public transparency ecosystem structured into two seamlessly integrated platforms sharing one MongoDB database:

```mermaid
flowchart TD
    subgraph CitySync Ecosystem
        subgraph Portal 1: Municipal Staff & Admin Portal [Port 5173 / Port 5000]
            StaffUI["React 18 Municipal Coordination Dashboard"]
            StaffAuth["RBAC: City Admin, Department Heads, Field Officers"]
            ConflictEngine["Haversine Spatial & Temporal Conflict Engine"]
            Scheduler["Project Registry, Milestones & Tasks Engine"]
            MachineryPool["Cross-Department Heavy Machinery Pool"]
            StaffGrievance["Staff Citizen Grievance Intake, Dispatch & Closure"]
            AuditTrail["Immutable Audit Logger & Real-Time Alerts"]
        end

        subgraph Portal 2: CitySyncPublic — Citizen Grievance Portal [Port 5174 / Port 5001]
            CitizenUI["Bilingual Citizen Portal (English & हिन्दी)"]
            CitizenAuth["Citizen Registration, JWT & 6-Digit OTP Recovery"]
            GISPublicMap["Interactive Civic Transparency Map (/map)"]
            PinDropMap["Pin-Drop Map Picker (Leaflet & GPS Auto-Pin)"]
            BeforeAfter["Before & After Photo Resolution Verification"]
            RatingsReopen["5-Star Satisfaction Ratings & Re-Open Escalations"]
            Upvoting["Community '+1 Facing This' Upvoting Engine"]
            SLATracker["Dynamic SLA Clocks & Overdue Breach Alerts"]
        end

        subgraph Shared Civic Database [MongoDB - Citysync]
            ProjectsColl[("Projects, Milestones & Tasks")]
            ConflictsColl[("Detected Collisions")]
            GrievancesColl[("Citizen Grievances")]
            UsersColl[("Staff, Departments & Citizen Accounts")]
            AuditColl[("System Audit Trail & Notifications")]
        end

        StaffUI --> StaffAuth --> ConflictEngine & Scheduler & MachineryPool & StaffGrievance
        ConflictEngine & Scheduler & MachineryPool & StaffGrievance --> ProjectsColl & ConflictsColl & GrievancesColl & AuditColl

        CitizenUI --> CitizenAuth --> PinDropMap & GISPublicMap & BeforeAfter & RatingsReopen & Upvoting
        PinDropMap & BeforeAfter & RatingsReopen & Upvoting --> GrievancesColl

        GrievancesColl -.->|"Auto-routes complaints to Staff Grievances Inbox"| StaffGrievance
        StaffGrievance -.->|"Sends assignment & closure alerts to Citizen Bell"| CitizenUI
    end
```

1. **Municipal Inter-Departmental Portal (`/frontend` on Port 5173 + `/backend` on Port 5000):**  
   An authoritative planning, conflict detection, machinery requisition, milestone tracking, and grievance dispatch cockpit for municipal commissioners, department heads, and field officers.
2. **CitySyncPublic Citizen Portal (`/CitySyncPublic/frontend` on Port 5174 + `/CitySyncPublic/backend` on Port 5001):**  
   A dedicated public redressal web portal empowering residents to pinpoint road hazards, upload photo evidence, monitor real-time SLA repair clocks, upvote urgent neighborhood issues, and verify repair quality.

---

## 🏛️ Key Stakeholders & Implementing Agencies

| Agency | Domain & Primary Responsibilities | Sub-Surface & Right-of-Way Impact |
|---|---|---|
| **Municipal Corporation (ULB)** | City roads, storm-water drainage networks, solid waste management, street lighting | Surface paving, open culverts, roadside gutters |
| **Water Supply & Sewerage Board (WSSB)** | Pressurized potable water trunk lines, sewer collectors, treatment facilities | Deep open-trench excavations ($1.5\text{m} - 3.5\text{m}$ depth) |
| **Electricity DISCOM** | High/low-tension feeder cables, substations, underground conduits, street transformers | Medium-depth trenches ($0.8\text{m} - 1.2\text{m}$ depth) |
| **Public Works Department (PWD)** | Transit corridors, arterial expressways, bypasses, flyovers, grade separators | Heavy pavement excavation, structural foundation piling |
| **Metro Rail / Transit Authority** | Mass rapid transit viaducts, underground tunnels, multi-modal transport hubs | Deep sub-surface tunneling, multi-year right-of-way diversions |
| **City Gas & Telecom Concessionaires** | Piped natural gas (PNG) steel pipelines, optical fiber duct networks | Horizontal directional drilling (HDD), micro-trenching |
| **Residents & Commuters** | Public reporting, local road defect monitoring, resolution verification | End users affected by road damage and traffic congestion |

---

## 🏗️ Ecosystem Architecture & Data Flow

```mermaid
sequenceDiagram
    autonumber
    actor Citizen as Citizen (CitySyncPublic)
    participant PubFront as Public Frontend (:5174)
    participant PubBack as Public Backend (:5001)
    participant DB as MongoDB (Citysync)
    participant StaffBack as Staff Backend (:5000)
    actor DeptHead as Department Head (PWD/WSSB)
    actor Officer as Field Officer
    actor Admin as City Administrator (ICC)

    Note over Citizen,PubBack: 1. Citizen Grievance Intake & Dual Notification
    Citizen->>PubFront: Snaps photo of hazardous pothole & pins GPS location
    PubFront->>PubBack: POST /api/citizen/grievances/submit (Multipart + GPS)
    PubBack->>DB: Saves Grievance (assigns PWD, sets 48h SLA deadline)
    PubBack->>DB: Writes notification to staff & citizen notification collections
    PubBack->>Citizen: Returns tracking ticket (e.g., GRV-2026-1011)

    Note over DeptHead,StaffBack: 2. Department Project Proposal & Conflict Detection
    DeptHead->>StaffBack: Submits pipeline expansion project (lat/lng, dates, budget)
    StaffBack->>StaffBack: Runs Haversine distance & temporal window collision check
    alt Conflict Detected (Distance <= 500m & Overlapping Dates)
        StaffBack->>DB: Creates Conflict record (Severity: CRITICAL / HIGH)
        StaffBack->>Admin: Dispatches automated collision alert notification
        Admin->>StaffBack: Reviews & resolves conflict with joint coordination notes
    else No Conflict Detected
        StaffBack->>DB: Saves project & logs entry in immutable audit trail
    end

    Note over DeptHead,Citizen: 3. Staff Dispatch & Citizen Verification Loop
    DeptHead->>StaffBack: POST /api/grievances/:id/assign (assigns Field Officer)
    Officer->>StaffBack: PATCH /api/grievances/:id (in_progress -> resolved + remarks)
    StaffBack->>DB: Saves resolution & notifies citizen portal bell
    Citizen->>PubFront: Inspects Before & After evidence side-by-side
    Citizen->>PubBack: Submits 5-star rating (or requests Re-open if repair failed)
```

---

## 🚀 Core Platform 1: Inter-Departmental Coordination Portal

### 1. GIS Spatial Registry & Geotagged Projects
* **Central Spatial Database:** Replaces scattered spreadsheets with an interactive GIS map (`MapPage.jsx` & `MapView.jsx`) powered by **Leaflet.js** and **OpenStreetMap**.
* **Precise Geospatial Metadata:** Every civil project proposal supports GPS coordinates (`latitude` & `longitude`), street address, administrative ward/zone, budget, and priority.
* **Multi-Layer Dynamic Filtering:** Filter projects and shared equipment depots in real time by department and status.

### 2. Algorithmic Conflict Detection Engine
Whenever a project is created, updated, or dry-run simulated (`POST /api/conflicts/check`), CitySync executes a dual-layer collision detection engine ([conflictDetector.js](file:///e:/Capstone/CitySync/backend/src/utils/conflictDetector.js)):

#### A. Temporal Overlap Condition:
Two civil works projects $A$ and $B$ collide temporally if and only if their execution dates intersect:
$$\text{Temporal Collision} \iff (\text{Start}_A \le \text{End}_B) \land (\text{End}_A \ge \text{Start}_B)$$

#### B. Spatial Proximity (Great-Circle Haversine Formula):
The engine calculates the spherical surface distance $d$ between project locations $(lat_1, lon_1)$ and $(lat_2, lon_2)$:
$$a = \sin^2\left(\frac{\Delta \phi}{2}\right) + \cos(\phi_1) \cdot \cos(\phi_2) \cdot \sin^2\left(\frac{\Delta \lambda}{2}\right)$$
$$c = 2 \cdot \text{atan2}\left(\sqrt{a}, \sqrt{1-a}\right)$$
$$d = R \cdot c \quad (\text{where Earth's mean radius } R = 6,371,000\text{ meters})$$

#### C. Conflict Severity Matrix:
* 🔴 **Critical Severity:** $d \le 150\text{ meters}$ with overlapping dates OR either project has `critical` priority.
* 🟠 **High Severity:** $150\text{m} < d \le 500\text{ meters}$ with overlapping dates.
* 🟡 **Medium Severity:** Date overlaps within the same administrative municipal ward/zone.
* 🟢 **Low Severity:** Adjacent project timeline overlaps outside immediate impact buffers.

### 3. Project Scheduling, Timeline APIs & Utility Sequencing
* **Timeline & Calendar APIs:** Exposes grouped timeline (`/api/projects/schedule/timeline`) and monthly calendar (`/api/projects/schedule/calendar`) schedule endpoints alongside the project registry table (`ProjectsPage.jsx`) and dry-run conflict checks (`POST /api/conflicts/check`).
* **Standardized Utility Sequencing:** Supports the logical civil engineering hierarchy for shared corridors:
  $$\text{Deep Sewer / Water Trunks} \longrightarrow \text{Shallow Gas / Power / Telecom Ducts} \longrightarrow \text{Sub-base Compaction} \longrightarrow \text{Final Bituminous Carpet}$$
* **Conflict Hold & Resolution:** Flagged collisions require explicit review and resolution notes (`PUT /api/conflicts/:id/resolve`) logged permanently to the audit trail.

### 4. Cross-Department Resource & Equipment Sharing
* **Shared Heavy Machinery Pool:** Searchable directory (`ResourcesPage.jsx`) of shared machinery, vehicles, yards, materials, and surveying equipment across departments, with category and status filtering.
* **Inter-Agency Requisitions:** Any authenticated staff member can submit a borrowing request (`POST /api/requests`) specifying quantity, purpose, dates, and priority.
* **Admin-Controlled Approval Lifecycle:** Full request lifecycle (`pending` $\rightarrow$ `approved` / `rejected` $\rightarrow$ `returned` or `cancelled`). Approving, rejecting, and returning borrowed machinery (`PATCH /api/requests/:id/approve|reject|return`) is restricted strictly to `city_admin`, automatically decrementing and restoring available inventory counts.

### 5. Project Milestones & Field Task Tracking
* **Milestones Engine:** Break multi-month infrastructure projects into sequential delivery checkpoints (`MilestonesModal.jsx`) with start/due dates, priority, and status tracking (`pending`, `in_progress`, `completed`, `blocked`).
* **Field Task Assignment:** Inside any milestone, City Admins and Department Heads can assign individual tasks (`MilestoneTasks.jsx`) to field officers, while officers track their personal assignments via `/api/tasks/my` and update task progress (`PUT /api/tasks/:id`).

### 6. Staff Citizen Grievance Management (`/grievances`)
* **Unified Civic Intake:** Citizen grievances submitted on **CitySyncPublic** automatically flow into the Staff Portal (`GrievancesPage.jsx`), scoped cleanly by role (`city_admin` sees all complaints, `department_head` sees their department's complaints, and `officer` sees complaints assigned directly to them).
* **Department & Officer Dispatch:** City Admins and Department Heads assign complaints to an active department and an officer belonging to that department (`POST /api/grievances/:id/assign`).
* **Resolution & Dual Notifications:** Assigned officers or City Admins update complaints through `in_progress` and `resolved` (`PATCH /api/grievances/:id`) with mandatory resolution notes, sending instant alerts to both staff and the reporting citizen.

### 7. Multi-Tier Role-Based Access Control (RBAC) & User Management
* **City Administrator (`city_admin`):** Full municipal oversight—manages departments (`DepartmentsPage.jsx`), creates Department Head & Field Officer accounts (`POST /api/users/department-head`, `POST /api/users/officers`), updates user details & department assignments (`UsersPage.jsx`), approves/returns machinery loans, resolves conflicts, assigns/updates grievances, and audits system logs.
* **Department Head (`department_head`):** Creates and edits projects, manages milestones and officer tasks, adds/updates departmental equipment, resolves conflicts involving their department, lists department officers, and assigns grievances within their department.
* **Field Officer (`officer`):** Updates assigned project details, completes milestone tasks, submits machinery borrowing requests, and executes on-site citizen grievance resolutions.

### 8. Real-Time Collision Alerts & Immutable Audit Trail
* **Automated Notifications:** Instant in-app inbox (`NotificationsPage.jsx`) for spatial conflict warnings, resource requisitions/approvals, and grievance assignments, supporting single-read, mark-all-read (`PATCH /api/notifications/read-all`), and deletion.
* **Immutable Audit Trail:** Tamper-evident history log (`AuditPage.jsx`) filterable by action type, target entity (`targetType`), department, and date range, restricted strictly to `city_admin`.


### 9. Machine Learning Prediction & Smart Routing

CitySync now includes an active Python-based Machine Learning service that supports both municipal project planning and citizen grievance management.

**A. Project Delay Risk Prediction**
- Uses a trained Random Forest model (`project_delay_rf.joblib`) to estimate the risk of a project being delayed.
- Considers project information such as category, zone, priority, planned dates, estimated budget, and whether an active conflict exists.
- Returns a delay probability, delay-risk percentage, and risk level (`low`, `medium`, or `high`).
- Predictions are automatically requested when a project is created or updated.
- The staff portal displays the ML risk result when a prediction is available.

**B. Citizen Grievance Smart Classification**
- Uses trained NLP models to analyse the citizen's complaint title and description.
- Predicts the complaint category and priority.
- Recommends the appropriate municipal department.
- Returns category and priority confidence scores.
- Helps route complaints to the relevant department during grievance registration.

**C. Python ML API**
- Implemented as a separate Python HTTP service in the `ml/` directory.
- Runs on `http://127.0.0.1:5002`.
- `GET /health` checks service availability and loaded models.
- `POST /predict/project-delay` predicts project delay risk.
- `POST /predict/grievance` classifies citizen complaints.
- Node.js backends communicate with this service through dedicated ML client utilities.
- Core portal workflows can continue even if the ML service is unavailable; predictions may then be omitted.

**D. Model Files**
- `project_delay_rf.joblib` — Project delay prediction.
- `grievance_category_nlp.joblib` — Grievance category classification.
- `grievance_priority_nlp.joblib` — Grievance priority classification.

**E. Running the ML Service**
- Python dependencies are listed in `ml/requirements.txt`.
- A Python virtual environment is used to keep ML dependencies separate.
- The root-level `start-all.ps1` launcher starts all five services: ML API, staff backend, staff frontend, citizen backend, and citizen frontend.
---

## 📢 Core Platform 2: CitySyncPublic — Citizen Grievance Portal

**CitySyncPublic** is the official citizen-facing portal (`http://127.0.0.1:5174`) designed to make urban governance transparent, responsive, and accountable.

### 1. Geo-Tagged Photo Reporting & Pin-Drop Map Picker
* **Photo Evidence Upload:** Citizens upload up to 3 high-resolution photos per report (JPG, PNG, WebP up to 5MB) processed via Multer with automated static URL delivery under `/uploads`.
* **Interactive Pin-Drop Map Picker:** Integrated **Leaflet/OpenStreetMap** component (`LocationPickerMap.jsx`) allows residents to drag a marker or click directly on a road to pin exact latitude/longitude coordinates, supplemented by an HTML5 browser auto-geolocation button.
* **Smart Department Routing:** Automatically routes complaint categories to municipal departments (matching active department records in MongoDB with resilient fallback names):
  * Potholes / Broken Roads / Traffic Signals $\rightarrow$ **Public Works Department (PWD)**
  * Water Pipeline Ruptures / Sewage Overflow $\rightarrow$ **Water Supply & Sewerage Board (WSSB)**
  * Non-Functional Streetlights $\rightarrow$ **Electricity DISCOM**
  * Garbage Dumps $\rightarrow$ **Solid Waste Management (SWM)**

### 2. Public Civic Transparency Map (`/map`)
* **Live GIS City Map:** Full-screen interactive map displaying geo-tagged complaints across city zones.
* **Color-Coded Status Pins:** Visual markers distinguishing status (🔴 Red: *Submitted*, 🟠 Amber: *Under Action / Reopened*, 🟢 Emerald: *Resolved*).
* **Multi-Filter System:** Filter map pins by issue category, resolution status, or keyword search with clickable popups linking directly to live ticket trackers.

### 3. "Before & After" Resolution Verification
* **Side-by-Side Photo Inspection:** On `TrackStatusPage.jsx`, residents see their original hazard photos alongside municipal resolution verification evidence once closed.

### 4. Satisfaction Ratings (1-5 Stars) & Re-Open Workflow
* **Quality Audit Ratings:** Citizens submit a 1 to 5-star rating with satisfaction remarks on resolved complaints (`POST /api/citizen/grievances/:ticketId/rate`).
* **"Still Broken? Request Re-Open":** If repair work was substandard, the citizen can re-open the complaint with a detailed reason (`POST /api/citizen/grievances/:ticketId/reopen`), shifting status to `reopened` and escalating priority to **CRITICAL**.

### 5. "I Am Also Facing This" Community Upvoting (+1)
* **Combatting Ticket Duplication:** Instead of filing duplicate tickets for the same road hazard, residents click **"+1 Facing This"** on the landing feed, Civic Map popup, or tracker page (`POST /api/citizen/grievances/:ticketId/upvote`).
* **Automatic Priority Escalation:** Community upvotes automatically escalate priority from Medium to High ($\ge 4$ upvotes) and Critical ($\ge 10$ upvotes).

### 6. Dynamic SLA Clocks & Overdue Breach Indicators
* **Severity-Based Deadlines:** Every complaint automatically receives a Service Level Agreement (SLA) countdown upon creation:
  * Water Leaks / Sewage / Traffic Lights / Garbage $\rightarrow$ **24-Hour SLA Target**
  * Potholes / Streetlights / Other $\rightarrow$ **48-Hour SLA Target**
  * Broken Roads / Major Resurfacing $\rightarrow$ **72-Hour SLA Target**
* **Live Countdown Badges:** Displays real-time hours remaining or `SLA Breached / Overdue` breach badges on tracker and history pages.

### 7. In-Portal Notification Center & Profile Management
* **Notification Bell:** Live unread badge counter in `CitizenNavbar.jsx` with a dropdown stream of real-time repair alerts and a "Mark all as read" action.
* **Profile Management (`/profile`):** Citizens update their verified contact information (full name, phone, address) and change passwords.

### 8. Self-Service Password Recovery with 6-Digit OTP
* **Zero-Lockout Recovery:** Self-service password reset modal on `CitizenLoginPage.jsx` powered by a 6-digit OTP code valid for 15 minutes (`POST /api/citizen/auth/forgot-password` & `/reset-password`).

---

## 🌐 Bilingual Support, Responsive Layout & Institutional Zero-Blue Design

CitySync implements a cohesive institutional identity tailored for Indian municipal governance:

* **Instant English & हिन्दी Toggle:** Single-click language switcher (`LanguageToggle.jsx` / `GovernmentHeaderStrip.jsx`) available across both portals via complete English and Hindi i18n dictionaries.
* **Responsive Layout:** Mobile-friendly navigation drawers, fluid grids, and adaptive containers across desktop, tablet, and smartphone viewports.
* **Zero-Blue Institutional Palette:** Deep Forest Emerald (`#047857`, `#059669`), Warm Amber Gold (`#d97706`, `#b45309`), crisp Light Surfaces, and Rich Obsidian Dark Mode (`#121212`, `#1c1c1c`).

---

## 💻 Technology Stack

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| **Frontend Framework (Both Portals)** | React.js | `^18.3.1` | Component-driven declarative UI |
| **Build Tool & Dev Server** | Vite | `^6.0.1` | High-speed HMR & optimized production bundling |
| **CSS Framework** | Tailwind CSS & `@tailwindcss/vite` | `^4.3.3` / `^4.3.5` | Utility-first styling with modern `@layer components` integration |
| **Client-Side Routing** | React Router DOM | `^6.28.0` | Protected routes, layout nesting, query param handling |
| **Interactive Mapping** | Leaflet & React-Leaflet | `^1.9.4` / `^4.2.1` | GIS maps, pin-drop coordinates, custom marker pins |
| **Tile Provider** | OpenStreetMap (OSM) | Free / Open | Free raster tile server (`{s}.tile.openstreetmap.org`) |
| **Icons** | Lucide React | `^1.61.0` | Comprehensive civic icon library |
| **Backend Runtime (Both Portals)** | Node.js | `>= 18.0.0` | Non-blocking event-driven JavaScript runtime |
| **Web Server Framework** | Express.js | `^5.3.0` | Modern RESTful routing and middleware engine |
| **Object Data Modeling (ODM)** | Mongoose | `^9.11.2` | MongoDB schema modeling, validation, and indexing |
| **Database** | MongoDB Atlas / Local | `6.0+` | Shared NoSQL document store (`Citysync` database) |
| **File Upload Engine** | Multer | `^1.4.5-lts.1` | Multipart form-data handling for citizen evidence photos |
| **Authentication & Security** | JSON Web Tokens (`jsonwebtoken`) | `^9.0.3` | Stateless Bearer token authentication |
| **Password Hashing** | `bcryptjs` | `^3.0.3` | Salted credential hashing |
| **Automated API Testing** | Node Test Runner & `supertest` | Built-in / `^7.3.2` | Backend integration & smoke verification tests |
| **CORS & Environment Config** | `cors` / `dotenv` | `^2.8.6` / `^18.0.8` | Cross-origin resource sharing & environment config |

---

## 📂 Repository Directory Structure

```text
CitySync/
├── backend/                                   # Portal 1: Municipal Staff & Admin Backend (Port 5000)
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                         # MongoDB connection & lifecycle management
│   │   ├── controllers/
│   │   │   ├── authController.js             # Staff registration, login & JWT issuance
│   │   │   ├── departmentController.js       # Municipal agency registry & deactivation
│   │   │   ├── userController.js             # Staff directory, officer/head creation & updates
│   │   │   ├── projectController.js          # Project CRUD, spatial querying & schedule endpoints
│   │   │   ├── conflictController.js         # Conflict listing, dry-run checks & resolution
│   │   │   ├── milestoneController.js        # Project milestone progress tracking
│   │   │   ├── taskController.js             # Field officer engineering task assignments
│   │   │   ├── resourceController.js         # Shared heavy machinery inventory management
│   │   │   ├── requestController.js          # Inter-agency machinery borrowing lifecycle
│   │   │   ├── grievanceController.js        # Staff citizen grievance intake, dispatch & closure
│   │   │   ├── notificationController.js     # Collision warnings & administrative alerts
│   │   │   └── auditController.js            # Immutable audit trail retrieval
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js             # Staff JWT token verification
│   │   │   └── roleMiddleware.js             # Role-based access enforcement (RBAC)
│   │   ├── models/
│   │   │   ├── User.js                       # Staff credentials, roles & department references
│   │   │   ├── Department.js                 # City agencies, codes, contact emails & locations
│   │   │   ├── Project.js                    # Infrastructure specs, GPS coordinates, budget, status
│   │   │   ├── Conflict.js                   # Spatial & temporal collision records & severity
│   │   │   ├── Milestone.js                  # Project phases & deliverable targets
│   │   │   ├── Task.js                       # Field officer engineering tasks & statuses
│   │   │   ├── Resource.js                   # Heavy machinery specifications & quantities
│   │   │   ├── ResourceRequest.js            # Equipment borrowing requests & approval states
│   │   │   ├── Grievance.js                  # Citizen grievance schema synced with CitySyncPublic
│   │   │   ├── Notification.js               # Staff alerts & collision notifications
│   │   │   └── AuditLog.js                   # Immutable record of all system modifications
│   │   ├── routes/
│   │   │   ├── authRoutes.js                 # /api/auth endpoints
│   │   │   ├── departmentRoutes.js           # /api/departments endpoints
│   │   │   ├── userRoutes.js                 # /api/users endpoints
│   │   │   ├── projectRoutes.js              # /api/projects endpoints
│   │   │   ├── conflictRoutes.js             # /api/conflicts endpoints
│   │   │   ├── milestoneRoutes.js            # /api/milestones endpoints
│   │   │   ├── taskRoutes.js                 # /api/tasks endpoints
│   │   │   ├── resourceRoutes.js             # /api/resources endpoints
│   │   │   ├── requestRoutes.js              # /api/requests endpoints
│   │   │   ├── grievanceRoutes.js            # /api/grievances endpoints
│   │   │   ├── notificationRoutes.js         # /api/notifications endpoints
│   │   │   └── auditRoutes.js                # /api/audit endpoints
│   │   ├── tests/
│   │   │   └── api.integration.test.js       # Node Test Runner + Supertest integration suite
│   │   ├── utils/
│   │   │   ├── conflictDetector.js           # Haversine distance & temporal collision engine
│   │   │   └── notifyAudit.js                # Cross-cutting audit logger and alert helper
│   │   └── app.js                            # Express server assembly & middleware pipeline
│   ├── .env.example                          # Environment variable template for Render / local dev
│   ├── seed.js                               # Automated seeder for departments, projects & conflicts
│   ├── server.js                             # Backend entrypoint (Port 5000)
│   ├── package.json                          # Dependencies & scripts (`dev`, `start`, `test`)
│   └── README.md                             # Backend authentication/department module notes
│
├── frontend/                                  # Portal 1: Municipal Staff & Admin Frontend (Port 5173)
│   ├── public/
│   │   └── favicon.svg                       # CitySync favicon icon
│   ├── src/
│   │   ├── api/                              # Client modules (auth, projects, grievances, milestones, tasks, etc.)
│   │   ├── components/
│   │   │   ├── common/                       # ThemeToggle, LanguageToggle, Modals, StatusPills
│   │   │   ├── layout/                       # DashboardLayout, Sidebar, TopBar, LandingNavbar/Footer
│   │   │   └── milestones/                   # MilestonesModal, MilestoneTasks components
│   │   ├── context/                          # AuthContext, ThemeContext, LanguageContext, ToastContext
│   │   ├── i18n/
│   │   │   └── translations.js               # Full English & Hindi dictionary for staff portal
│   │   ├── pages/
│   │   │   ├── auth/                         # LoginPage, RegisterPage
│   │   │   ├── dashboard/                    # DashboardPage with analytics & project metrics
│   │   │   ├── projects/                     # ProjectsPage with filters, modals & milestones
│   │   │   ├── conflicts/                    # ConflictsPage with collision resolution workflows
│   │   │   ├── map/                          # MapPage, MapView & map.css (Leaflet GIS visualizer)
│   │   │   ├── resources/                    # ResourcesPage for machinery inventory & filters
│   │   │   ├── requests/                     # RequestsPage for borrowing & admin loan approvals
│   │   │   ├── grievances/                   # GrievancesPage for dispatching & resolving citizen reports
│   │   │   ├── departments/                  # DepartmentsPage (City Admin directory)
│   │   │   ├── users/                        # UsersPage (City Admin user & role management)
│   │   │   ├── notifications/                # NotificationsPage (Alert inbox)
│   │   │   ├── audit/                        # AuditPage (Immutable system audit trail)
│   │   │   ├── LandingPage.jsx               # Official landing page with citizen portal link
│   │   │   └── NotFoundPage.jsx              # 404 fallback page
│   │   ├── styles/
│   │   │   └── index.css                     # Tailwind CSS v4 + `@layer components` & responsive rules
│   │   ├── App.jsx                           # Route configuration & protected route wrappers
│   │   └── main.jsx                          # React DOM mount point
│   ├── .env.example                          # Environment variable template for Vercel
│   ├── index.html                            # HTML5 shell
│   ├── vercel.json                           # SPA rewrite rules for Vercel deployment
│   ├── vite.config.js                        # Vite config with /api proxy to Port 5000
│   └── package.json                          # Dependencies & scripts
│
├── CitySyncPublic/                            # Portal 2: Dedicated Citizen Grievance Redressal Portal
│   ├── backend/                              # Citizen Backend Service (Port 5001)
│   │   ├── src/
│   │   │   ├── config/
│   │   │   │   └── db.js                     # MongoDB connection
│   │   │   ├── controllers/
│   │   │   │   ├── citizenAuthController.js  # Registration, login, profile, OTP password reset
│   │   │   │   └── grievanceController.js    # Submissions, map, SLA, ratings, upvotes, reopen
│   │   │   ├── middleware/
│   │   │   │   ├── citizenAuthMiddleware.js  # Citizen JWT validation
│   │   │   │   └── uploadMiddleware.js       # Multer photo upload config (3 files, 5MB limit)
│   │   │   ├── models/
│   │   │   │   ├── CitizenUser.js            # Citizen profiles & OTP reset tokens
│   │   │   │   ├── Grievance.js              # Complaints, geo-coordinates, SLA, ratings, photos
│   │   │   │   └── CitizenNotification.js    # Citizen in-portal status alerts
│   │   │   ├── routes/
│   │   │   │   ├── citizenAuthRoutes.js      # /api/citizen/auth endpoints
│   │   │   │   └── grievanceRoutes.js        # /api/citizen/grievances endpoints
│   │   │   └── app.js                        # Express server assembly & CORS config
│   │   ├── uploads/                          # Static directory for uploaded grievance photos
│   │   ├── seed.js                           # Seeder for demo citizen accounts & sample complaints
│   │   ├── server.js                         # Backend entrypoint (Port 5001)
│   │   ├── test-apis.js                      # Automated end-to-end citizen API audit script
│   │   └── package.json                      # Dependencies & scripts (`dev`, `seed`, `test-apis`)
│   │
│   └── frontend/                             # Citizen Frontend SPA (Port 5174)
│       ├── src/
│       │   ├── api/
│       │   │   └── client.js                 # Unified fetch API client with token management
│       │   ├── components/
│       │   │   ├── common/
│       │   │   │   ├── LocationPickerMap.jsx # Interactive Leaflet pin-drop GPS picker
│       │   │   │   └── ThemeToggle.jsx       # Light/Dark mode switcher
│       │   │   └── layout/
│       │   │       ├── CitizenNavbar.jsx     # Nav with notification bell & mobile drawer
│       │   │       └── GovernmentHeaderStrip.jsx # Official header with EN/HI toggle
│       │   ├── context/                      # CitizenAuthContext, LanguageContext, ThemeContext, ToastContext
│       │   ├── i18n/
│       │   │   └── translations.js           # Bilingual translations for all citizen flows
│       │   ├── pages/
│       │   │   ├── LandingPage.jsx           # Public hero, quick track bar, live GIS banner & upvotes
│       │   │   ├── FileComplaintPage.jsx     # Multi-step complaint submission with photo upload
│       │   │   ├── TrackStatusPage.jsx       # Before/after verification, SLA clock, 5-star ratings
│       │   │   ├── MyComplaintsPage.jsx      # Citizen's personal history dashboard
│       │   │   ├── CivicMapPage.jsx          # Interactive full-screen GIS transparency map
│       │   │   ├── CitizenProfilePage.jsx    # Profile & security password settings
│       │   │   └── CitizenAuthPages.jsx      # Citizen login, registration & OTP password reset
│       │   ├── styles/
│       │   │   └── index.css                 # Tailwind CSS v4 styles & custom color vars
│       │   ├── App.jsx                       # Citizen portal router
│       │   └── main.jsx                      # React entrypoint
│       ├── index.html                        # HTML5 shell
│       ├── vercel.json                       # SPA rewrite rules for Vercel deployment
│       ├── vite.config.js                    # Vite config with /api & /uploads proxy to Port 5001
│       └── package.json                      # Dependencies & scripts
│
├── about.md                                   # Beginner-friendly plain-English project walkthrough
├── Dummy_data.md                              # Quick reference for test credentials
├── roadmap.md                                 # Developer architecture & feature roadmap
├── Interdepartmental_Cooperation_Platform.pptx# Academic presentation slide deck
├── Interdepartmental_Cooperation_Platform_Report.pdf # Comprehensive capstone report
└── README.md                                  # Master project documentation (You are here)
```

---

## 🛠️ Quickstart & Installation Guide

### Prerequisites
* **Node.js:** v18.0.0 or higher ([Download Node.js](https://nodejs.org/))
* **Git:** Latest version ([Download Git](https://git-scm.com/))
* **MongoDB:** A running local MongoDB service (`mongodb://127.0.0.1:27017`) or a [MongoDB Atlas Cluster](https://www.mongodb.com/cloud/atlas).

---

### Step 1: Clone the Repository
```bash
git clone https://github.com/sarthak-agnihotri/CitySync.git
cd CitySync
```

---

### Step 2: Run Portal 1 — Municipal Staff Platform

#### 2A. Start the Municipal Staff Backend (Port 5000)
1. Open Terminal 1 and navigate to `backend/`:
   ```bash
   cd backend
   npm install
   ```
2. Create `.env` in `backend/` (see `backend/.env.example`):
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/Citysync
   JWT_SECRET=citysync_super_secret_jwt_key_2026_capstone
   JWT_EXPIRES_IN=7d
   ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
   ```
   *(Note: Use consistent database casing such as `Citysync` across both backends when running MongoDB locally on Windows).*
3. Seed municipal departments, users, projects, and live conflicts:
   ```bash
   node seed.js
   ```
4. Start the server:
   ```bash
   npm run dev
   ```
   *Staff Backend is live at `http://127.0.0.1:5000` (Healthcheck: `http://127.0.0.1:5000/api/health`).*

#### 2B. Start the Municipal Staff Frontend (Port 5173)
1. Open Terminal 2 and navigate to `frontend/`:
   ```bash
   cd frontend
   npm install
   ```
2. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *Staff Portal is accessible at **`http://localhost:5173`**.*

---

### Step 3: Run Portal 2 — CitySyncPublic Citizen Portal

#### 3A. Start the Citizen Backend (Port 5001)
1. Open Terminal 3 and navigate to `CitySyncPublic/backend`:
   ```bash
   cd CitySyncPublic/backend
   npm install
   ```
2. Create `.env` in `CitySyncPublic/backend`:
   ```env
   PORT=5001
   MONGO_URI=mongodb://127.0.0.1:27017/Citysync
   JWT_SECRET=citysync_public_citizen_jwt_secret_key_2026
   JWT_EXPIRES_IN=7d
   ALLOWED_ORIGINS=http://localhost:5174,http://127.0.0.1:5174,http://localhost:5173,http://127.0.0.1:5173
   ```
3. Seed citizen accounts and sample municipal complaints:
   ```bash
   node seed.js
   ```
4. Start the server:
   ```bash
   npm run dev
   ```
   *Citizen Backend is live at `http://127.0.0.1:5001` (Healthcheck: `http://127.0.0.1:5001/api/health`).*

#### 3B. Start the Citizen Frontend (Port 5174)
1. Open Terminal 4 and navigate to `CitySyncPublic/frontend`:
   ```bash
   cd CitySyncPublic/frontend
   npm install
   ```
2. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *Citizen Grievance Portal is accessible at **`http://localhost:5174`**.*

---

## 👥 Pre-Seeded Demo Accounts & Credentials

### 1. Municipal Staff & Administrator Portal (`http://localhost:5173/login`)

| Role | Name | Email | Password | Department | Recommended Test Workflows |
|---|---|---|---|---|---|
| **City Administrator** | Admin CitySync | `admin@citysync.gov` | `Admin@1234` | PWD (All-City Access) | Inspect citywide dashboard, add departments, manage staff users, approve machinery loans, resolve conflicts, assign/close grievances, view audit logs |
| **PWD Department Head** | Rajesh Kumar | `pwd_head@citysync.gov` | `Head@1234` | Public Works Dept (PWD) | Propose road construction projects, manage milestones/tasks, assign PWD officers to citizen grievances |
| **Water Board Head** | Sunita Verma | `water_head@citysync.gov`| `Head@1234` | Water Supply & Sewerage (WSSB) | Manage water projects, review overlapping corridor warnings, request shared equipment |
| **Field Officer** | Hiralal Mahato | `officer@citysync.gov` | `Officer@1234`| Public Works Dept (PWD) | Update milestone task progress, submit equipment requisitions, resolve assigned citizen grievances |

### 2. Citizen Grievance Portal (`http://localhost:5174/login`)

| Account Type | Name | Email | Password | Role | Features to Test |
|---|---|---|---|---|---|
| **Registered Citizen** | Aakash Sharma | `citizen@citysync.gov` | `Citizen@1234` | Verified Resident | Submit photo grievances with map pin-drop, view tracking timeline, upvote issues, rate repairs |
| **Registered Citizen** | Pooja Mehta | `pooja@citysync.gov` | `Citizen@1234` | Verified Resident | Track Water Board tickets, re-open complaints with reasons, manage profile |

### 3. Sample Live Tracking Tickets (`http://localhost:5174/track`)
* `GRV-2026-1011` — *Deep crater-sized pothole near Sector 14 Metro Station* (Status: `in_progress`, Assigned: PWD)
* `GRV-2026-1012` — *Main drinking water pipeline leak flooding Sector 9 Market* (Status: `assigned_to_dept`, Assigned: WSSB)
* `GRV-2026-1013` — *Non-functional streetlights along Outer Ring Road flyover* (Status: `resolved` $\rightarrow$ Test Before/After & 5-Star Rating)

---

## 🧪 Automated Testing & Verification

| Component | Command | What It Verifies |
|---|---|---|
| **Staff Backend Integration Tests** | `cd backend && npm test` | Runs `node --test` + `supertest` (`api.integration.test.js`) verifying `/`, `/api/health`, and auth protection on `/api/projects` and `/api/auth/me` |
| **Citizen Backend API Audit** | `cd CitySyncPublic/backend && npm run test-apis` | Runs `test-apis.js` executing 22 end-to-end checks across registration, OTP password reset, grievance submission, SLA, upvoting, notifications, ratings, and re-opening |
| **Staff Frontend Production Build** | `cd frontend && npm run build` | Compiles production Vite bundle and Tailwind CSS v4 styles |
| **Citizen Frontend Production Build** | `cd CitySyncPublic/frontend && npm run build` | Compiles production Vite bundle and Leaflet map assets |

---

## 🔗 Complete REST API Reference

All protected endpoints require the Bearer token in the request header:  
`Authorization: Bearer <jwt_token>`

### Inter-Departmental Platform APIs (Port 5000)

#### 1. Authentication & Users (`/api/auth`, `/api/users`)
* `POST /api/auth/register` — Register a new staff user account
* `POST /api/auth/login` — Authenticate staff credentials; returns JWT
* `GET /api/auth/me` — Retrieve current authenticated staff profile
* `GET /api/users` — *(City Admin)* List all registered municipal officers and heads
* `GET /api/users/department/:departmentId/officers` — *(City Admin, Dept Head)* List field officers belonging to a department
* `POST /api/users/officers` — *(City Admin)* Provision a new Field Officer account
* `POST /api/users/department-head` — *(City Admin)* Provision a Department Head account
* `PATCH /api/users/:userId/department` — *(City Admin)* Assign or reassign a user's department
* `PATCH /api/users/:userId` — *(City Admin)* Update staff user details

#### 2. Department Management (`/api/departments`)
* `GET /api/departments` — List all active city departments, contact emails, and ward locations
* `GET /api/departments/:id` — Fetch specific department details
* `POST /api/departments` — *(City Admin)* Register a new municipal agency into CitySync
* `PUT /api/departments/:id` — *(City Admin)* Update department metadata
* `PATCH /api/departments/:id/deactivate` — *(City Admin)* Soft-deactivate a department

#### 3. Project Registry & Scheduling Engine (`/api/projects`)
* `GET /api/projects` — List projects with multi-filters (`status`, `department`, `zone`, `category`, `search`)
* `GET /api/projects/:id` — Fetch project dossier with GPS coordinates and contractor specs
* `POST /api/projects` — *(City Admin, Dept Head, Officer)* Create project proposal & **automatically trigger conflict detection**
* `PUT /api/projects/:id` — *(City Admin, Dept Head, Officer)* Update project budget, dates, coordinates, or status
* `DELETE /api/projects/:id` — *(City Admin, Dept Head, Officer)* Remove project from active registry
* `GET /api/projects/schedule/timeline` — Grouped project schedule formatted for timeline view
* `GET /api/projects/schedule/calendar` — Monthly calendar view of active municipal excavations

#### 4. Spatial & Temporal Conflict Resolution (`/api/conflicts`)
* `POST /api/conflicts/check` — Run dry-run spatial/temporal conflict simulation before saving a project
* `GET /api/conflicts` — List all detected spatial/temporal project collisions
* `GET /api/conflicts/:id` — Inspect conflict details, distance ($d$ in meters), and affected parties
* `PUT /api/conflicts/:id/resolve` — *(City Admin, Dept Head)* Record joint coordination notes and mark conflict resolved

#### 5. Milestones & Task Management (`/api/milestones`, `/api/tasks`)
* `GET /api/milestones/project/:projectId` — Fetch sequential milestones for a project
* `POST /api/milestones/project/:projectId` — *(City Admin, Dept Head)* Create a new milestone under a project
* `PUT /api/milestones/:id` — *(City Admin, Dept Head)* Update milestone details and status
* `DELETE /api/milestones/:id` — *(City Admin, Dept Head)* Remove a milestone
* `GET /api/tasks/my` — Fetch milestone tasks assigned to the logged-in user
* `GET /api/tasks/milestone/:milestoneId` — List all field tasks under a specific milestone
* `POST /api/tasks/milestone/:milestoneId` — *(City Admin, Dept Head)* Assign a new task to a field officer
* `PUT /api/tasks/:id` — Update task status/details (managers and assigned officer)
* `DELETE /api/tasks/:id` — *(City Admin, Dept Head)* Remove a task

#### 6. Shared Equipment & Requisitions (`/api/resources`, `/api/requests`)
* `GET /api/resources` — Browse shared machinery inventory with real-time stock
* `GET /api/resources/:id` — Fetch single machinery item details
* `POST /api/resources` — *(City Admin, Dept Head)* Register new machinery into shared inventory
* `PUT /api/resources/:id` — *(City Admin, Dept Head)* Update machinery metadata or quantity
* `PATCH /api/resources/:id/deactivate` — *(City Admin)* Soft-deactivate equipment from pool
* `POST /api/requests` — Submit equipment borrowing requisition to another agency
* `GET /api/requests` — View sent and received resource borrowing requests
* `GET /api/requests/:id` — View single borrowing request details
* `PATCH /api/requests/:id/approve` — *(City Admin)* Approve machinery loan and decrement stock
* `PATCH /api/requests/:id/reject` — *(City Admin)* Reject borrowing requisition with reason
* `PATCH /api/requests/:id/return` — *(City Admin)* Record machinery return and restore stock count
* `PATCH /api/requests/:id/cancel` — Cancel a pending borrowing request

#### 7. Citizen Grievances Dispatch (`/api/grievances`)
* `GET /api/grievances` — Role-scoped listing of citizen grievances (`?status=...`)
* `POST /api/grievances/:id/assign` — *(City Admin, Dept Head)* Assign grievance to an active department and department officer
* `PATCH /api/grievances/:id` — *(City Admin or Assigned Officer)* Update grievance status (`in_progress`, `resolved`) with resolution notes

#### 8. Notifications, Audit Logs & Health (`/api/notifications`, `/api/audit`)
* `GET /api/notifications` — Fetch personalized alerts and collision warnings (`?unreadOnly=true`)
* `PATCH /api/notifications/read-all` — Mark all staff notifications as read
* `PATCH /api/notifications/:id/read` — Mark single notification as read
* `DELETE /api/notifications/:id` — Delete a notification
* `GET /api/audit` — *(City Admin)* Inspect immutable system audit logs
* `GET /` & `GET /api/health` — Service healthcheck and uptime ping

---

### CitySyncPublic Citizen APIs (Port 5001)

#### 1. Citizen Authentication & Profile (`/api/citizen/auth`)
* `POST /api/citizen/auth/register` — Create citizen account with name, email, password, phone, and address
* `POST /api/citizen/auth/login` — Citizen login; returns 7-day citizen JWT
* `GET /api/citizen/auth/me` — Retrieve verified citizen profile
* `PUT /api/citizen/auth/profile` — Update contact information (phone, address, full name)
* `POST /api/citizen/auth/change-password` — Change password with current password verification
* `POST /api/citizen/auth/forgot-password` — Generate 6-digit OTP code (valid for 15 minutes)
* `POST /api/citizen/auth/reset-password` — Reset password using verified OTP code

#### 2. Grievances, Map, Ratings & Upvotes (`/api/citizen/grievances`)
* `GET /api/citizen/grievances/stats` — Public live counters (Total Reported, Active Repairs, Resolved) & recent feed
* `GET /api/citizen/grievances/map` — Full GIS map data with `{ lat, lng }`, status pins, and categories
* `POST /api/citizen/grievances/submit` — *(Citizen JWT)* Multipart form upload with up to 3 photos, GPS coordinates, category, automatic SLA calculation, and staff notification sync
* `GET /api/citizen/grievances/track/:ticketId` — Public tracking endpoint returning status steps, SLA clock, before/after evidence photos, and remarks
* `GET /api/citizen/grievances/my-complaints` — *(Citizen JWT)* Citizen's personal complaint history
* `POST /api/citizen/grievances/:ticketId/upvote` — Community "+1 Facing This" upvote (escalates priority to High at 4, Critical at 10)
* `POST /api/citizen/grievances/:ticketId/rate` — *(Citizen JWT)* Submit 1 to 5-star rating & feedback for resolved complaints
* `POST /api/citizen/grievances/:ticketId/reopen` — *(Citizen JWT)* Reopen an unsatisfactorily resolved complaint with reason; shifts status to `reopened` and escalates priority to Critical
* `GET /api/citizen/grievances/notifications` — *(Citizen JWT)* Stream of personal in-portal alerts
* `PATCH /api/citizen/grievances/notifications/:id/read` — Mark a single citizen notification as read
* `POST /api/citizen/grievances/notifications/read-all` — Mark all citizen notifications as read

---

## 🔐 Role & Permissions Matrix

| Platform Capability | City Admin (`city_admin`) | Dept Head (`department_head`) | Field Officer (`officer`) | Citizen (`citizen`) |
|---|:---:|:---:|:---:|:---:|
| **View City GIS Coordination Map** | ✅ Full Access | ✅ Full Access | ✅ Full Access | ❌ Staff Only |
| **View Public Civic Redressal Map** | ✅ Yes | ✅ Yes | ✅ Yes | ✅ Full Access |
| **Create & Update Civil Projects** | ✅ Yes | ✅ Yes | ✅ Yes | ❌ No |
| **Manage Project Milestones & Assign Tasks** | ✅ Yes | ✅ Yes | 🔄 Update Own Tasks | ❌ No |
| **Inspect & Resolve Project Conflicts** | ✅ Full Access | ✅ Full Access | 👀 View Only | ❌ No |
| **Add / Edit Shared Equipment** | ✅ Yes | ✅ Yes | ❌ Read Only | ❌ No |
| **Submit Equipment Borrowing Requisition** | ✅ Yes | ✅ Yes | ✅ Yes | ❌ No |
| **Approve / Reject / Return Machinery Loans** | ✅ Admin Only | ❌ No | ❌ No | ❌ No |
| **Assign Citizen Grievances to Officers** | ✅ All Depts | ✅ Own Dept | ❌ No | ❌ No |
| **Update Grievance Status (`in_progress` / `resolved`)** | ✅ Yes | ❌ Assigns Only | ✅ Assigned Tickets | ❌ No |
| **Inspect System Audit Logs** | ✅ Full Audit Trail | ❌ No | ❌ No | ❌ No |
| **Manage Departments & Provision Staff Users** | ✅ Full Management | ❌ No | ❌ No | ❌ No |
| **Submit Citizen Grievance with Photos** | ❌ Portal 2 | ❌ Portal 2 | ❌ Portal 2 | ✅ Full Access |
| **Track Complaint Resolution via Ticket ID** | ✅ Yes | ✅ Yes | ✅ Yes | ✅ Full Access |
| **Community Upvote ("+1 Facing This")** | ❌ No | ❌ No | ❌ No | ✅ Full Access |
| **Rate Resolution & Re-Open Complaints** | ❌ No | ❌ No | ❌ No | ✅ Full Access |

---

## 🛡️ The 5-Part "Dig-Later" Policy Framework

To ensure that software coordination translates into ground enforcement, CitySync supports the **5-Part Policy Framework**:

```
[1. Declare 3-Yr Capital Plans] ──> [2. Build Common Ducts] ──> [3. No-Dig Moratorium] ──> [4. Mandatory Trenchless] ──> [5. Escrow Penalty Fund]
```

1. **Mandatory Declaration of Future Needs:** All utility providers register capital pipeline expansions on CitySync prior to any road surfacing.
2. **Standardized Multi-Utility Conduits:** Common utility ducts and access chambers are co-installed so future cables or lines can be pulled through without cutting surface asphalt.
3. **No-Dig Moratorium Enforcement:** Freshly paved roads enter a protected 2-to-3 year moratorium preventing uncoordinated open-trench cuts.
4. **Mandatory Trenchless Technology:** When unforeseen subsurface work is required, contractors use **Horizontal Directional Drilling (HDD)** or micro-trenching instead of destructive open excavation.
5. **Restoration Surcharge & Escrow Penalty Fund:** Uncoordinated road cuts incur financial surcharges dedicated to immediate high-grade surface restoration.

---

## 🏛️ Statutory Governance & Institutional Model

CitySync is architected to operate under an empowered **City Infrastructure Coordination Cell (ICC)** chaired by the Municipal Commissioner:

```mermaid
flowchart TD
    MC["Municipal Commissioner / State Urban Development Dept"] --> ICC["City Infrastructure Coordination Cell (ICC)"]
    ICC --> Permits["Permit Approval & Mandatory Sequencing"]
    ICC --> Fund["Escrow Restoration & Penalty Fund"]
    ICC --> Escalations["Bilateral Conflict Resolution & Arbitration"]
    
    ICC -.-> Dept1["Municipal Corporation (Roads / Drainage)"]
    ICC -.-> Dept2["Water Supply & Sewerage Board (WSSB)"]
    ICC -.-> Dept3["Electricity DISCOMs"]
    ICC -.-> Dept4["Public Works Department (PWD)"]
    ICC -.-> Dept5["Metro Rail / Transport Corporations"]
    ICC -.-> Dept6["City Gas & Telecom Concessionaires"]
```

---

## 👥 Capstone Team Roles & Module Distribution

| Member | Focus Module | Primary Technologies | Key Deliverables & Responsibilities |
|---|---|---|---|
| **Member 1** | **Frontend & Dashboard UI** | React.js, Tailwind CSS v4, Lucide | Built executive dashboard, project tables, status cards, responsive layout, and API integrations. |
| **Member 2** | **Authentication & Department Management** | Node.js, Express 5, MongoDB, JWT | Built staff registration/login, Bcrypt hashing, JWT auth middleware, role-based access control, department CRUD, and officer/dept-head provisioning. |
| **Member 3** | **Project Management & Conflict Engine** | Node.js, Express, Mongoose, Haversine | **Core coordination engine:** Built project CRUD, double-layer conflict detection (spatial Haversine + temporal overlap + dry-run check), timeline APIs, milestones/tasks support, and resolution workflow. |
| **Member 4** | **Machine Learning & Predictive Risk (Planned)** | Python 3, Scikit-learn, REST | Designed predictive delay modeling approach for evaluating project duration, budget, contractor tier, and weather risk factors. |
| **Member 5** | **Resource Sharing & Notifications** | Node.js, Express, MongoDB | Developed shared heavy equipment inventory, inter-agency borrowing lifecycle, real-time alert dispatching, and immutable audit logging. |
| **Member 6** | **Database, GIS Integration, Grievances & CitySyncPublic** | MongoDB Atlas, Leaflet.js, OpenStreetMap, Multer, Supertest | Designed unified database schemas, integrated Leaflet GIS maps across both portals, built CitySyncPublic citizen redressal portal (SLA clocks, ratings, upvoting, OTP reset, bilingual i18n) + staff grievance dispatch, and wrote automated backend API tests. |

---

## 🌿 Git Collaboration & Branching Strategy

To maintain codebase stability across multiple team members, follow this branch-based protocol:

### Golden Rules:
1. **Never commit or push directly to `main`:** Keep `main` reserved for verified, reviewed releases.
2. **Develop on designated feature branches:**  
   * Format: `feature/<member-number>-<feature-name>` (e.g., `feature/member-3-projects`, `feature/member-6-citizen-portal`).
3. **Keep branches synchronized with `main`:**
   ```bash
   git checkout main
   git pull origin main
   git checkout feature/your-branch
   git merge main
   ```
4. **Conventional Commits:**
   * `feat: implement haversine spatial conflict detection`
   * `fix: prevent search icon from overlapping placeholder in Equipment Directory`
   * `docs: update master README with full dual-portal & grievance APIs`
5. **Pull Requests (PR):** Push your branch to GitHub and open a Pull Request targeting `main`. Await code review and automated test/build verification before merging.

---

## 📄 License & Academic Attribution

Developed as a Major Capstone Project for **Urban Governance & Smart Infrastructure Systems**.  
Built with pride to modernize Indian municipal operations, enhance civic transparency, and permanently eradicate wasteful urban excavation.

**CitySync** — *One Platform. One City. No More Digging in the Dark.*
