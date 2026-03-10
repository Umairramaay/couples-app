ALTER TABLE wishlist_items
ADD COLUMN activity_catalog_id UUID REFERENCES activity_catalog(id) ON DELETE SET NULL;

ALTER TABLE planned_dates
ADD COLUMN activity_catalog_id UUID REFERENCES activity_catalog(id) ON DELETE SET NULL;
