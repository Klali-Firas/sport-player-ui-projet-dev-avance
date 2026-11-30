# Frontend API handoff

This document describes the management and dashboard APIs for the sport platform. The backend runs at `http://localhost:8081` by default; all routes below are relative to that host and use JSON.

## Conventions

- API prefix: `/api/v1`
- Collection `GET` responses are JSON arrays. `POST` returns `201 Created`; successful `PUT` returns `200 OK`; successful `DELETE` returns `204 No Content`.
- A missing resource returns `404`. Invalid fields or business rules return `400`; duplicate unique values are rejected.
- IDs are numeric. Dates use ISO-8601 (`YYYY-MM-DD`). Enum values are uppercase strings.
- Use the response representation shown for both create/update results and item reads. Request payloads omit `id`.
- There is currently no authentication or role-enforcement middleware in this backend. `Staff.role` is personnel classification data, not an authorization credential.

## Sport categories

Use the manager to create/edit the categories used by teams and category dropdowns.

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/api/v1/sport-categories` | List categories |
| `POST` | `/api/v1/sport-categories` | Create |
| `GET` | `/api/v1/sport-categories/{id}` | Read one |
| `PUT` | `/api/v1/sport-categories/{id}` | Replace/update |
| `DELETE` | `/api/v1/sport-categories/{id}` | Delete when not referenced by a team |

```json
// SportCategory request
{ "name": "Football", "subCategory": "Indoor" }

// SportCategory response
{ "id": 1, "name": "Football", "subCategory": "Indoor" }
```

`name` is required and unique; `subCategory` is optional. Team create continues to use `sportCategoryId`, which can be null:

```json
{ "name": "City FC", "sportCategoryId": 1 }
```

## Staff

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/api/v1/staff` | List staff |
| `POST` | `/api/v1/staff` | Create |
| `GET` | `/api/v1/staff/{id}` | Read one |
| `PUT` | `/api/v1/staff/{id}` | Replace/update |
| `DELETE` | `/api/v1/staff/{id}` | Delete |

```json
// Staff request
{
  "firstName": "Alex",
  "lastName": "Morgan",
  "email": "alex@example.com",
  "phone": "+1-555-0100",
  "role": "TECHNICAL",
  "teamId": 1
}

// Staff response
{
  "id": 7,
  "firstName": "Alex",
  "lastName": "Morgan",
  "email": "alex@example.com",
  "phone": "+1-555-0100",
  "role": "TECHNICAL",
  "teamId": 1
}
```

`role`: `TECHNICAL`, `ADMINISTRATIVE`, or `MEDICAL`. `teamId` and `phone` are optional; email is required and unique.

## Equipment

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/api/v1/equipment` | List equipment |
| `POST` | `/api/v1/equipment` | Create |
| `GET` | `/api/v1/equipment/{id}` | Read one |
| `PUT` | `/api/v1/equipment/{id}` | Replace/update |
| `DELETE` | `/api/v1/equipment/{id}` | Delete |

```json
// Equipment request
{
  "name": "Training cones",
  "category": "Training",
  "quantity": 30,
  "status": "AVAILABLE",
  "location": "Storage A",
  "facilityId": 2
}

// Equipment response
{
  "id": 3,
  "name": "Training cones",
  "category": "Training",
  "quantity": 30,
  "status": "AVAILABLE",
  "location": "Storage A",
  "facilityId": 2
}
```

`status`: `AVAILABLE`, `IN_USE`, `MAINTENANCE`, or `RETIRED`. `facilityId` and `location` are optional; `quantity` is a non-negative integer.

## Facilities

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/api/v1/facilities` | List facilities |
| `POST` | `/api/v1/facilities` | Create |
| `GET` | `/api/v1/facilities/{id}` | Read one |
| `PUT` | `/api/v1/facilities/{id}` | Replace/update |
| `DELETE` | `/api/v1/facilities/{id}` | Delete |

