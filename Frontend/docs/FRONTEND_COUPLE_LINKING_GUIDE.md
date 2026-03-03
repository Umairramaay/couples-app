# Frontend Implementation Guide: Couple Linking System

## Overview
After signup/login, users can either operate solo or link with a partner. This guide covers all endpoints, flows, and UI components needed.

---

## 1. API Endpoints Reference

| Method | Endpoint | Purpose | Auth |
|--------|----------|---------|------|
| GET | `/api/couples/me/` | Get current couple status | ✅ Required |
| POST | `/api/couples/invite/` | Send invite to partner | ✅ Required |
| GET | `/api/couples/pending-invites/` | Get pending invites received | ✅ Required |
| POST | `/api/couples/accept/` | Accept a pending invite | ✅ Required |
| DELETE | `/api/couples/invite/` | Decline/cancel invite | ✅ Required |
| POST | `/api/couples/unlink/` | Request to unlink | ✅ Required |
| DELETE | `/api/couples/unlink/` | Cancel unlink request | ✅ Required |

---

## 2. Post-Login Flow

**After user logs in:**

```javascript
// Step 1: Check couple status
GET /api/couples/me/
  → If 404: User is solo (no couple)
  → If 200: User has a couple (active or pending)

// Step 2: If user is solo, check for pending invites
GET /api/couples/pending-invites/
  → If count > 0: Show badge on home screen
```

---

## 3. Couple Setup Screen (Post-Signup, if solo)

**Show user two options:**
- "Invite Partner" → Open invite modal
- "Continue Solo" → Skip to home screen

### Option A: Invite Partner Modal

**Input Fields:**
- Email address OR Username (radio toggle or tabs)
- Partner Email: `[________]`
- OR
- Partner Username: `[________]`

**Request:**
```json
POST /api/couples/invite/
{
  "partner_email": "partner@example.com"
}
// OR
{
  "partner_username": "partner_username"
}
```

**Success Response (201):**
```json
{
  "id": 1,
  "user_a": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "country_code": "+1",
    "phone_number": "2025551234"
  },
  "user_b": {
    "id": 2,
    "username": "jane_doe",
    "email": "jane@example.com",
    "country_code": "+1",
    "phone_number": "2025552345"
  },
  "status": "pending",
  "created_at": "2026-03-03T10:00:00Z",
  "expires_at": "2026-03-05T10:00:00Z",
  "invited_by": { "id": 1, "username": "john_doe", "email": "john@example.com" },
  "accepted_at": null,
  "unlink_requested_by_a_at": null,
  "unlink_requested_by_b_at": null,
  "ended_at": null
}
```

**Error Responses:**
- `400`: Missing both email and username → "Please provide either email or username"
- `400`: Self-invite → "You cannot invite yourself"
- `404`: User not found → "User not found with that email/username"
- `409`: User already in couple → "That user is already in a couple" or "You are already in a couple"

**UI After Success:**
- Show: "Invite sent to [partner_email/username]!"
- Show pending status (both users see this)
- Allow option to cancel invite

---

## 4. Home Screen Updates

### A. Couple Status Badge/Section

If user has a couple, show:

```
┌─────────────────────────────────┐
│  Your Partner                   │
│  📌 Jane Doe (@jane_doe)        │
│                                 │
│  Status: [Pending / Active]     │
│  ├─ If Pending:                 │
│  │  └─ Expires: 2 days left     │
│  │  └─ [Accept] [Decline]       │
│  │                              │
│  ├─ If Active:                  │
│  │  └─ Linked since: Mar 3      │
│  │  └─ [Unlink]                 │
└─────────────────────────────────┘
```

### B. Pending Invites Badge

If `pending_invites.count > 0`:
- Show red badge with count (e.g., "❤️ 2 pending")
- Click to see list

---

## 5. Pending Invites Modal/Screen

**Endpoint:**
```
GET /api/couples/pending-invites/
```

