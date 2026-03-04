# Frontend Implementation Guide: Wishlist & Planned Dates

## Overview
Users can create and manage personal wishlists and planned dates. When partnered, couples can create and manage shared wishlists and planned dates. Shared data is only accessible when couple is active and becomes inaccessible when couple is dissolved.

---

## 1. API Endpoints Reference

### Wishlist Items

| Method | Endpoint | Purpose | Auth |
|--------|----------|---------|------|
| GET | `/api/plans/wishlist/` | List all user's wishlist items (personal + couple) | ✅ Required |
| POST | `/api/plans/wishlist/` | Create new wishlist item | ✅ Required |
| GET | `/api/plans/wishlist/{id}/` | Get specific wishlist item | ✅ Required |
| PUT | `/api/plans/wishlist/{id}/` | Update wishlist item | ✅ Required |
| DELETE | `/api/plans/wishlist/{id}/` | Delete wishlist item | ✅ Required |
| GET | `/api/plans/wishlist/personal/` | Get personal wishlist only | ✅ Required |
| GET | `/api/plans/wishlist/couple/` | Get couple's shared wishlist | ✅ Required |

### Planned Dates

| Method | Endpoint | Purpose | Auth |
|--------|----------|---------|------|
| GET | `/api/plans/planned-dates/` | List all user's planned dates | ✅ Required |
| POST | `/api/plans/planned-dates/` | Create new planned date | ✅ Required |
| GET | `/api/plans/planned-dates/{id}/` | Get specific planned date | ✅ Required |
| PUT | `/api/plans/planned-dates/{id}/` | Update planned date | ✅ Required |
| DELETE | `/api/plans/planned-dates/{id}/` | Delete planned date | ✅ Required |
| GET | `/api/plans/planned-dates/current/` | Get current "Next Date" (active planned) | ✅ Required |
| GET | `/api/plans/planned-dates/personal/` | Get personal planned dates | ✅ Required |
| GET | `/api/plans/planned-dates/couple/` | Get couple's planned dates | ✅ Required |

---

## 2. Wishlist Data Model

### Create Wishlist Item Request

```json
POST /api/plans/wishlist/

// Personal wishlist item
{
  "scope": "user",
  "user": null,
  "couple": null,
  "title": "Beach Day",
  "description": "Spend a day at the beach with picnic",
  "status": "active"
}

// Shared (couple) wishlist item
{
  "scope": "couple",
  "user": null,
  "couple": 1,  // couple ID
  "title": "Hiking Adventure",
  "description": "Hike to the mountain peak",
  "status": "active"
}
```

### Wishlist Item Response

```json
{
  "id": 1,
  "scope": "user",
  "user": 1,
  "couple": null,
  "title": "Beach Day",
  "description": "Spend a day at the beach with picnic",
  "status": "active",
  "created_by": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "country_code": "+1",
    "phone_number": "2025551234"
  },
  "shared_at": null,
  "shared_by": null,
  "source_user": null,
  "created_at": "2026-03-04T10:00:00Z",
  "updated_at": "2026-03-04T10:00:00Z"
}
```

### Wishlist Item Fields

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `scope` | string | ✅ | 'user' or 'couple' |
| `user` | integer | Conditional | Required if scope='user', null if scope='couple' |
| `couple` | integer | Conditional | Required if scope='couple', null if scope='user' |
| `title` | string | ✅ | Max 255 chars |
| `description` | string | ❌ | Optional, text field |
| `status` | string | ✅ | 'active', 'planned', 'archived' (default: 'active') |

---

## 3. Planned Dates Data Model

### Create Planned Date Request

```json
POST /api/plans/planned-dates/

// Personal planned date
{
  "scope": "user",
  "user": 1,
  "couple": null,
  "wishlist_item_id": 1,
  "scheduled_at": "2026-03-15T19:00:00Z",
  "location": "Santa Monica Beach",
  "note": "Bring sunscreen and picnic basket",
  "status": "planned"
}

// Couple planned date
{
  "scope": "couple",
  "user": null,
  "couple": 1,
  "wishlist_item_id": 2,
  "scheduled_at": "2026-03-20T09:00:00Z",
  "location": "Mountain Peak Trail",
  "note": "Early start, bring water and snacks",
  "status": "planned"
}
```

