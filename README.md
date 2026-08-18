# TurboVets

TurboVets is a full-stack operations management application built as an Nx monorepo. It provides organization-scoped task management, JWT authentication, role-based access control, permission-based API authorization, task completion visualization, and audit logging.

---

## Table of Contents

- Architecture Overview
- Technology Stack
- Setup Instructions
- Environment Configuration
- Running the Application
- Data Model
- Entity Relationship Diagram
- Access Control
- JWT Authentication
- API Documentation
- Testing
- Build
- Future Considerations
- Production Security Considerations

---

# Architecture Overview

TurboVets uses an Nx monorepo architecture to keep the frontend, backend, and shared domain code in a single workspace.

    turboVets/
    │
    ├── apps/
    │   ├── api/
    │   │   └── NestJS backend
    │   │
    │   └── dashboard/
    │       └── Angular frontend
    │
    ├── libs/
    │   ├── auth/
    │   │   └── Shared authentication and authorization logic
    │   │
    │   └── data/
    │       └── Shared domain models, roles, and permissions
    │
    ├── api-e2e/
    │   └── Backend end-to-end tests
    │
    ├── nx.json
    ├── package.json
    ├── tsconfig.base.json
    └── jest.preset.js

Nx was chosen to provide:

- A single workspace for frontend and backend applications
- Shared TypeScript libraries
- Clear application and library boundaries
- Dependency tracking
- Incremental builds
- Task caching
- Consistent testing and build commands

The apps directory contains deployable applications, while the libs directory contains reusable domain and authorization code.

---

# Technology Stack

## Frontend

- Angular
- TypeScript
- RxJS
- Tailwind CSS
- Jest
- Playwright

## Backend

- NestJS
- TypeScript
- TypeORM
- SQLite
- Passport
- JWT
- bcrypt
- class-validator

## Development

- Nx
- npm
- TypeScript
- Jest
- ESLint
- Webpack

---

# Setup Instructions

## Prerequisites

The project requires:

- Node.js 22+
- npm
- Git

Verify your environment:

    node --version
    npm --version

## Install Dependencies

From the repository root:

    npm install

---

## Database Initialization

The application uses SQLite for local development. After installing dependencies and configuring the environment, seed the development database with the initial organization and demo data.

Run:

    npx ts-node --project api/tsconfig.app.json api/src/database/seed.ts

Expected output:

    Database seeded successfully.

## Demo Credentials

| Role   | Email                  | Password    |
| ------ | ---------------------- | ----------- |
| Viewer | viewer@turbovets.local | password123 |
| Admin  | admin@turbovets.local  | password123 |
| Owner  | owner@turbovets.local  | password123 |

# Environment Configuration

The backend uses environment variables for authentication and database configuration.

Create an environment file for the API:

    apps/api/.env

Example configuration:

    NODE_ENV=development
    PORT=3000

    JWT_SECRET=replace-with-a-secure-random-secret
    JWT_EXPIRES_IN=1h

    DATABASE_TYPE=sqlite
    DATABASE_PATH=./turbo-vets.sqlite

## JWT Secret

The JWT_SECRET is used to sign and validate JWT access tokens.

For local development, a development secret can be used.

For production, the secret should be:

- Long
- Random
- Unpredictable
- Stored outside source control
- Managed through a secure secrets-management system

Never commit production secrets to the repository.

## Database Configuration

The application currently uses SQLite through TypeORM.

SQLite was selected for the project because it provides a lightweight database without requiring a separate database server.

For production, the database layer can be migrated to PostgreSQL or another production-grade relational database.

---

# Running the Application

The frontend and backend are separate Nx applications.

## Backend

Start the NestJS API:

    npx nx serve api

The API runs at:

    http://localhost:3000

The API base path is:

    http://localhost:3000/api

You can verify the API with:

    curl http://localhost:3000/api

Expected response:

    {"message":"Hello API"}

## Frontend

In a second terminal, start the Angular dashboard:

    npx nx serve dashboard

The dashboard runs at:

    http://localhost:4200

Open the application in a browser:

    http://localhost:4200

---

# Data Model

The application is organized around four primary concepts:

- Organization
- User
- Task
- Audit Log

The organization acts as the tenant boundary for application data.

---

## Organization

An organization represents a tenant within the application.

An organization can contain:

- Users
- Tasks
- Audit logs

Conceptually:

    Organization
        │
        ├── Users
        │
        ├── Tasks
        │
        └── Audit Logs

---

## User

A user represents an authenticated application user.

