# Product Requirements Document (PRD)  
**Product:** Couples Date Planner  
**Version:** MVP v1  

---

## 1. Purpose

Build a simple app that helps users save date ideas and plan their next date — individually or with a partner.

MVP focus:
- Personal wishlist  
- Shared wishlist (when partnered)  
- Plan next date  
- Basic partner invite flow  

---

## 2. Scope

### ✅ In Scope (MVP)

- User authentication (name, email, phone)  
- Invite partner via link  
- Solo usage (no relationship required)  
- Personal wishlist  
- Shared wishlist (if partnered)  
- Discover predefined date ideas  
- Plan one active “Next Date”  
- View next planned date  

### ❌ Out of Scope

- User verification  
- Chat  
- Notifications  
- AI suggestions  
- Voting system  
- Calendar sync  
- Location-based ideas  
- Budget tracking  

---

## 3. User Flow

### Step 1 – Login / Sign Up

User provides:
- Name  
- Email  
- Phone  

System creates user account.

If no relationship exists → user operates in solo mode by default.

---

### Step 2 – Relationship Setup

User chooses:

1. Invite a Partner  
2. Continue Solo  

---

### Scenario A – Invite Partner

1. User enters partner email or phone.  
2. System creates a relationship record with status = `pending`.  
3. Invite link is sent.  

4. Invited user opens the link and sees:
   - Accept Invitation  
   - Continue Solo  

5. If **Accept Invitation**:
   - User signs up or logs in.
   - Relationship status becomes `active`.

6. If **Continue Solo**:
   - User proceeds independently.
   - Invitation remains pending (or expires after defined time).

When relationship status becomes `active`:
- Shared wishlist becomes available.
- Planned dates become shared.

---

### Scenario B – Solo Mode

User skips invitation or no relationship exists.

- Only Personal Wishlist is available.
- Planned dates are personal.
- User can fully use the app without a partner.

---

## 4. Core Features

### 4.1 Wishlist

Each user always has a **Personal Wishlist**.

If relationship status = `active`, a **Shared Wishlist** is also available.

#### Personal Wishlist
- Private to the user  
- Available in both solo and partnered mode  
- User can:
  - Add ideas  
  - Remove ideas  
  - Move idea to Shared Wishlist (if partnered)

#### Shared Wishlist (Partnered Only)
- Visible to both partners  
- Both users can:
  - Add ideas  
  - Remove ideas  
- Each item displays who added it  

If relationship is deleted:
- Shared wishlist becomes inaccessible  
- Personal wishlists remain unchanged  

---

### 4.2 Home Screen

The Home Screen contains:

#### A. Next Date Card

If date exists:
- Title  
- Optional scheduled date  
- View details  

If no date:
- Empty state with “Plan a Date” CTA  

---

#### B. Wishlist Overview

If solo:
- Shows Personal Wishlist count  

If partnered:
- Shows:
  - Personal Wishlist count  
  - Shared Wishlist count  

---

#### C. Discover Ideas

Predefined static categories:
- Outdoor  
- Cozy  
- Food & Drink  
- Creative  

Selecting a category opens a list of predefined date ideas.

Users can:
- View idea details  
- Save to Personal Wishlist  
- Save to Shared Wishlist (if partnered)  

---

### 4.3 Plan Date

User can plan a date from:
- Personal Wishlist  
- Shared Wishlist (if partnered)

Rules:
- Only one active “Next Date” allowed at a time  
  - Per user (solo)  
  - Per relationship (partnered)  
- If solo → date is user-specific  
- If partnered → date is shared  

---

## 5. Data Logic (Product Level)

### Relationship Model

- A relationship record is created only when a user sends an invitation.
- Relationship statuses:
  - `pending`
  - `active`
- If no relationship record exists for a user → user is considered solo.
- “Solo” is not a relationship state and does not require a database record.

Behavior by state:

- No relationship record → personal features only.  
- `pending` → users operate independently until invitation is accepted.  
- `active` → shared features enabled.  

---

### Wishlist Logic

- Personal Wishlist is tied directly to the user.
- Shared Wishlist is tied to the relationship (not to individual users).
- Shared Wishlist exists only when relationship status = `active`.
- Shared items are visible and editable by both partners.
- If relationship is deleted:
  - Shared Wishlist becomes inaccessible.
  - Personal Wishlists remain unchanged.

---

### Planned Date Logic

- If no relationship record exists → Planned Date is tied to the user.
- If relationship status = `active` → Planned Date is tied to the relationship.
- Only one active Planned Date allowed:
  - Per user (solo)
  - Per relationship (partnered)
- Shared data updates must sync for both partners in real time.

---

## 6. Edge Cases

- Invite expired → show error and allow resend.
- User already in an active relationship → prevent double pairing.
- If relationship is deleted:
  - Users revert to solo mode.
  - Shared Wishlist and shared Planned Dates become inaccessible.
  - Personal data remains intact.
- If one partner deletes account:
  - Relationship is dissolved.
  - Remaining user switches to solo mode.

---

## 7. Success Metrics

- % users who invite a partner  
- Average wishlist saves per user  
- Planned dates per active relationship  
- 7-day retention  

---

## 8. Release Criteria

MVP is ready when users can:

- Sign up  
- Invite partner  
- Save ideas to personal or shared wishlist  
- Plan a date  
- See correct data visibility (personal vs shared)  

Shared data must sync correctly with no critical inconsistencies.