```json
// Facility request
{
  "name": "Main Stadium",
  "type": "Stadium",
  "address": "1 Sports Way",
  "status": "OPERATIONAL",
  "capacity": 12000
}

// Facility response
{
  "id": 2,
  "name": "Main Stadium",
  "type": "Stadium",
  "address": "1 Sports Way",
  "status": "OPERATIONAL",
  "capacity": 12000
}
```

`status`: `OPERATIONAL`, `MAINTENANCE`, or `CLOSED`. `type` and `address` are required; `capacity` is a required non-negative integer.

## Rewards and achievements

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/api/v1/achievements` | List achievements |
| `POST` | `/api/v1/achievements` | Create |
| `GET` | `/api/v1/achievements/{id}` | Read one |
| `PUT` | `/api/v1/achievements/{id}` | Replace/update |
| `DELETE` | `/api/v1/achievements/{id}` | Delete |

```json
// Achievement request
{
  "title": "League Champions",
  "description": "First place in the regional league",
  "level": "GOLD",
  "awardedAt": "2026-05-20",
  "recipientType": "TEAM",
  "recipientId": 1
}

// Achievement response
{
  "id": 11,
  "title": "League Champions",
  "description": "First place in the regional league",
  "level": "GOLD",
  "awardedAt": "2026-05-20",
  "recipientType": "TEAM",
  "recipientId": 1
}
```

`level`: `BRONZE`, `SILVER`, `GOLD`, or `PLATINUM`. `recipientType`: `PLAYER`, `TEAM`, or `STAFF`. `awardedAt` is an ISO date. `recipientId` refers to an ID from the selected resource type.

## Practices and regulations

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/api/v1/regulations` | List regulations |
| `POST` | `/api/v1/regulations` | Create |
| `GET` | `/api/v1/regulations/{id}` | Read one |
| `PUT` | `/api/v1/regulations/{id}` | Replace/update |
| `DELETE` | `/api/v1/regulations/{id}` | Delete |

```json
// Regulation request
{
  "title": "Equipment safety",
  "summary": "Inspection requirements for shared equipment",
  "category": "Safety",
  "jurisdiction": "Club",
  "effectiveDate": "2026-01-01",
  "reviewDate": "2027-01-01",
  "documentUrl": "https://example.org/policies/equipment",
  "status": "ACTIVE"
}

// Regulation response
{
  "id": 4,
  "title": "Equipment safety",
  "summary": "Inspection requirements for shared equipment",
  "category": "Safety",
  "jurisdiction": "Club",
  "effectiveDate": "2026-01-01",
  "reviewDate": "2027-01-01",
  "documentUrl": "https://example.org/policies/equipment",
  "status": "ACTIVE"
}
```

`status`: `DRAFT`, `ACTIVE`, or `ARCHIVED`. `summary`, `category`, `jurisdiction`, and `effectiveDate` are required. `reviewDate` and `documentUrl` are optional.

## Dashboard and visualizations

These are read-only aggregate endpoints; use their returned values as chart/card data rather than hard-coding metrics.

### `GET /api/v1/dashboard/overview`

Returns the current totals:

```json
{
  "players": 24,
  "teams": 3,
  "staff": 8,
  "equipment": 45,
  "facilities": 2,
  "achievements": 6,
  "regulations": 4
}
```

### `GET /api/v1/dashboard/team-roster`

Returns one row per team, suitable for a roster-size bar chart:

```json
[
  { "teamId": 1, "teamName": "City FC", "playerCount": 18 },
  { "teamId": 2, "teamName": "United", "playerCount": 6 }
]
```

## Existing team integration

`GET /api/v1/teams` and `POST /api/v1/teams` remain available. Team create accepts `{ "name": "...", "sportCategoryId": 1 }`; the category ID comes from `/api/v1/sport-categories`. The current team response shape is `{ "id": 1, "name": "...", "sportCategoryId": 1 }`.
