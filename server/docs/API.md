# Grievance Platform API reference

Base URL: http://localhost:5000/api

## Conventions
- Send JSON with Content-Type: application/json.
- Success: { "success": true, "message": "...", "data": {}, "meta": {} } (meta on lists)
- Error: { "success": false, "message": "...", "errors": [ { "field": "...", "message": "..." } ] }
- 400 invalid input, 401 not logged in, 403 wrong role, 404 not found, 409 not allowed now, 413 body too large, 429 too many attempts, 500 server error
- Public: GET /health

## Frontend connection
- Put the base URL in an environment variable (Vite: VITE_API_URL).
- Add the frontend's exact origin to CLIENT_URLS on the server, then restart.
- No cookies are used, so credentials mode is not needed.

## Other sample requests
    POST  /auth/login, /auth/admin/login   { "email": "asha@example.com", "password": "Secret123" }
    PUT   /users/profile                   { "name": "Asha Roy", "phone": "9000000000" }
    PUT   /users/change-password           { "currentPassword": "Secret123", "newPassword": "NewSecret456" }
    POST  /departments                     { "name": "Parks", "description": "Public parks" }
    POST  /departments/:id/officers        { "name": "R. Sen", "designation": "Engineer" }
    PATCH /admin/grievances/:id/priority   { "priority": "High" }

## Authentication API (base: /api)

| Method | Path | Body | Success |
|---|---|---|---|
| POST | /auth/register | name, email, password, phone?, address? | 201 |
| POST | /auth/login | email, password (citizens only) | 200 |
| POST | /auth/admin/login | email, password (admins only) | 200 |
| GET | /auth/me | none (token) | 200 |
| PUT | /users/change-password | currentPassword, newPassword (token) | 200 |

Password: 8+ characters with a letter and a number. Unknown fields are rejected.

### Sample request (register)
    { "name": "Asha Roy", "email": "asha@example.com", "password": "Secret123" }

### Sample response (register, login)
    { "success": true, "message": "Registration successful",
      "data": { "token": "<jwt>", "user": { "_id": "...", "name": "Asha Roy",
        "email": "asha@example.com", "role": "user", "createdAt": "...", "updatedAt": "..." } } }

### Sample error
    { "success": false, "message": "Validation failed",
      "errors": [ { "field": "email", "message": "Enter a valid email" } ] }

### Token handling
- Send `Authorization: Bearer <token>` on protected requests. No cookies are used.
- On 401 for a protected request, discard the token and show the login page.
- 403 means logged in but not allowed. 429 means too many failed attempts.
- After a password change, replace the stored token with `data.token`.
- Logout: delete the token in the frontend.

## User Portal API (base: /api, all need Authorization: Bearer <token>)

| Method | Path | Notes |
|---|---|---|
| GET | /users/profile | Current profile |
| PUT | /users/profile | name, phone, address (at least one; email is fixed) |
| POST | /grievances | title (5-150), description (10-3000), category, priority? |
| GET | /grievances/my | ?status=&category=&page=1&limit=10 |
| GET | /grievances/:id | Details and timeline; _id or GRV number |

Grievance routes are for the "user" role. Unknown fields are rejected.

### Submit request
    { "title": "No water supply", "description": "No water for three days.",
      "category": "Water Supply", "priority": "High" }

### Response 201 (GET /:id has the same data.grievance)
    { "success": true, "message": "Grievance submitted", "data": { "grievance": {
      "_id": "...", "grievanceId": "GRV-20261229-A1B2C3", "title": "No water supply",
      "description": "...", "category": "Water Supply", "priority": "High",
      "status": "Submitted", "escalationLevel": 0, "assignedDepartment": null,
      "assignedOfficer": null, "submittedAt": "...", "updatedAt": "...", "dueAt": "...",
      "resolutionDetails": null, "resolvedAt": null,
      "timeline": [ { "action": "Submitted", "toStatus": "Submitted", "at": "..." } ],
      "resolutions": [] } } }

### List response
    { "success": true, "message": "OK", "data": { "grievances": [ ... ] },
      "meta": { "page": 1, "limit": 10, "total": 1, "totalPages": 1 } }

List items omit timeline and resolutions. Another user's grievance returns 404.

## Admin grievance API (base: /api/admin, admin token required)

| Method | Path | Notes |
|---|---|---|
| GET | /grievances | q, status, category, priority, department, from, to (YYYY-MM-DD, UTC), overdue=true, sort=newest/oldest/due, page, limit |
| GET | /grievances/:id | Full record and allowedStatuses; _id or GRV number |
| PATCH | /grievances/:id/status | { "status": "Under Review", "remarks": "optional" } |
| PATCH | /grievances/:id/priority | { "priority": "High" } (recalculates the deadline) |

status accepts Under Review, In Progress, Resolved, Rejected.
Resolved and Rejected need remarks. In Progress and Resolved need a department.
Remarks are visible to the citizen.

### Detail response (also returned by both PATCH routes)
    { "success": true, "message": "Status updated", "data": {
      "grievance": { "_id": "...", "grievanceId": "GRV-...", "title": "...", "status": "Under Review",
        "priority": "Medium", "user": { "_id": "...", "name": "...", "email": "..." },
        "activity": [ { "action": "Status changed", "fromStatus": "Submitted", "toStatus": "Under Review",
          "by": { "_id": "...", "name": "..." }, "at": "..." } ] },
      "allowedStatuses": ["Rejected"] } }

