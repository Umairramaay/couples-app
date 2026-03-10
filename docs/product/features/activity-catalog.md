# Activity Catalog — MVP

## Purpose

Add a browsable activity catalog to the existing app database to support date discovery for Lisbon and nearby areas.

This catalog will power:
- activity browsing on the website/app
- filtering by category and attributes
- saving activities into wishlist
- optionally using activities as inspiration for planned dates

## Scope

MVP includes:
- normalized activity catalog tables
- 200 seeded Lisbon activity records
- categories, activity types, and tags
- import process from flat CSV into normalized PostgreSQL tables

Out of scope for MVP:
- live provider sync
- daily automatic refresh
- admin UI for catalog editing
- multi-city support

## Data model

New tables:
- activity_categories
- activity_types
- activity_tags
- activity_catalog
- activity_catalog_tags

Optional integration with existing tables:
- wishlist_items.activity_catalog_id
- planned_dates.activity_catalog_id

## Seed data

The initial dataset is stored as a flat CSV:
- db/seed/lisbon_activity_seed_200.csv

The CSV includes:
- title
- category
- activity_type
- tags
- area
- filters
- description
- source_type

A SQL import script will normalize the CSV into the final DB tables.

## Expected product behavior

Frontend:
- show catalog cards
- filter by category and attributes
- show activity detail
- allow saving activity into wishlist

Backend:
- expose activity catalog endpoints
- support filtering
- allow linking catalog activity to wishlist/planned dates

## Implementation notes

The activity catalog uses the same PostgreSQL application database.

Files:
- `db/schema/002_activity_catalog.sql` creates the normalized catalog tables
- `db/schema/003_activity_catalog_links.sql` links catalog activities to wishlist/planned dates
- `db/seed/lisbon_activity_seed_200.csv` contains the initial flat seed dataset
- `db/seed/import_activity_catalog.sql` loads the flat seed dataset into normalized tables

Expected load flow:
1. Run schema SQL files
2. Load the seed CSV into staging
3. Run import script
