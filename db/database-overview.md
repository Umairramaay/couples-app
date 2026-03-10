## Shared Database Schema
[Database Schema Link](https://www.drawdb.app/editor?shareId=2718aa5c835183b971ef9f75e3c631f9)

<img src="./database-diagram.png" alt="Database ERD" width="1100">

# Database Overview

## Purpose

This document provides a high-level overview of the Couples App database structure for MVP.

The database is designed to support:
- user accounts
- couple creation and membership
- private and shared planning data
- a browsable activity catalog for Lisbon and nearby areas
- linking catalog activities to wishlist items and planned dates

The application uses a single PostgreSQL database.

---

## Database domains

The database is organized into two main domains:

1. **Core couples and planning domain**
2. **Activity catalog domain**

---

## 1. Core couples and planning domain

This domain supports authentication-related user records, couple formation, private/shared wishlist data, and planned dates.

### Main tables

#### `users`
Stores individual user accounts.

Main purpose:
- represent each app user
- support solo mode and couple mode

Typical fields:
- `id`
- `email`
- `name`
- `phone`
- `created_at`

---

#### `couples`
Represents a couple entity shared by exactly two users.

Main purpose:
- act as the shared owner for couple-level data
- store couple lifecycle status

Typical fields:
- `id`
- `status`
- `created_at`

---

#### `couple_members`
Join table between users and couples.

Main purpose:
- connect users to a couple
- enforce that a user can belong to at most one couple

Typical fields:
- `couple_id`
- `user_id`
- `joined_at`

Key rules:
- one user can belong to only one couple
- one couple can contain up to two users

---

#### `couple_invites`
Stores invite flow before a couple is created.

Main purpose:
- support invite / accept / decline flow
- prevent direct creation of arbitrary pairings without invite handling

Typical fields:
- `id`
- `inviter_id`
- `invitee_id`
- `status`
- `created_at`
- `responded_at`

---

#### `wishlist_items`
Stores date ideas saved by users or by couples.

Main purpose:
- support both private and shared wishlist items
- allow users to save catalog activities into planning flow

Ownership model:
- item can belong either to a single user
- or to a couple

Typical fields:
- `id`
- `scope`
- `user_id`
- `couple_id`
- `title`
- `description`
- `status`
- `created_by`
- `activity_catalog_id` (optional link to catalog)
- `created_at`
- `updated_at`

Key rule:
- exactly one owner must exist depending on scope

---

#### `planned_dates`
Stores the “next date” concept for either a user or a couple.

Main purpose:
- support one active planned date per owner
- optionally connect a planned date to an activity from the catalog

Ownership model:
- record can belong either to a single user
- or to a couple

Typical fields:
- `id`
- `scope`
- `user_id`
- `couple_id`
- `scheduled_at`
- `location`
- `note`
- `status`
- `wishlist_item_id`
- `activity_catalog_id` (optional link to catalog)
- `created_by`
- `created_at`
- `updated_at`

Key rule:
- only one active `planned` date should exist per owner

---

## 2. Activity catalog domain

This domain stores curated date discovery content for Lisbon and nearby areas.

The goal is to support:
- browsing date ideas
- filtering by category and attributes
- later linking catalog activities into wishlist and date planning

This is part of the same PostgreSQL database, not a separate database.

### Main tables

#### `activity_categories`
Stores top-level user-facing categories.

Examples:
- Food & Drinks
- Arts & Culture
- Music & Nightlife
- Games & Fun
- Sports & Active
- Outdoors & Nature
- Classes & Hobbies
- Tours & Sightseeing
- Day Trips
- Romantic & Special

Main purpose:
- support broad browsing and filtering

Typical fields:
- `id`
- `code`
- `name`
- `sort_order`
- `is_active`

---

#### `activity_types`
Stores more specific activity subtypes inside a category.

Examples:
- restaurant
- museum
- rooftop bar
- pottery workshop
- sunset cruise

Main purpose:
- provide more precise classification than category

Typical fields:
- `id`
- `category_id`
- `code`
- `name`
- `is_active`

---

#### `activity_tags`
Stores reusable descriptive tags.

Examples:
- romantic
- scenic
- foodie
- guided
- cozy
- adventurous

Main purpose:
- support softer filtering and search behavior

Typical fields:
- `id`
- `code`
- `name`
- `is_active`

---

#### `activity_catalog`
Stores the actual activity records shown in the app.

Main purpose:
- hold curated discovery content
- support filtering on activity attributes
- optionally support future provider enrichment

Typical fields:
- `id`
- `seed_id`
- `slug`
- `title`
- `city`
- `area`
- `category_id`
- `activity_type_id`
- `description_short`
- `indoor_outdoor`
- `time_of_day`
- `budget_level`
- `booking_needed`
- `duration_bucket`
- `distance_bucket`
- `romance_level`
- `energy_level`
- `source_type`
- `is_active`
- `provider_name`
- `provider_external_id`
- `provider_url`
- `maps_url`
- `last_synced_at`
- `created_at`
- `updated_at`

---

#### `activity_catalog_tags`
Join table between activity records and tags.

Main purpose:
- support many-to-many tagging

Typical fields:
- `activity_id`
- `tag_id`

---

## Ownership model

The database supports both **private** and **shared** records.

### Private records
Owned by a single user.

Examples:
- a personal wishlist item
- a solo planned date draft

### Shared records
Owned by a couple.

Examples:
- a couple wishlist item
- a couple planned date

This ownership model is implemented using:
- `scope`
- `user_id`
- `couple_id`

The system must ensure that a record belongs to exactly one owner depending on its scope.

---

## Relationship summary

### Core relationship flow
- one `user` can belong to at most one `couple`
- one `couple` can contain up to two `users`
- `couple_members` is the bridge between `users` and `couples`

### Invite flow
- `couple_invites.inviter_id` references `users.id`
- `couple_invites.invitee_id` references `users.id`

### Planning data ownership
- `wishlist_items` can reference either `users` or `couples`
- `planned_dates` can reference either `users` or `couples`

### Activity catalog classification
- `activity_catalog.category_id` references `activity_categories.id`
- `activity_catalog.activity_type_id` references `activity_types.id`
- `activity_catalog_tags` links `activity_catalog` and `activity_tags`

### Optional catalog integration into planning
- `wishlist_items.activity_catalog_id` can reference `activity_catalog.id`
- `planned_dates.activity_catalog_id` can reference `activity_catalog.id`

This allows catalog activities to be saved into user planning flows.

---

## Seeded activity catalog content

The MVP activity catalog is initialized from a flat seed CSV and imported into normalized database tables.

Files:
- `db/seed/lisbon_activity_seed_200.csv`
- `db/seed/import_activity_catalog.sql`

### Seed file purpose
The CSV acts as the human-readable source dataset for initial Lisbon content.

### Import script purpose
The SQL import script:
- loads the flat CSV into a staging table
- extracts categories
- extracts activity types
- extracts tags
- inserts activity catalog records
- inserts activity-tag bridge rows

This import logic is seed-loading logic, not runtime application logic.

---

## Current launch geography

Initial geography for MVP:
- Lisbon
- nearby surrounding areas
- selected day-trip locations

The activity catalog is currently scoped to this geography only.

---

## Notes for development

The database should be understood in two layers:

### Structure layer
Defined by schema files such as:
- `001_core_couples.sql`
- `002_activity_catalog.sql`
- `003_activity_catalog_links.sql`

This layer defines tables, keys, relationships, and constraints.

### Content initialization layer
Defined by:
- seed CSV files
- import scripts

This layer defines how initial content gets loaded into the database.

---

## Future extensions

Potential future additions may include:
- live external provider sync
- multi-city activity catalogs
- admin tools for catalog management
- voting
- recommendations
- notifications
- AI-generated suggestions

These are not part of the current MVP database scope.