A user contains information such as:

- ID
- Email
- Password hash
- Role
- Organization ID
- Created timestamp
- Updated timestamp

The authenticated request context contains:

    user.id
    user.email
    user.role
    user.organizationId

The organization ID is used when performing organization-scoped operations.

---

## Task

Tasks represent operational work.

A task contains:

- ID
- Title
- Description
- Status
- Owner
- Organization
- Created timestamp
- Updated timestamp

Task statuses are:

    TODO
    IN_PROGRESS
    DONE

These statuses are also used by the dashboard's Kanban-style task workflow.

---

## Audit Log

Audit logs record activity performed against application resources.

An audit log contains information such as:

- ID
- Action
- Resource type
- Resource ID
- Details
- User
- Organization
- Created timestamp

Supported actions include:

    CREATE
    UPDATE
    DELETE

Audit logging provides visibility into changes made to operational data.

---

# Entity Relationship Diagram

    ┌──────────────────────┐
    │     Organization     │
    │──────────────────────│
    │ id                   │
    │ name                 │
    │ createdAt            │
    │ updatedAt            │
    └──────────┬───────────┘
               │
               │
         ┌─────┴──────────────┐
         │                    │
         │                    │
         ▼                    ▼
    ┌──────────────┐    ┌──────────────┐
    │     User     │    │     Task     │
    │──────────────│    │──────────────│
    │ id           │    │ id           │
    │ email        │    │ title        │
    │ passwordHash │    │ description  │
    │ role         │    │ status       │
    │ orgId        │    │ ownerId      │
    └──────┬───────┘    │ orgId        │
           │            └──────┬───────┘
           │                   │
           └─────────┬─────────┘
                     │
                     ▼
            ┌─────────────────┐
            │   Audit Log     │
            │─────────────────│
            │ id              │
            │ action          │
            │ resourceType    │
            │ resourceId      │
            │ details         │
            │ userId          │
            │ organizationId  │
            │ createdAt       │
            └─────────────────┘

## Organization Isolation

Organization membership is part of the authorization model.

Task operations receive the authenticated user's organization context so that users operate on resources belonging to their organization.

---

# Access Control

TurboVets uses Role-Based Access Control (RBAC) combined with explicit permissions.

The authorization hierarchy is:

    User
     │
     ├── Organization
     │
     └── Role
          │
          └── Permissions

The application currently supports three roles:

    VIEWER
    ADMIN
    OWNER

---

## Viewer

Viewer users have read-only access to tasks.

They can:

- Read tasks

They cannot:

- Create tasks
- Update tasks
- Delete tasks
- Access restricted administrative functionality

The RBAC test suite verifies these restrictions.

---

## Admin

Admin users can manage operational tasks and access authorized audit information.

They can:

- Read tasks
- Create tasks
- Update tasks
- Delete tasks
- Read audit logs

---

## Owner

Owner users have the highest application-level permissions.

They can:

- Read tasks
- Create tasks
- Update tasks
- Delete tasks
- Read audit logs

---

# Permissions

The application uses explicit permissions to determine what an authenticated user can do.

Task permissions include:

    TASK_READ
    TASK_CREATE
    TASK_UPDATE
    TASK_DELETE

Audit access is controlled separately through an audit permission.

The backend uses guards to enforce authorization.

Conceptually:

    HTTP Request
         │
         ▼
    JWT Authentication
         │
         ▼
    JwtAuthGuard
         │
         ▼
    Authenticated User
         │
         ▼
    PermissionsGuard
         │
         ▼
    Required Permission
         │
         ▼
    Controller
         │
         ▼
    Service
         │
         ▼
    Organization-Scoped Data

This keeps authentication and authorization separate.

The frontend may hide functionality based on the user's role, but the backend remains the authoritative security boundary.

---

# JWT Authentication

Authentication is implemented using JWT access tokens.

## Login Flow

    User
     │
     │ Email + Password
     ▼
    POST /api/auth/login
     │
     ▼
    Authentication Service
     │
     ├── Validate user
     ├── Validate password
     └── Generate JWT
     │
     ▼
    JWT Access Token
     │
     ▼
    Angular Dashboard

The JWT contains user identity and authorization information.

The frontend uses the token to maintain the authenticated session and determine the current user.

The backend validates the JWT before allowing access to protected endpoints.

---

# API Documentation

Base URL:

    http://localhost:3000/api

Protected endpoints require a bearer token:

    Authorization: Bearer <access-token>

---

# Authentication Endpoints

