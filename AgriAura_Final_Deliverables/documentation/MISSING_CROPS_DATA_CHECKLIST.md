# AgriAura — Database & Missing Crops Verification Checklist

**Database:** `agriaura_db` (preserved untouched — NO SQL executed without owner approval)  
**Proposal SQL:** `documentation/proposed_missing_crops.sql` (commented review template)

## 1. Existing 14 Rows in `agriaura_db.crops`
| ID | Crop Name | `image_name` | Matches Android Card? | Notes |
| ---: | --- | --- | --- | --- |
| 1 | Tomato | `crop_tomato` | Yes | Minor encoding artifact in `soil_type`: `Loamy soil pH 6.0?7.5` (en-dash `?`) |
| 2 | Chili | `crop_chili` | Web asset `chili.png` | Non-null pH (`5.5`–`7.5`) |
| 3 | Brinjal | `crop_brinjal` | Yes | Non-null pH (`5.5`–`7.2`) |
| 4 | Ladies Finger | `crop_ladiesfinger` | Web asset `ladies_finger.png` | Non-null pH (`6.0`–`6.8`) |
| 5 | Onion | `crop_onion` | Yes | Non-null pH (`6.0`–`8.4`) |
| 6 | Cucumber | `crop_cucumber` | Web asset `cucumber.png` | Non-null pH (`6.3`–`7.5`) |
| 7 | Carrot | `crop_carrot` | Yes | Non-null pH (`5.5`–`7.8`) |
| 8 | Beans | `crop_beans` | Web asset `beans.png` | Non-null pH (`5.5`–`6.8`) |
| 9 | Spinach | `crop_spinach` | Yes | Non-null pH (`6.5`–`8.0`) |
| 10 | Coriander | `crop_coriander` | Web asset `coriander.png` | `ph_min=NULL`, `ph_max=NULL` (excluded from pH-filtered query) |
| 11 | Mint | `crop_mint` | Web asset `mint.png` | `ph_min=NULL`, `ph_max=NULL` |
| 12 | Tulsi | `crop_tulsi` | Web asset `tulsi.png` | `ph_min=NULL`, `ph_max=NULL` |
| 13 | Rose | `crop_rose` | Web asset `rose.png` | `ph_min=NULL`, `ph_max=NULL` |
| 14 | Sunflower | `crop_sunflower` | Web asset `sunflower.png` | `ph_min=NULL`, `ph_max=NULL` |

## 2. Exact 9 Missing Android Card Crops (Require Verified Agronomic Data)
| # | Android Card | Drawable | Spelling Note | Verified Values Needed |
| ---: | --- | --- | --- | --- |
| 1 | Paddy | `crop_paddy` | OK | `soil_type`, `season`, `water_sunlight`, `fertilizer`, `ph_min`, `ph_max` |
| 2 | Potato | `crop_potato` | OK | `soil_type`, `season`, `water_sunlight`, `fertilizer`, `ph_min`, `ph_max` |
| 3 | Wheat | `crop_wheat` | OK | `soil_type`, `season`, `water_sunlight`, `fertilizer`, `ph_min`, `ph_max` |
| 4 | Cabbage | `crop_cabbage` | OK | `soil_type`, `season`, `water_sunlight`, `fertilizer`, `ph_min`, `ph_max` |
| 5 | Banana | `crop_banana` | OK | `soil_type`, `season`, `water_sunlight`, `fertilizer`, `ph_min`, `ph_max` |
| 6 | Garlic | `crop_garlic` | OK | `soil_type`, `season`, `water_sunlight`, `fertilizer`, `ph_min`, `ph_max` |
| 7 | Turmeric | `crop_turmeric` | OK | `soil_type`, `season`, `water_sunlight`, `fertilizer`, `ph_min`, `ph_max` |
| 8 | Raddish | `crop_raddish` | **Mismatch:** `plantList` uses `Radish` (single `d`) | Confirm preferred canonical spelling before inserting |
| 9 | Sugarcane | `crop_sugarcane` | OK | `soil_type`, `season`, `water_sunlight`, `fertilizer`, `ph_min`, `ph_max` |

**No guessed agricultural values have been inserted.** Take a `mysqldump` backup before running any approved SQL updates.