### Planned Date Response

```json
{
  "id": 1,
  "scope": "user",
  "user": 1,
  "couple": null,
  "scheduled_at": "2026-03-15T19:00:00Z",
  "location": "Santa Monica Beach",
  "note": "Bring sunscreen and picnic basket",
  "status": "planned",
  "wishlist_item": {
    "id": 1,
    "scope": "user",
    "user": 1,
    "title": "Beach Day",
    "description": "Spend a day at the beach with picnic",
    "status": "active",
    "created_by": { /* user object */ },
    "created_at": "2026-03-04T10:00:00Z",
    "updated_at": "2026-03-04T10:00:00Z"
  },
  "wishlist_item_id": 1,
  "created_by": { /* user object */ },
  "shared_at": null,
  "shared_by": null,
  "source_user": null,
  "created_at": "2026-03-04T12:00:00Z",
  "updated_at": "2026-03-04T12:00:00Z"
}
```

### Planned Date Fields

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `scope` | string | ✅ | 'user' or 'couple' |
| `user` | integer | Conditional | Required if scope='user' |
| `couple` | integer | Conditional | Required if scope='couple' |
| `scheduled_at` | datetime | ❌ | ISO 8601 format |
| `location` | string | ❌ | Max 255 chars |
| `note` | string | ❌ | Text field |
| `status` | string | ✅ | 'planned', 'completed', 'canceled' (default: 'planned') |
| `wishlist_item_id` | integer | ❌ | Link to existing wishlist item |

---

## 4. UI Flows & Screens

### 4.1 Wishlist Screen

**Layout:**
```
┌─────────────────────────────────────┐
│  Your Wishlist                      │
├─────────────────────────────────────┤
│                                     │
│  📌 Personal (3 items)  ❤️ Couple (2)│
│                                     │
│  ┌─ Beach Day                       │
│  │  Spend a day at the beach...     │
│  │  [Edit] [Delete] [Plan Date]    │
│  │                                  │
│  ┌─ Dinner Date                     │
│  │  Try that new Italian place      │
│  │  [Edit] [Delete] [Plan Date]    │
│  │                                  │
│  ┌─ Movie Night                     │
│  │  Watch a new romantic movie      │
│  │  [Edit] [Delete] [Plan Date]    │
│                                     │
│  [+ Add New Item]                  │
└─────────────────────────────────────┘
```

**Tab/Toggle Between Personal & Couple:**
- Show personal by default
- If user has active couple, show couple tab
- Each tab has independent list

### 4.2 Create/Edit Wishlist Item Modal

**Fields:**
```
Title: [Beach Day________________]
Description: [Spend a day at beach...___________]
Status: [Active ▼] (active/planned/archived)
Scope: [Personal ▼] (if solo) or [Personal / Couple ▼] (if partnered)

[Cancel] [Save]
```

**API Call:**
```
POST /api/plans/wishlist/
{
  "scope": "user",
  "title": "Beach Day",
  "description": "Spend a day at the beach with picnic",
  "status": "active"
}
```

### 4.3 Plan Date from Wishlist

**Flow:**
1. User clicks "Plan Date" on wishlist item
2. Open modal with date/location/note fields
3. Pre-fill wishlist_item_id
4. Send to `/api/plans/planned-dates/`

**Modal:**
```
Plan: Beach Day

Date: [2026-03-15________] [Time: 19:00]
Location: [Santa Monica Beach___________]
Notes: [Bring sunscreen and picnic basket...]
Scope: [Personal ▼] or [Couple ▼]

[Cancel] [Save]
```

### 4.4 Planned Dates / "Next Date" Screen