## Login

### Request

    POST /api/auth/login
    Content-Type: application/json

Example request:

    {
      "email": "admin@example.com",
      "password": "password"
    }

### Response

    {
      "accessToken": "<jwt>"
    }

---

## Current User

### Request

    GET /api/auth/me
    Authorization: Bearer <access-token>

### Example Response

    {
      "id": "user-id",
      "email": "admin@example.com",
      "role": "ADMIN",
      "organizationId": "organization-id"
    }

---

# Task Endpoints

## Get Tasks

    GET /api/tasks
    Authorization: Bearer <access-token>

Required permission:

    TASK_READ

### Example Response

    [
      {
        "id": "task-id",
        "title": "Review operations",
        "description": "Review current operational tasks",
        "status": "TODO",
        "createdAt": "2026-08-17T12:00:00.000Z",
        "updatedAt": "2026-08-17T12:00:00.000Z"
      }
    ]

---

## Create Task

    POST /api/tasks
    Authorization: Bearer <access-token>
    Content-Type: application/json

Required permission:

    TASK_CREATE

### Request

    {
      "title": "Review operations",
      "description": "Review current operational tasks"
    }

### Example Response

    {
      "id": "task-id",
      "title": "Review operations",
      "description": "Review current operational tasks",
      "status": "TODO"
    }

The authenticated user becomes associated with the task and the task is scoped to the user's organization.

---

## Update Task

    PUT /api/tasks/:id
    Authorization: Bearer <access-token>
    Content-Type: application/json

Required permission:

    TASK_UPDATE

### Request

    {
      "title": "Review operations - updated",
      "status": "IN_PROGRESS"
    }

### Example Response

    {
      "id": "task-id",
      "title": "Review operations - updated",
      "description": "Review current operational tasks",
      "status": "IN_PROGRESS"
    }

---

## Delete Task

    DELETE /api/tasks/:id
    Authorization: Bearer <access-token>

Required permission:

    TASK_DELETE

Example:

    DELETE /api/tasks/task-id

---

# Audit API

## Get Audit Logs

    GET /api/audit
    Authorization: Bearer <access-token>

Required permission:

    AUDIT_READ

### Example Response

    [
      {
        "id": "audit-id",
        "action": "UPDATE",
        "resourceType": "Task",
        "resourceId": "task-id",
        "details": "Task updated",
        "user": {
          "email": "admin@example.com",
          "role": "ADMIN"
        },
        "organization": {
          "name": "TurboVets"
        },
        "createdAt": "2026-08-17T12:00:00.000Z"
      }
    ]

---

# Task Completion Visualization

The dashboard includes a task completion visualization.

The visualization provides a quick overview of task progress using the current task statuses:

    TODO
    IN_PROGRESS
    DONE

The dashboard can display:

- Total tasks
- Tasks remaining
- Tasks in progress
- Completed tasks
- Completion percentage

The visualization is driven from the same task data used by the task board.

When a user moves a task through the workflow, the task status is updated and the completion visualization reflects the new state.

---

# Audit Logging

The application provides an audit log interface for authorized users.

Audit records include:

    Action
    Resource Type
    Resource ID
    Details
    User
    Role
    Organization
    Timestamp

Supported actions:

    CREATE
    UPDATE
    DELETE

This provides a traceable history of important task operations.

---

# Testing

The workspace uses Jest for unit and component testing.

Run all tests:

    npx nx run-many -t test

Run tests for a specific project:

    npx nx run @org/data:test

    npx nx run @org/auth:test

    npx nx run @org/api:test

    npx nx run dashboard:test

The current test suite covers:

- Shared data functionality
- RBAC permissions
- API functionality
- Angular dashboard behavior
- Authentication-related behavior
- Theme behavior

The full test suite has been validated successfully across the four application/library projects.

---

# Build

Build all projects:

    npx nx run-many -t build

Build the API:

    npx nx run @org/api:build

Build the dashboard:

    npx nx run dashboard:build

Build the authentication library:

    npx nx run @org/auth:build

Build the data library:

    npx nx run @org/data:build

Nx caching allows previously generated outputs to be reused when source inputs have not changed.

---

# Useful Nx Commands

Show all projects:

    npx nx show projects

Start the backend:

    npx nx serve api

Start the frontend:

    npx nx serve dashboard

Run all tests:

    npx nx run-many -t test

Build all projects:

    npx nx run-many -t build

Reset Nx:

    npx nx reset

---

# Future Considerations