**Response:**
```json
{
  "count": 1,
  "pending_invites": [
    {
      "id": 1,
      "from_user": {
        "id": 5,
        "username": "john_doe",
        "email": "john@example.com"
      },
      "created_at": "2026-03-03T10:00:00Z",
      "expires_at": "2026-03-05T10:00:00Z"
    }
  ]
}
```

**UI:**
```
┌─────────────────────────────────┐
│  Pending Invites                │
├─────────────────────────────────┤
│ John Doe (@john_doe)            │
│ john@example.com                │
│ Sent: 3 hours ago               │
│ Expires in: 1 day 21 hours      │
│ [Accept] [Decline]              │
├─────────────────────────────────┤
│ Jane Smith (@jane_smith)        │
│ jane@example.com                │
│ Sent: 2 days ago                │
│ Expires in: 6 hours (⚠️ Soon!)   │
│ [Accept] [Decline]              │
└─────────────────────────────────┘
```

---

## 6. Accept Invite Flow

**Request:**
```json
POST /api/couples/accept/
{}
```

**Success Response (200):**
```json
{
  "id": 1,
  "user_a": { "id": 1, "username": "john_doe", "email": "john@example.com" },
  "user_b": { "id": 2, "username": "jane_doe", "email": "jane@example.com" },
  "status": "active",
  "created_at": "2026-03-03T10:00:00Z",
  "expires_at": null,
  "invited_by": { "id": 1, "username": "john_doe", "email": "john@example.com" },
  "accepted_at": "2026-03-03T11:00:00Z",
  "unlink_requested_by_a_at": null,
  "unlink_requested_by_b_at": null,
  "ended_at": null
}
```

**Error Responses:**
- `400`: No pending invite → "No pending invite to accept"
- `403`: Not the invited partner → "Only the invited partner can accept"
- `410`: Invite expired → "This invite has expired (2 days). Please ask them to send a new invite."

**UI After Success:**
- Hide pending invites
- Show new couple status (Active)
- Redirect to home or show celebration message

---

## 7. Decline/Cancel Invite Flow

**Request:**
```json
DELETE /api/couples/invite/
{}
```

**Success Response (204):**
- No content returned

**UI:**
- Remove from pending list
- Show confirmation: "Invite declined"

---

## 8. Active Couple Screen

Once couple is **active**, show:

```
┌─────────────────────────────────┐
│  💑 You & Jane Doe              │
│                                 │
│  Status: Active ✅              │
│  Linked Since: March 3, 2026    │
│                                 │
│  Shared Features Unlocked:      │
│  ✅ Shared Wishlist             │
│  ✅ Shared Planned Date         │
│                                 │
│  [Unlink] [Settings]            │
└─────────────────────────────────┘
```

---

## 9. Unlink Flow

### Step 1: User A requests unlink

**Request:**
```json
POST /api/couples/unlink/
{}
```

**Response (200):**
```json
{
  "id": 1,
  "user_a": { "id": 1, "username": "john_doe", "email": "john@example.com" },
  "user_b": { "id": 2, "username": "jane_doe", "email": "jane@example.com" },
  "status": "unlink_pending",
  "unlink_requested_by_a_at": "2026-03-03T12:00:00Z",
  "unlink_requested_by_b_at": null,
  "ended_at": null
}
```

**UI for User A:**
- Show: "You've requested to unlink. Waiting for [Partner] to confirm..."
- Button changes to: [Cancel Unlink Request]

**UI for User B:**
- Show notification: "[Partner] wants to unlink. You must both agree."
- Options: [Unlink Too] [Cancel Request (Partner)]

### Step 2: User B also requests unlink

**Request:**
```json
POST /api/couples/unlink/
{}
```

**Response (200):**
```json
{
  "status": "ENDED",
  "ended_at": "2026-03-03T12:30:00Z",
  "detail": "Couple dissolved. Both users are now free."
}
```