**Layout:**
```
┌─────────────────────────────────────┐
│  Your Next Date                     │
├─────────────────────────────────────┤
│                                     │
│  🗓️ Beach Day                        │
│  📅 March 15, 2026 at 7:00 PM       │
│  📍 Santa Monica Beach              │
│  📝 Bring sunscreen and basket      │
│                                     │
│  Status: Planned ✓                 │
│  [Edit] [Mark Completed] [Cancel]  │
│                                     │
│  ─────────────────────────────────  │
│                                     │
│  Past Dates (History)               │
│  ├─ Movie Night (Completed)         │
│  ├─ Dinner Date (Canceled)          │
│                                     │
│  [+ Plan Another Date]              │
└─────────────────────────────────────┘
```

### 4.5 Current "Next Date" Endpoint

**Get current planned date:**
```
GET /api/plans/planned-dates/current/

Response (200):
{
  "id": 1,
  "status": "planned",
  "wishlist_item": { /* full item */ },
  "scheduled_at": "2026-03-15T19:00:00Z",
  "location": "Santa Monica Beach",
  "note": "Bring sunscreen",
  ...
}

Or (404 if no planned date):
{
  "detail": "No planned date"
}
```

---

## 5. User Workflows

### Workflow 1: Solo User Creates Personal Wishlist

```
1. User navigates to Wishlist screen
2. See "Personal" tab by default
3. Click "+ Add New Item"
4. Fill in: title, description, optional status
5. Submit form:
   POST /api/plans/wishlist/
   {
     "scope": "user",
     "title": "...",
     "description": "...",
     "status": "active"
   }
6. Item appears in list
7. User can: View, Edit, Delete, Plan Date from this item
```

### Workflow 2: Couple Creates Shared Wishlist

```
1. User navigates to Wishlist screen
2. User has active couple (status='active')
3. Toggle to "Couple" tab (shows ❤️ Couple tab)
4. Click "+ Add New Item"
5. Scope automatically set to "couple"
6. Fill in: title, description, optional status
7. Submit form:
   POST /api/plans/wishlist/
   {
     "scope": "couple",
     "couple": 1,
     "title": "...",
     "description": "...",
     "status": "active"
   }
8. Item appears in couple's shared wishlist
9. BOTH partners can see, edit, delete this item
10. When couple unlinks: Item is deleted (CASCADE)
```

### Workflow 3: Create Planned Date from Wishlist

```
1. User in Personal or Couple Wishlist
2. Find item they want to plan
3. Click "Plan Date" button
4. Modal opens with fields:
   - scheduled_at (date + time)
   - location
   - note
   - scope (auto-filled based on wishlist item)
5. Submit:
   POST /api/plans/planned-dates/
   {
     "scope": "user",
     "user": 1,
     "wishlist_item_id": 1,
     "scheduled_at": "2026-03-15T19:00:00Z",
     "location": "...",
     "note": "...",
     "status": "planned"
   }
6. Creates planned date
7. Can only have ONE active planned date per user/couple
   - If already has one, show error or offer to replace
```

### Workflow 4: Update Planned Date Status

```
User marks date as completed:

PUT /api/plans/planned-dates/1/
{
  "status": "completed"
}

Or canceled:

PUT /api/plans/planned-dates/1/
{
  "status": "canceled"
}

This allows user to create a NEW planned date
(since only one "planned" status allowed per user/couple)
```

---

## 6. Error Handling

| Scenario | API Response | Frontend Action |
|----------|---|---|
| Couple scope but user provides user_id | 400 | "User scope must have user_id set" |
| User scope but no user_id | 400 | "Couple scope must have couple_id set" |
| No active couple but trying couple scope | 404 | "You must be in a couple to create shared items" |
| Delete item you don't own | 403 | "You cannot delete this item" |
| Try to create 2nd planned date while 1st is active | Unique constraint error | "You already have an active planned date. Complete or cancel it first." |
| Unauthorized | 401 | Redirect to login |

---

## 7. State Management (Recommended)

```javascript
{
  wishlist: {
    personal: {
      items: [],
      loading: false,
      error: null
    },
    couple: {
      items: [],
      loading: false,
      error: null,
      hasCouple: false  // check if user has active couple
    }
  },
  plannedDates: {
    personal: {
      current: null,  // active "Next Date"
      history: [],
      loading: false,
      error: null
    },
    couple: {
      current: null,
      history: [],
      loading: false,
      error: null,
      hasCouple: false
    }
  }
}
```