The current implementation provides the required authentication, authorization, organization scoping, task management, visualization, and audit functionality.

Several improvements would be appropriate for a production deployment.

---

## Advanced Role Delegation

The current implementation uses predefined roles.

A future implementation could support:

- Custom roles
- Organization-specific roles
- Permission inheritance
- Temporary role delegation
- Delegated administration
- User-specific permission overrides
- Resource-level permissions

For example:

    Organization Owner
           │
           ├── Administrator
           │
           ├── Task Manager
           │
           ├── Auditor
           │
           └── Viewer

This would allow organizations to define their own authorization model without requiring application code changes.

---

# Production-Ready Security

## JWT Refresh Tokens

The current implementation uses JWT access tokens.

A production implementation should use short-lived access tokens together with refresh tokens.

    Access Token
        │
        └── Short expiration

    Refresh Token
        │
        ├── Rotation
        ├── Revocation
        └── Secure storage

Recommended improvements include:

- Short-lived access tokens
- Refresh-token rotation
- Refresh-token revocation
- Session tracking
- Secure cookie storage where appropriate
- Logout invalidation

---

## CSRF Protection

If authentication or refresh tokens are stored in cookies, CSRF protection should be implemented.

Potential protections include:

- SameSite cookies
- CSRF tokens
- Origin validation
- Secure cookies
- HTTPS-only cookies

---

## RBAC Caching

As the number of users, organizations, roles, and permissions grows, permission checks can become more expensive.

A permission cache could be introduced:

    User
     │
     ▼
    Role
     │
     ▼
    Permissions
     │
     ▼
    Cache

Potential technologies include:

- Redis
- Distributed caching
- In-memory caching for smaller deployments

Cache invalidation should occur when:

- A user's role changes
- A role's permissions change
- Organization membership changes
- Permission definitions change

---

# Efficient Scaling of Permission Checks

The current authorization model evaluates permissions through API guards.

For a larger deployment, permission checks could be optimized by:

1. Resolving permissions once per request.
2. Caching role-to-permission mappings.
3. Avoiding repeated database lookups.
4. Using permission versions to invalidate stale authorization data.
5. Caching organization membership.
6. Keeping organization filtering within the service/data-access layer.
7. Using distributed caching when running multiple API instances.

A scalable authorization pipeline could look like:

    HTTP Request
         │
         ▼
    JWT Validation
         │
         ▼
    Authenticated User
         │
         ▼
    Permission Cache
         │
         ▼
    Permissions Guard
         │
         ▼
    Organization Scope
         │
         ▼
    Service Layer
         │
         ▼
    Database

---

# Production Database

SQLite is currently suitable for local development and evaluation.

For production, PostgreSQL would be a stronger choice because it provides:

- Better concurrent write performance
- Strong transactional support
- Production-grade operational tooling
- Managed hosting options
- Better support for larger datasets
- Better support for horizontally scaled applications

The use of TypeORM provides an abstraction between the application and persistence layer, making a future database migration more straightforward.

---

# Additional Production Security Considerations

Before deploying to production, the following should be addressed:

- Use strong randomly generated JWT secrets.
- Store secrets outside source control.
- Use HTTPS.
- Implement JWT refresh-token rotation.
- Add CSRF protection where cookie-based authentication is used.
- Add rate limiting to authentication endpoints.
- Add brute-force protection.
- Configure CORS explicitly.
- Validate all external input.
- Use a production database.
- Disable development-only database synchronization.
- Add security monitoring.
- Add structured logging.
- Add application monitoring and alerting.
- Regularly audit dependencies for vulnerabilities.

---

# Project Status

## Implemented

- [x] Nx monorepo
- [x] Angular dashboard
- [x] NestJS backend
- [x] TypeORM persistence
- [x] SQLite development database
- [x] JWT authentication
- [x] Role-based access control
- [x] Permission-based authorization
- [x] Organization-scoped data access
- [x] Viewer role
- [x] Admin role
- [x] Owner role
- [x] Task CRUD
- [x] Task status workflow
- [x] Drag-and-drop task management
- [x] Task completion visualization
- [x] Audit logging
- [x] Jest testing
- [x] Nx build pipeline

## Future

- [ ] JWT refresh tokens
- [ ] Refresh-token rotation
- [ ] CSRF protection
- [ ] RBAC caching
- [ ] Advanced role delegation
- [ ] Custom organization roles
- [ ] PostgreSQL production deployment
- [ ] Rate limiting
- [ ] Security monitoring
- [ ] Distributed permission caching

---