**UI for Both:**
- Show: "Couple has been dissolved ✅"
- Both users revert to solo mode
- Reset shared wishlist/planned date views

### Cancel Unlink Request

**Request:**
```json
DELETE /api/couples/unlink/
{}
```

**Response (200):**
```json
{
  "status": "active",
  "unlink_requested_by_a_at": null,
  "unlink_requested_by_b_at": null
}
```

**UI:**
- Show: "Unlink request cancelled. You're still a couple!"
- Button changes back to: [Unlink]

---

## 10. Error Handling Strategy

**Common Error Scenarios:**

| Scenario | API Response | Frontend Action |
|----------|---|---|
| User not found | 404 | "That user doesn't exist" |
| Self-invite | 400 | "You can't invite yourself" |
| Already in couple | 409 | "One of you is already linked to someone else" |
| Invite expired | 410 | "This invite expired. Ask them to resend" |
| Network error | Network | Show retry button |
| Unauthorized | 401 | Redirect to login |

---

## 11. State Management (Recommended)

```javascript
// Global state / Context
{
  user: { /* current user */ },
  couple: {
    status: null,  // "pending", "active", "unlink_pending", null (solo)
    data: { /* Couple object or null */ },
    loading: false,
    error: null
  },
  pendingInvites: {
    count: 0,
    list: [],
    loading: false,
    error: null
  }
}
```

---

## 12. Key Implementation Steps

1. **After Login:**
   - Check `/api/couples/me/` to get couple status
   - If 404 (solo), check `/api/couples/pending-invites/`
   - Store couple status in global state

2. **Couple Setup Screen (if solo):**
   - Show invite modal or skip option
   - On invite, POST to `/api/couples/invite/`
   - Update global state with couple status = "pending"

3. **Home Screen:**
   - Show couple status badge
   - Show pending invites count
   - Show appropriate options (Accept/Decline/Unlink)

4. **Polling (Optional but Recommended):**
   - Poll `/api/couples/me/` every 30-60 seconds
   - Allows real-time updates when partner accepts/declines

5. **Real-time Features (Future):**
   - WebSocket for instant notifications
   - For now, use polling or manual refresh

---

## 13. UI Checklist

- [ ] Post-login couple check
- [ ] Couple setup modal (invite flow)
- [ ] Pending invites badge & list
- [ ] Accept/decline buttons
- [ ] Active couple status display
- [ ] Unlink flow with confirmation
- [ ] Error messages & edge cases
- [ ] Loading states
- [ ] Responsive design
- [ ] Empty states (no couple, no pending)

---

## 14. Example Request/Response Flows

**Scenario: User A invites User B**

```
User A:
  POST /api/couples/invite/ → { "partner_email": "userb@example.com" }
  ✅ Response: couple with status="pending"
  
User B (after login):
  GET /api/couples/me/ → 404 (solo)
  GET /api/couples/pending-invites/ → count=1, shows User A
  
  Accept:
    POST /api/couples/accept/ → couple with status="active"
    
  Both users:
    GET /api/couples/me/ → couple with status="active"
    Shared features unlocked ✅
```

---

## 15. Important Notes

- **Invite Expiry:** All pending invites expire after **2 days**. After expiration, the invite cannot be accepted (returns 410 GONE).
- **Both Users Must Agree to Unlink:** Both partners must separately request unlinking for the couple to be dissolved. If one user cancels their request, the couple returns to "active" status.
- **Solo Mode:** If no couple record exists for a user, they operate in solo mode.
- **Status Flow:** pending → active → (optional: unlink_pending) → ended
- **Authentication:** All couple endpoints require JWT token in Authorization header: `Authorization: Bearer <token>`

---

## 16. API Base URL

All endpoints use:
```
Base URL: https://your-backend-domain.com/api
```

Example full endpoint:
```
GET https://your-backend-domain.com/api/couples/me/
```

---

Generated: March 3, 2026
Last Updated: For Frontend Implementation
