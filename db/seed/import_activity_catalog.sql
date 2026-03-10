DROP TABLE IF EXISTS activity_catalog_seed_staging;

CREATE TABLE activity_catalog_seed_staging (
  seed_id INT,
  title TEXT,
  slug TEXT,
  city TEXT,
  area TEXT,
  category TEXT,
  activity_type TEXT,
  description_short TEXT,
  indoor_outdoor TEXT,
  time_of_day TEXT,
  budget_level TEXT,
  booking_needed TEXT,
  duration_bucket TEXT,
  distance_bucket TEXT,
  romance_level TEXT,
  energy_level TEXT,
  tags TEXT,
  source_type TEXT,
  is_active TEXT
);

-- Run this manually in psql or pgAdmin after adjusting the file path if needed
-- Example:
-- \copy activity_catalog_seed_staging FROM 'db/seed/lisbon_activity_seed_200.csv' CSV HEADER;

INSERT INTO activity_categories (code, name, sort_order)
SELECT
  lower(regexp_replace(category, '[^a-zA-Z0-9]+', '_', 'g')) AS code,
  category AS name,
  ROW_NUMBER() OVER (ORDER BY category) AS sort_order
FROM (
  SELECT DISTINCT category
  FROM activity_catalog_seed_staging
) s
ON CONFLICT (name) DO NOTHING;

INSERT INTO activity_types (category_id, code, name)
SELECT
  c.id,
  lower(regexp_replace(s.activity_type, '[^a-zA-Z0-9]+', '_', 'g')) AS code,
  s.activity_type
FROM (
  SELECT DISTINCT category, activity_type
  FROM activity_catalog_seed_staging
) s
JOIN activity_categories c
  ON c.name = s.category
ON CONFLICT (code) DO NOTHING;

WITH raw_tags AS (
  SELECT DISTINCT trim(unnest(string_to_array(tags, ','))) AS tag_name
  FROM activity_catalog_seed_staging
)
INSERT INTO activity_tags (code, name)
SELECT
  lower(regexp_replace(tag_name, '[^a-zA-Z0-9]+', '_', 'g')) AS code,
  tag_name
FROM raw_tags
WHERE tag_name <> ''
ON CONFLICT (name) DO NOTHING;

INSERT INTO activity_catalog (
  seed_id,
  slug,
  title,
  city,
  area,
  category_id,
  activity_type_id,
  description_short,
  indoor_outdoor,
  time_of_day,
  budget_level,
  booking_needed,
  duration_bucket,
  distance_bucket,
  romance_level,
  energy_level,
  source_type,
  is_active
)
SELECT
  s.seed_id,
  s.slug,
  s.title,
  s.city,
  s.area,
  c.id,
  t.id,
  s.description_short,
  s.indoor_outdoor,
  s.time_of_day,
  s.budget_level,
  (lower(s.booking_needed) = 'true') AS booking_needed,
  s.duration_bucket,
  s.distance_bucket,
  s.romance_level,
  s.energy_level,
  s.source_type,
  (lower(s.is_active) = 'true') AS is_active
FROM activity_catalog_seed_staging s
JOIN activity_categories c
  ON c.name = s.category
JOIN activity_types t
  ON t.name = s.activity_type
 AND t.category_id = c.id
ON CONFLICT (seed_id) DO NOTHING;

WITH expanded_tags AS (
  SELECT
    s.seed_id,
    trim(unnest(string_to_array(s.tags, ','))) AS tag_name
  FROM activity_catalog_seed_staging s
)
INSERT INTO activity_catalog_tags (activity_id, tag_id)
SELECT
  a.id,
  t.id
FROM expanded_tags et
JOIN activity_catalog a
  ON a.seed_id = et.seed_id
JOIN activity_tags t
  ON t.name = et.tag_name
ON CONFLICT DO NOTHING;
