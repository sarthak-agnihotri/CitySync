# CitySync Backend — Authentication & Department Management

## 1. Project Overview

CitySync is a unified city-level inter-departmental coordination and citizen grievance redressal platform designed to improve communication, infrastructure planning, and municipal service delivery.

The project consists of two integrated portals:

- **CitySync Government Portal:** Helps city administrators, department heads, and field officers coordinate infrastructure projects, manage resources, detect project conflicts, and handle citizen grievances.
- **CitySyncPublic Citizen Portal:** Allows citizens to register complaints, upload photographs, track complaint status, and monitor municipal resolution activities.

The platform also incorporates Machine Learning capabilities for project delay risk prediction and automatic citizen grievance classification and priority prediction.

This backend module focuses on secure user authentication, role-based access control, department management, and user-to-department assignment.

## 2. My Contribution

**Module: Authentication & Department Management**

My responsibilities include:

- Implementing user registration and login.
- Securing passwords using bcrypt hashing.
- Generating JWT tokens for authenticated users.
- Implementing JWT authentication middleware.
- Implementing role-based authorization.
- Creating and managing city departments.
- Viewing registered users.
- Assigning users to departments.
- Protecting administrative APIs from unauthorized access.
- Connecting the application to MongoDB Atlas.
- Supporting secure access across the municipal coordination platform.

## 3. Technologies Used

| Technology | Purpose |
|---|---|
| Node.js | Backend JavaScript runtime |
| Express.js | REST API development |
| MongoDB Atlas | Cloud database |
| Mongoose | MongoDB object modeling |
| bcryptjs | Password hashing |
| jsonwebtoken | JWT authentication |
| dotenv | Environment variable management |
| cors | Cross-origin request support |
| React.js | Frontend integration |

## 4. Project Structure

```text
backend/
├── src/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── departmentController.js
│   │   ├── userController.js
│   │   └── projectController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── roleMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Department.js
│   │   └── Project.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── departmentRoutes.js
│   │   ├── userRoutes.js
│   │   └── projectRoutes.js
│   └── app.js
├── .env
├── package.json
├── package-lock.json
├── server.js
└── README.md
```

The complete CitySync repository also contains the frontend, citizen portal, ML service, and other backend modules.

## 5. Installation and Setup

### Prerequisites

- Node.js 18 or higher
- npm
- MongoDB Atlas account or MongoDB instance
- Git
- Postman or another API testing tool

### Step 1: Clone the Repository

```bash
git clone https://github.com/sarthak-agnihotri/CitySync.git
cd CitySync
```

### Step 2: Navigate to the Backend

```bash
cd backend
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Configure Environment Variables

Create a `.env` file inside the backend directory.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
JWT_EXPIRES_IN=7d
```

Replace the placeholder values with your actual configuration.

Never upload real database credentials or JWT secrets to GitHub.

### Step 5: Start the Backend Server

Development mode:

```bash
npm run dev
```

Alternatively:

```bash
npm start
```

The backend runs on:

```text
http://127.0.0.1:5000
```

### Step 6: Check Server Health

```http
GET http://127.0.0.1:5000/api/health
```

This endpoint verifies that the backend is running.

## 6. User Roles and Permissions

CitySync supports three main municipal staff roles.

| Role | Permissions |
|---|---|
| `city_admin` | Manage departments, users, department assignments, and administrative operations |
| `department_head` | Manage department-level activities and permitted departmental operations |
| `officer` | Access assigned projects, tasks, and permitted operational features |

New registrations receive the `officer` role by default.

Administrative roles and privileges are controlled through authorized administrative processes.

## 7. Authentication APIs

Base URL:

```text
http://localhost:5000/api/auth
```

### 7.1 Register a User

**Endpoint:** `POST /api/auth/register`

Example request:

```json
{
  "name": "Rahul Sharma",
  "email": "rahul@example.com",
  "password": "your_secure_password"
}
```

Features:

- Validates required fields.
- Checks duplicate email addresses.
- Requires a password of at least eight characters.
- Hashes passwords using bcryptjs.
- Assigns the default officer role.

### 7.2 Login

**Endpoint:** `POST /api/auth/login`

Example request:

```json
{
  "email": "rahul@example.com",
  "password": "your_secure_password"
}
```

On successful authentication, the API returns a JWT token and safe user details.

### 7.3 Get Current Authenticated User

**Endpoint:** `GET /api/auth/me`

Header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

Returns the authenticated user's information after token verification.

## 8. Department Management APIs

Base URL:

```text
http://localhost:5000/api/departments
```

All department endpoints require authentication.

| Method | Endpoint | Permission | Purpose |
|---|---|---|---|
| GET | `/api/departments` | Authenticated user | List active departments |
| GET | `/api/departments/:id` | Authenticated user | View department details |
| POST | `/api/departments` | City Admin | Create a department |
| PUT | `/api/departments/:id` | City Admin | Update department details |
| PATCH | `/api/departments/:id/deactivate` | City Admin | Deactivate a department |

### 8.1 Create a Department

**Endpoint:** `POST /api/departments`

Example:

```json
{
  "name": "Road Development",
  "code": "ROAD",
  "description": "Manages city road development",
  "contactEmail": "roads@example.com",
  "location": "City Office"
}
```

Department names and codes must follow the backend validation rules.

### 8.2 Get Departments

**Endpoint:** `GET /api/departments`

Returns active departments.