---

## 8. Key Implementation Steps

1. **After User Login:**
   - Fetch `/api/plans/wishlist/personal/` → populate personal wishlist
   - Fetch `/api/couples/me/` to check if has active couple
   - If couple active, fetch `/api/plans/wishlist/couple/` → populate couple wishlist
   - Fetch `/api/plans/planned-dates/current/` → show "Next Date"

2. **Wishlist Screen:**
   - Display personal items by default
   - If has active couple, show couple tab
   - CRUD operations for both

3. **Planned Dates Screen:**
   - Show current "Next Date" prominently
   - Allow user to create/edit/complete/cancel
   - Show history of past dates

4. **Real-time Updates (Optional):**
   - Poll `/api/couples/me/` every 30 seconds to detect couple status change
   - If couple status changes, reload wishlist/planned dates
   - Auto-hide couple items when couple dissolves

---

## 9. API Request Examples

### Get Personal Wishlist
```bash
GET /api/plans/wishlist/personal/
Authorization: Bearer <token>

Response (200):
{
  "count": 3,
  "results": [
    { /* wishlist item 1 */ },
    { /* wishlist item 2 */ },
    { /* wishlist item 3 */ }
  ]
}
```

### Get Couple Wishlist
```bash
GET /api/plans/wishlist/couple/
Authorization: Bearer <token>

Response (200) if has couple:
{ "count": 2, "results": [...] }

Response (404) if no active couple:
{ "detail": "No active couple" }
```

### Create Planned Date with Invalid Scope
```bash
POST /api/plans/planned-dates/
{
  "scope": "couple",
  "couple": null,
  "scheduled_at": "2026-03-15T19:00:00Z"
}

Response (400):
{
  "non_field_errors": [
    "Couple scope must have couple_id set and user_id null"
  ]
}
```

---

## 10. Edge Cases to Handle

1. **User deletes couple:**
   - Couple items deleted automatically
   - Personal items remain
   - UI should hide couple tab

2. **User creates 2nd planned date:**
   - Only one "planned" status allowed per user/couple
   - Show error: "You already have an active planned date"
   - Offer to: complete, cancel, or replace existing one

3. **Wishlist item deleted while in planned date:**
   - Planned date's `wishlist_item_id` becomes null
   - Planned date still exists but shows "No item linked"

4. **User tries to access couple wishlist when not in couple:**
   - GET `/api/plans/wishlist/couple/` returns 404
   - Hide couple tab from UI

5. **Couple unlinks while user viewing couple wishlist:**
   - Items disappear from couple list (auto-reload)
   - Show notification: "Your couple has been dissolved"

---

## 11. UI Checklist

- [ ] Personal wishlist screen
- [ ] Couple wishlist screen (with tab/toggle)
- [ ] Create wishlist item modal
- [ ] Edit wishlist item modal
- [ ] Delete wishlist item (with confirmation)
- [ ] "Plan Date" flow from wishlist item
- [ ] Planned dates screen
- [ ] Current "Next Date" display
- [ ] Create planned date modal
- [ ] Edit planned date modal
- [ ] Mark as completed/canceled
- [ ] Delete planned date (with confirmation)
- [ ] Error messages & edge cases
- [ ] Loading states
- [ ] Empty states (no items, no planned date)
- [ ] Responsive design
- [ ] Auto-hide couple items when couple dissolves

---

## 12. Important Notes

- **Scope enforcement:** Exactly one of `user` or `couple` must be set based on scope
- **Unique planned date constraint:** Only ONE `status='planned'` per user/couple
- **Cascade delete:** When couple is deleted, all couple wishlist items and planned dates are deleted
- **Ownership:** Users can only edit/delete items they own (based on scope & ownership)
- **No verification:** Items can be created without checking if wishlist_item_id actually exists (it just links to null if invalid)

---

Generated: March 4, 2026
Last Updated: For Frontend Integration