List: data.grievances (no histories) with meta { page, limit, total, totalPages }.
409 means the change is not allowed now, or someone else edited the record: reload.

## Departments and assignment (base: /api, admin token required)

| Method | Path | Body / query |
|---|---|---|
| POST | /departments | name, description? |
| GET | /departments | ?active=true |
| GET | /departments/workload | counts per department plus unassigned |
| GET | /departments/:id | |
| PUT | /departments/:id | name?, description?, isActive? |
| DELETE | /departments/:id | deactivates |
| POST | /departments/:id/officers | name, designation?, email? |
| PATCH | /departments/:id/officers/:officerId | name?, designation?, email?, isActive? |
| PATCH | /admin/grievances/:id/assign | departmentId, officerId?, remarks? |

Departments or officers with open grievances cannot be deactivated (409).

### Department response
    { "success": true, "message": "OK", "data": { "department": {
      "_id": "...", "name": "Water Supply", "isActive": true,
      "officers": [ { "_id": "...", "name": "R. Sen", "isActive": true } ] } } }

### Assign request
    { "departmentId": "<id>", "officerId": "<id>", "remarks": "Please inspect" }
The response matches the admin grievance detail.

### Workload response data
    { "departments": [ { "_id": "...", "name": "Roads", "isActive": true,
        "total": 1, "open": 1, "resolved": 0, "overdue": 0 } ],
      "unassigned": { "total": 0, "open": 0, "resolved": 0, "overdue": 0 } }

## Escalation (base: /api/admin, admin token required)

| Method | Path | Body / query |
|---|---|---|
| PATCH | /grievances/:id/escalate | { "reason": "...", "level": 2 } (level optional: next one) |
| GET | /escalations | ?level= (1 to 3)&page=&limit= (open grievances only) |
| POST | /escalations/run | runs the overdue check now |

Levels only go up. Resolved and rejected grievances are never escalated.
Automatic rule: Level 1 when overdue, one more per ESCALATION_STEP_HOURS, up to 3.
Reasons are visible to admins only; citizens see "Escalated to Level N".

### Escalate response
The admin grievance detail, with escalations:
    "escalations": [ { "level": 1, "reason": "...", "isAutomatic": false,
                       "by": { "_id": "...", "name": "..." }, "at": "..." } ]

### Run response
    { "success": true, "message": "Escalation check complete", "data": { "escalated": 2 } }

## Resolution and feedback (base: /api, token required)

| Method | Path | Who | Body / query |
|---|---|---|---|
| PATCH | /admin/grievances/:id/status | admin | { "status": "Resolved", "remarks": "Pipe replaced" } |
| POST | /admin/grievances/:id/resolution-notes | admin | { "description": "Parts ordered" } |
| POST | /grievances/:id/feedback | owner | { "rating": 4, "comment": "Good" } |
| GET | /admin/feedback | admin | ?rating=&page=&limit= |

rating must be a JSON number from 1 to 5. One feedback per resolved grievance.
GET /grievances/:id includes resolutions, resolutionDetails and feedback (or null).

### Feedback response (201)
    { "success": true, "message": "Thank you for your feedback", "data": { "feedback": {
      "_id": "...", "grievance": "...", "user": "...", "rating": 4, "comment": "Good",
      "createdAt": "...", "updatedAt": "..." } } }

### Admin list response data
    { "feedback": [ { "rating": 4, "comment": "Good", "user": { "name": "..." },
        "grievance": { "grievanceId": "GRV-...", "title": "..." } } ],
      "summary": { "count": 1, "averageRating": 4,
        "distribution": { "1": 0, "2": 0, "3": 0, "4": 1, "5": 0 } } }

## Dashboard and analytics (base: /api/admin, admin token required)

### GET /dashboard, sample data
    { "total": 4, "pending": 2, "inProgress": 1, "resolved": 1, "rejected": 1,
      "escalated": 1, "overdue": 1, "byStatus": { "Submitted": 0, "...": 0 },
      "resolutionRate": 25, "averageResolutionHours": 48,
      "averageRating": 4, "feedbackCount": 1 }

### GET /analytics?months=12 (1 to 24), sample data
    { "overall": { "resolutionRate": 25, "averageResolutionHours": 48, "averageRating": 4, "feedbackCount": 1 },
      "departmentDistribution": [ { "department": "Water Supply", "count": 2 }, { "department": "Unassigned", "count": 2 } ],
      "categoryDistribution": [ { "category": "Water Supply", "count": 4 } ],
      "monthly": [ { "month": "2026-10", "submitted": 3, "resolved": 0 } ],
      "departmentPerformance": [ { "_id": "...", "name": "Water Supply", "total": 2, "open": 1,
        "resolved": 1, "overdue": 1, "resolutionRate": 50, "onTimeRate": 100,
        "averageResolutionHours": 48, "averageRating": 4 } ] }

Both are wrapped in { "success": true, "message": "OK", "data": ... }.

### Definitions
- pending: not Resolved or Rejected (includes In Progress and escalated)
- escalated: open with level 1 or higher, whatever the current status
- resolutionRate: resolved / all grievances x 100 (rejected count in the total)
- onTimeRate: resolved by the deadline / resolved x 100
- months are Indian time; rates are percentages; null means no data
- only "monthly" depends on the months parameter; everything else covers all time