### 8.3 Update a Department

**Endpoint:** `PUT /api/departments/:id`

Allows authorized administrators to update supported department details.

### 8.4 Deactivate a Department

**Endpoint:** `PATCH /api/departments/:id/deactivate`

Departments are deactivated rather than permanently deleted.

## 9. User Management APIs

Base URL:

```text
http://localhost:5000/api/users
```

These operations require authentication and appropriate administrative permissions.

| Method | Endpoint | Permission | Purpose |
|---|---|---|---|
| GET | `/api/users` | City Admin | Retrieve registered users |
| GET | `/api/users/department/:departmentId/officers` | City Admin, Department Head | View department officers |
| POST | `/api/users/officers` | City Admin | Create an officer account |
| POST | `/api/users/department-head` | City Admin | Create a department head account |
| PATCH | `/api/users/:userId` | City Admin | Update user details |
| PATCH | `/api/users/:userId/department` | City Admin | Assign or change department |

### 9.1 Get All Users

**Endpoint:** `GET /api/users`

Returns registered users with safe user information and department details.

### 9.2 Create an Officer

**Endpoint:** `POST /api/users/officers`

Allows City Admin to create a field officer account.

### 9.3 Create a Department Head

**Endpoint:** `POST /api/users/department-head`

Allows City Admin to create a department head account.

### 9.4 Update User Details

**Endpoint:** `PATCH /api/users/:userId`

Allows City Admin to update supported user information.

### 9.5 Assign Department to User

**Endpoint:** `PATCH /api/users/:userId/department`

Example request:

```json
{
  "departmentId": "DEPARTMENT_ID"
}
```

The operation updates the user's department association according to backend validation rules.

## 10. Authentication and Authorization Flow

1. A user registers using their name, email, and password.
2. The backend validates the submitted information.
3. The password is hashed using bcryptjs before storage.
4. During login, the backend verifies the supplied password.
5. If credentials are correct, the backend generates a JWT token.
6. The frontend stores and sends the token with protected API requests.
7. JWT authentication middleware verifies the token.
8. Role middleware checks the user's permissions.
9. The controller performs the requested operation.
10. The backend returns the appropriate response.

## 11. Security Features

- Password hashing using bcryptjs.
- JWT-based authentication.
- Role-based access control.
- Protected administrative APIs.
- Password exclusion from normal user responses.
- Input validation.
- Duplicate account and department checks.
- Environment variables for sensitive configuration.
- Soft deactivation of departments.
- Authorization checks for administrative operations.

## 12. Integration with Other CitySync Modules

The authentication and department management module supports the overall CitySync ecosystem.

### Government Portal

The authenticated municipal staff can access permitted features such as:

- Project management.
- Infrastructure conflict detection.
- Resource and equipment sharing.
- Milestone and task management.
- Citizen grievance management.
- Notifications and audit logs.

### Citizen Portal — CitySyncPublic

The citizen portal operates as a separate application with its own citizen authentication workflow.

Citizen grievances are shared with the municipal Government Portal through the common database.

### Machine Learning Integration

CitySync also includes two ML-powered workflows:

**1. Project Delay Risk Prediction**

- Uses project information to predict potential delays.
- Integrates a Python ML service with the Government Backend.
- Saves predicted delay risk in the project record.
- Displays the ML risk percentage in the Government Portal.

**2. Citizen Grievance Classification**

- Analyzes complaint titles and descriptions.
- Predicts complaint categories and priority.
- Automatically routes complaints to relevant departments.
- Stores ML prediction details and confidence scores.
- Uses fallback values when the ML service is unavailable.

These ML capabilities are separate modules integrated into the overall CitySync platform.

## 13. API Testing

Recommended testing sequence:

1. Register a new user.
2. Log in and save the JWT token.
3. Access `/api/auth/me`.
4. Retrieve the department list.
5. Create a department using a City Admin account.
6. Update department information.
7. Create an officer account.
8. Create a department head account.
9. Assign users to departments.
10. Verify that unauthorized users cannot access administrative endpoints.

Typical HTTP response codes:

| Status | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created |
| 400 | Invalid request |
| 401 | Authentication required |
| 403 | Insufficient permissions |
| 404 | Resource not found |
| 500 | Server error |

## 14. Troubleshooting

**MongoDB Connection Error**

- Verify `MONGO_URI`.
- Check Atlas network access.
- Verify database credentials.

**401 Unauthorized**

- Check the JWT token.
- Ensure the token is included in the Authorization header.

**403 Forbidden**

- Verify the account's role and permissions.

**Port Already in Use**

- Stop the conflicting process or configure another port.

**Environment Variables Missing**

- Verify that the `.env` file exists in the backend directory.

## 15. Future Improvements

- Email verification.
- Password recovery improvements.
- More granular role permissions.
- Pagination and search for users and departments.
- Automated API testing.
- Swagger/OpenAPI documentation.
- Enhanced administrative audit logging.

## 16. Summary

The Authentication & Department Management module provides the security foundation for CitySync.

It enables secure registration, login, JWT authentication, role-based authorization, department administration, and user-to-department assignment.

Together with the project coordination platform, citizen grievance portal, GIS integration, and ML prediction services, CitySync provides a unified digital ecosystem for smarter municipal governance.

**GitHub Repository:** https://github.com/sarthak-agnihotri/CitySync

**CitySync — One Platform. One City. No More Digging in the Dark.**
