# WorkSphere API Documentation

Base URL (Development): `http://localhost:5000`

## Health Check
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Returns API status and MongoDB connection state |

## Authentication (`/api/v1/auth`)
| Method | Endpoint | Auth | Body / Headers | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | `{ name, email, password, role? }` | Registers a `Client` or `Freelancer` and returns a JWT + safe user object |
| `POST` | `/api/v1/auth/login` | Public | `{ email, password }` | Authenticates user and returns a JWT + safe user object |
| `GET` | `/api/v1/auth/me` | Bearer JWT | `Authorization: Bearer <token>` | Returns the authenticated user profile |

## Socket.io Foundation
- **URL**: `http://localhost:5000`
- **Auth**: Pass `{ auth: { token: "<jwt>" } }` in the Socket.io handshake.
- **Rooms joined automatically**: `user:<userId>` and `role:<role>`.

## Response Conventions
- **Success**: `{ "success": true, "message"?: "...", "data": ... }`
- **Error**: `{ "success": false, "message": "...", "errors"?: [...] }`

## Team Ownership Boundaries
| Role | Frontend Routes | Frontend Layout | Module Folders |
| :--- | :--- | :--- | :--- |
| Admin | `/admin/*` | `client/src/layouts/AdminLayout.tsx` | `client/src/pages/admin/`, `client/src/components/admin/` |
| Client | `/client/*` | `client/src/layouts/ClientLayout.tsx` | `client/src/pages/client/`, `client/src/components/client/` |
| Freelancer | `/freelancer/*` | `client/src/layouts/FreelancerLayout.tsx` | `client/src/pages/freelancer/`, `client/src/components/freelancer/` |
| Support | `/support/*` | `client/src/layouts/SupportLayout.tsx` | `client/src/pages/support/`, `client/src/components/support/` |
