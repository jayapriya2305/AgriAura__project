-- =============================================================================
-- AgriAura DEF-006: PROPOSED Missing Crops Review File (DO NOT AUTO-EXECUTE)
-- =============================================================================
-- Existing agriaura_db.crops contains 14 records:
--   Tomato, Chili, Brinjal, Ladies Finger, Onion, Cucumber, Carrot, Beans,
--   Spinach, Coriander, Mint, Tulsi, Rose, Sunflower
--
-- Android RecommendedCropsScreen.kt shows 14 cards, of which 5 EXIST in DB:
--   Tomato, Carrot, Spinach, Onion, Brinjal
--
-- The following 9 cards DO NOT EXIST in agriaura_db.crops:
--   1. Paddy      (drawable: crop_paddy)
--   2. Potato     (drawable: crop_potato)
--   3. Wheat      (drawable: crop_wheat)
--   4. Cabbage    (drawable: crop_cabbage)
--   5. Banana     (drawable: crop_banana)
--   6. Garlic     (drawable: crop_garlic)
--   7. Turmeric   (drawable: crop_turmeric)
--   8. Raddish    (drawable: crop_raddish)  -- Note: plantList uses spelling 'Radish'
--   9. Sugarcane  (drawable: crop_sugarcane)
--
-- No existing verified agronomic rows for these 9 crops were found in the project.
-- Per project rules, NO invented records have been inserted into MySQL.
-- Fill in verified agronomic details below and obtain owner approval before running.
-- =============================================================================

/*
INSERT INTO crops (crop_name, soil_type, season, water_sunlight, fertilizer, image_name, ph_min, ph_max) VALUES
('Paddy',     '<VERIFIED_SOIL_TYPE>', '<VERIFIED_SEASON>', '<VERIFIED_WATER_SUNLIGHT>', '<VERIFIED_FERTILIZER>', 'crop_paddy',     NULL, NULL),
('Potato',    '<VERIFIED_SOIL_TYPE>', '<VERIFIED_SEASON>', '<VERIFIED_WATER_SUNLIGHT>', '<VERIFIED_FERTILIZER>', 'crop_potato',    NULL, NULL),
('Wheat',     '<VERIFIED_SOIL_TYPE>', '<VERIFIED_SEASON>', '<VERIFIED_WATER_SUNLIGHT>', '<VERIFIED_FERTILIZER>', 'crop_wheat',     NULL, NULL),
('Cabbage',   '<VERIFIED_SOIL_TYPE>', '<VERIFIED_SEASON>', '<VERIFIED_WATER_SUNLIGHT>', '<VERIFIED_FERTILIZER>', 'crop_cabbage',   NULL, NULL),
('Banana',    '<VERIFIED_SOIL_TYPE>', '<VERIFIED_SEASON>', '<VERIFIED_WATER_SUNLIGHT>', '<VERIFIED_FERTILIZER>', 'crop_banana',    NULL, NULL),
('Garlic',    '<VERIFIED_SOIL_TYPE>', '<VERIFIED_SEASON>', '<VERIFIED_WATER_SUNLIGHT>', '<VERIFIED_FERTILIZER>', 'crop_garlic',    NULL, NULL),
('Turmeric',  '<VERIFIED_SOIL_TYPE>', '<VERIFIED_SEASON>', '<VERIFIED_WATER_SUNLIGHT>', '<VERIFIED_FERTILIZER>', 'crop_turmeric',  NULL, NULL),
('Raddish',   '<VERIFIED_SOIL_TYPE>', '<VERIFIED_SEASON>', '<VERIFIED_WATER_SUNLIGHT>', '<VERIFIED_FERTILIZER>', 'crop_raddish',   NULL, NULL),
('Sugarcane', '<VERIFIED_SOIL_TYPE>', '<VERIFIED_SEASON>', '<VERIFIED_WATER_SUNLIGHT>', '<VERIFIED_FERTILIZER>', 'crop_sugarcane', NULL, NULL);
*/
