import math
from ps1_core import (
    ObjMesh, add_lot_pad, add_windows, add_window_bands,
    add_rooftop_ac, add_rooftop_water_tower, add_wheel, export_batch
)


def build_batch_2(write_files=True):
    models = []

    # 26. Suburban Gable House
    m = ObjMesh("26_house_suburban_gable")
    add_lot_pad(m)
    m.add_box(-2.4, 0.1, -2.0, 2.4, 3.0, 1.6, "stucco_cream")
    m.add_gable_roof(-2.7, -2.3, 2.7, 1.9, 3.0, 4.7, "roof_terracotta", "x")
    m.add_box(1.1, 3.5, -1.2, 1.7, 5.1, -0.6, "brick_red")
    m.add_box(-0.9, 0.1, 1.6, 0.9, 0.35, 2.7, "wood_light")
    m.add_box(-0.4, 0.35, 1.6, 0.4, 2.2, 1.65, "wood_brown")
    add_windows(m, -2.4, -2.0, 2.4, 1.6, 0.2, 1, 2.8)
    models.append(m)

    # 27. Suburban L-Ranch Hip House + Garage
    m = ObjMesh("27_house_suburban_hip")
    add_lot_pad(m)
    m.add_box(-3.2, 0.1, -2.2, 1.2, 2.8, 1.2, "stucco_blue")
    m.add_box(-1.2, 0.1, 0.5, 3.2, 2.8, 2.8, "stucco_blue")
    m.add_hip_roof(-3.4, -2.4, 1.4, 1.4, 2.8, 4.2, "roof_slate")
    m.add_hip_roof(-1.4, 0.3, 3.4, 3.0, 2.8, 4.2, "roof_slate")
    m.add_box(1.4, 0.2, 2.8, 3.0, 2.2, 2.85, "paint_white")  # garage door
    m.add_box(1.2, 0.1, 2.8, 3.2, 0.14, 4.0, "concrete_sidewalk")
    add_windows(m, -3.2, -2.2, 1.2, 1.2, 0.1, 1, 2.7)
    models.append(m)

    # 28. Two-Story Colonial
    m = ObjMesh("28_house_two_story_colonial")
    add_lot_pad(m)
    m.add_box(-2.8, 0.1, -2.0, 2.8, 5.8, 1.8, "brick_red")
    m.add_gable_roof(-3.0, -2.2, 3.0, 2.0, 5.8, 7.6, "roof_slate", "x")
    for cx in (-2.2, 2.2):
        m.add_box(cx - 0.3, 5.8, -0.4, cx + 0.3, 8.1, 0.4, "brick_red")
    m.add_box(-0.7, 0.1, 1.8, 0.7, 2.7, 2.5, "paint_white")
    add_windows(m, -2.8, -2.0, 2.8, 1.8, 0.2, 2, 2.7)
    models.append(m)

    # 29. Modern Flat Cantilever House
    m = ObjMesh("29_house_modern_flat")
    add_lot_pad(m)
    m.add_box(-2.6, 0.1, -2.2, 1.8, 3.0, 1.6, "concrete_light")
    m.add_box(-1.6, 3.0, -1.8, 3.0, 5.9, 2.4, "stucco_cream")
    m.add_box(-1.5, 3.2, 2.4, 2.9, 5.5, 2.48, "glass_bright")
    m.add_box(-2.8, 0.1, 1.6, 2.2, 0.3, 3.2, "wood_light")
    m.add_box(-1.6, 5.9, -1.8, 3.0, 6.2, 2.4, "concrete_dark")
    models.append(m)

    # 30. Victorian House with Turret
    m = ObjMesh("30_house_victorian_turret")
    add_lot_pad(m)
    m.add_box(-2.5, 0.1, -2.0, 2.2, 6.0, 1.8, "stucco_pink")
    m.add_gable_roof(-2.7, -2.2, 2.4, 2.0, 6.0, 8.0, "roof_slate", "z")
    m.add_cylinder(2.2, 1.6, 0.1, 6.5, 1.15, 8, "stucco_cream")
    m.add_cylinder(2.2, 1.6, 6.5, 9.2, 1.35, 8, "roof_slate", r_top=0.0)
    add_windows(m, -2.5, -2.0, 2.2, 1.8, 0.2, 2, 2.8)
    models.append(m)

    # 31. Stone Cottage
    m = ObjMesh("31_house_cottage_stone")
    add_lot_pad(m)
    m.add_box(-2.2, 0.1, -1.6, 2.2, 2.6, 1.6, "concrete_light")
    m.add_gable_roof(-2.5, -1.9, 2.5, 1.9, 2.6, 4.9, "roof_terracotta", "x")
    m.add_box(-0.6, 2.8, 0.6, 0.6, 4.0, 1.7, "concrete_light")
    m.add_box(-3.6, 0.1, 3.3, 3.6, 0.8, 3.8, "foliage_dark")
    add_windows(m, -2.2, -1.6, 2.2, 1.6, 0.1, 1, 2.5)
    models.append(m)

    # 32. Tropical Stilt House
    m = ObjMesh("32_house_tropical_stilt")
    add_lot_pad(m, "dirt_brown")
    for sx in (-2.2, 0.0, 2.2):
        for sz in (-2.0, 0.0, 2.0):
            m.add_box(sx - 0.15, 0.1, sz - 0.15, sx + 0.15, 1.4, sz + 0.15, "wood_brown")
    m.add_box(-2.6, 1.4, -2.4, 2.6, 1.6, 2.4, "wood_light")
    m.add_box(-2.0, 1.6, -1.8, 2.0, 4.1, 1.5, "stucco_cream")
    m.add_hip_roof(-2.9, -2.7, 2.9, 2.7, 4.1, 5.7, "roof_terracotta")
    add_windows(m, -2.0, -1.8, 2.0, 1.5, 1.5, 1, 2.6)
    models.append(m)

    # 33. Mobile Home Trailer
    m = ObjMesh("33_mobile_home_trailer")
    add_lot_pad(m, "dirt_brown")
    m.add_box(-3.3, 0.1, -1.4, 3.3, 0.5, 1.4, "concrete_dark")
    m.add_box(-3.5, 0.5, -1.5, 3.5, 3.1, 1.5, "stucco_cream")
    m.add_box(-3.6, 3.1, -1.6, 3.6, 3.35, 1.6, "steel_gray")
    add_rooftop_ac(m, 1.5, 0.0, 3.35, 0.7)
    add_windows(m, -3.5, -1.5, 3.5, 1.5, 0.5, 1, 2.5)
    models.append(m)

    # 34. Twin Duplex
    m = ObjMesh("34_duplex_twin")
    add_lot_pad(m)
    m.add_box(-3.4, 0.1, -2.0, 3.4, 5.4, 1.8, "stucco_blue")
    m.add_box(-0.08, 0.1, 1.8, 0.08, 5.4, 2.0, "concrete_dark")
    m.add_gable_roof(-3.6, -2.2, 3.6, 2.0, 5.4, 7.1, "roof_slate", "x")
    for dx in (-1.7, 1.7):
        m.add_box(dx - 0.4, 0.1, 1.8, dx + 0.4, 2.3, 1.85, "wood_brown")
    add_windows(m, -3.4, -2.0, 3.4, 1.8, 0.2, 2, 2.5)
    models.append(m)

    # 35. Brick Rowhouse Narrow
    m = ObjMesh("35_rowhouse_brick_narrow")
    add_lot_pad(m, "concrete_sidewalk")
    m.add_box(-2.6, 0.1, -3.2, 2.6, 9.2, 2.6, "brick_red")
    m.add_box(-2.7, 9.2, -3.3, 2.7, 9.7, 2.7, "curb_gray")
    m.add_box(-1.1, 0.1, 2.6, 1.1, 1.1, 3.7, "curb_gray")
    add_windows(m, -2.6, -3.2, 2.6, 2.6, 0.4, 3, 2.8)
    models.append(m)

    # 36. Brownstone Rowhouse
    m = ObjMesh("36_rowhouse_brownstone")
    add_lot_pad(m, "concrete_sidewalk")
    m.add_box(-3.0, 0.1, -3.2, 3.0, 12.0, 2.6, "brick_brown")
    m.add_box(-3.15, 11.7, -3.35, 3.15, 12.4, 2.75, "brick_brown")
    m.add_box(-1.2, 0.1, 2.6, 1.2, 1.6, 3.8, "concrete_dark")
    m.add_box(-0.9, 12.4, -0.8, 0.9, 13.0, 0.8, "glass_bright")
    add_windows(m, -3.0, -3.2, 3.0, 2.6, 0.5, 4, 2.7)
    models.append(m)

    # 37. Pastel Terrace Pair
    m = ObjMesh("37_rowhouse_pastel_terrace")
    add_lot_pad(m, "concrete_sidewalk")
    m.add_box(-3.8, 0.1, -2.8, 0.0, 6.8, 2.6, "stucco_pink")
    m.add_box(0.0, 0.1, -2.8, 3.8, 6.8, 2.6, "stucco_blue")
    m.add_gable_roof(-3.9, -3.0, 3.9, 2.8, 6.8, 8.8, "roof_slate", "x")
    add_windows(m, -3.8, -2.8, 3.8, 2.6, 0.3, 2, 3.0)
    models.append(m)

    # 38. 3-Story Walk-up Apartment
    m = ObjMesh("38_apt_walkup_3story")
    add_lot_pad(m, "concrete_sidewalk")
    m.add_box(-3.5, 0.1, -3.0, 3.5, 9.5, 2.8, "brick_red")
    m.add_box(-3.6, 9.5, -3.1, 3.6, 10.0, 2.9, "roof_tar")
    for fl in (1, 2):
        m.add_box(-1.6, fl * 3.0, 2.8, 1.6, fl * 3.0 + 0.15, 3.6, "steel_gray")
    add_windows(m, -3.5, -3.0, 3.5, 2.8, 0.2, 3, 3.0)
    add_rooftop_ac(m, -1.5, -1.0, 10.0)
    models.append(m)

    # 39. 5-Story Courtyard Apartment
    m = ObjMesh("39_apt_walkup_5story")
    add_lot_pad(m, "concrete_sidewalk")
    m.add_box(-3.6, 0.1, -3.6, 3.6, 15.2, 0.2, "brick_brown")
    m.add_box(-3.6, 0.1, 0.2, -0.4, 15.2, 3.4, "brick_brown")
    m.add_box(-3.7, 15.2, -3.7, 3.7, 15.7, 0.3, "curb_gray")
    add_windows(m, -3.6, -3.6, 3.6, 0.2, 0.2, 5, 2.95)
    add_rooftop_water_tower(m, 1.8, -1.8, 15.7)
    models.append(m)

    # 40. Corner Mixed-Use Apartment (Shop Base)
    m = ObjMesh("40_apt_corner_mixed_use")
    add_lot_pad(m, "concrete_sidewalk")
    m.add_box(-3.6, 0.1, -3.6, 3.6, 3.6, 3.6, "concrete_dark")
    m.add_box(-3.7, 0.4, -3.7, 3.7, 2.8, 3.7, "glass_bright")
    m.add_tapered_box(-3.9, 3.6, 3.9, 4.0, -3.9, 3.6, 3.9, 3.6, 2.9, 3.6, "fire_red")
    m.add_box(-3.5, 3.6, -3.5, 3.5, 12.8, 3.5, "brick_red")
    add_windows(m, -3.5, -3.5, 3.5, 3.5, 3.8, 3, 2.9)
    add_rooftop_ac(m, 0.0, 0.0, 12.8)
    models.append(m)

    # 41. 7-Story Brutalist Slab
    m = ObjMesh("41_apt_brutalist_slab")
    add_lot_pad(m, "concrete_sidewalk")
    m.add_box(-3.6, 0.1, -2.8, 3.6, 21.0, 2.8, "concrete_light")
    for fl in range(1, 7):
        m.add_box(-3.8, fl * 3.0, 2.8, 3.8, fl * 3.0 + 0.85, 3.4, "curb_gray")
    add_window_bands(m, -3.6, -2.8, 3.6, 2.8, 0.1, 7, 3.0)
    m.add_box(-1.5, 21.0, -1.2, 1.5, 23.4, 1.2, "concrete_dark")
    models.append(m)

    # 42. 8-Story Panel Block
    m = ObjMesh("42_apt_commie_panelblock")
    add_lot_pad(m, "grass_green")
    m.add_box(-3.8, 0.1, -2.6, 3.8, 24.0, 2.6, "concrete_sidewalk")
    for fl in range(1, 8):
        for bx in (-2.4, 2.4):
            m.add_box(bx - 0.9, fl * 3.0, 2.6, bx + 0.9, fl * 3.0 + 1.0, 3.2, "stucco_cream")
    add_windows(m, -3.8, -2.6, 3.8, 2.6, 0.1, 8, 2.95)
    m.add_box(-0.1, 24.0, -0.1, 0.1, 27.2, 0.1, "steel_gray")
    models.append(m)

    # 43. 10-Story Modern Condo Tower
    m = ObjMesh("43_apt_modern_condo")
    add_lot_pad(m, "concrete_sidewalk")
    m.add_box(-3.5, 0.1, -3.5, 3.5, 3.5, 3.5, "concrete_dark")
    m.add_box(-3.0, 3.5, -3.0, 3.0, 27.0, 3.0, "stucco_cream")
    for fl in range(1, 9):
        m.add_box(-3.4, fl * 3.0 + 0.5, -3.4, 3.4, fl * 3.0 + 1.2, 3.4, "glass_bright")
    m.add_box(-2.2, 27.0, -2.2, 2.2, 30.0, 2.2, "glass_bright")
    m.add_box(-1.4, 30.0, -1.4, 1.4, 30.2, 1.4, "water_blue")
    models.append(m)

    # 44. Perimeter Courtyard Quad
    m = ObjMesh("44_apt_courtyard_quad")
    add_lot_pad(m, "grass_green")
    m.add_box(-3.8, 0.1, -3.8, 3.8, 10.5, -2.0, "stucco_cream")
    m.add_box(-3.8, 0.1, 2.0, 3.8, 10.5, 3.8, "stucco_cream")
    m.add_box(-3.8, 0.1, -2.0, -2.0, 10.5, 2.0, "stucco_cream")
    m.add_box(2.0, 0.1, -2.0, 3.8, 10.5, 2.0, "stucco_cream")
    add_window_bands(m, -3.8, -3.8, 3.8, 3.8, 0.4, 3, 3.1)
    models.append(m)

    # 45. Student Dormitory Hall
    m = ObjMesh("45_dormitory_hall")
    add_lot_pad(m, "grass_green")
    m.add_box(-3.6, 0.1, -3.4, 3.6, 14.0, -0.4, "brick_red")
    m.add_box(-3.6, 0.1, -0.4, -1.6, 14.0, 3.0, "brick_red")
    m.add_box(1.6, 0.1, -0.4, 3.6, 14.0, 3.0, "brick_red")
    m.add_hip_roof(-3.7, -3.5, 3.7, -0.3, 14.0, 16.0, "roof_slate")
    add_windows(m, -3.6, -3.4, 3.6, -0.4, 0.3, 4, 3.3)
    models.append(m)

    # 46. Two-Car Detached Garage
    m = ObjMesh("46_garage_two_car")
    add_lot_pad(m, "concrete_sidewalk")
    m.add_box(-3.2, 0.1, -2.6, 3.2, 3.0, 2.4, "stucco_cream")
    m.add_gable_roof(-3.4, -2.8, 3.4, 2.6, 3.0, 4.4, "roof_slate", "x")
    for dx in (-1.5, 1.5):
        m.add_box(dx - 1.1, 0.1, 2.4, dx + 1.1, 2.3, 2.45, "paint_white")
    models.append(m)

    # 47. Backyard Shed & Wooden Deck
    m = ObjMesh("47_backyard_shed_deck")
    add_lot_pad(m)
    m.add_box(-3.2, 0.1, -0.5, 3.2, 0.4, 3.2, "wood_light")
    m.add_box(-2.4, 0.1, -3.2, 0.8, 2.4, -0.8, "wood_brown")
    m.add_gable_roof(-2.6, -3.4, 1.0, -0.6, 2.4, 3.4, "roof_slate", "z")
    models.append(m)

    # 48. Residential Greenhouse
    m = ObjMesh("48_greenhouse_residential")
    add_lot_pad(m)
    m.add_box(-2.4, 0.1, -3.0, 2.4, 0.9, 3.0, "brick_red")
    m.add_box(-2.3, 0.9, -2.9, 2.3, 2.6, 2.9, "glass_bright")
    m.add_gable_roof(-2.4, -3.0, 2.4, 3.0, 2.6, 3.8, "glass_bright", "z")
    models.append(m)

    # 49. Grand Estate Mansion
    m = ObjMesh("49_mansion_estate")
    add_lot_pad(m)
    m.add_box(-3.4, 0.1, -3.0, 3.4, 6.8, 1.2, "stucco_cream")
    m.add_hip_roof(-3.6, -3.2, 3.6, 1.4, 6.8, 9.2, "roof_slate")
    m.add_box(-1.4, 0.1, 1.2, 1.4, 5.2, 2.6, "concrete_light")
    for cx in (-1.1, -0.4, 0.4, 1.1):
        m.add_cylinder(cx, 2.4, 0.1, 5.2, 0.16, 6, "paint_white")
    add_windows(m, -3.4, -3.0, 3.4, 1.2, 0.3, 2, 3.0)
    models.append(m)

    # 50. Penthouse Loft Building
    m = ObjMesh("50_penthouse_loft")
    add_lot_pad(m, "concrete_sidewalk")
    m.add_box(-3.5, 0.1, -3.5, 3.5, 11.5, 3.5, "brick_red")
    m.add_box(-3.6, 11.5, -3.6, 3.6, 12.1, 3.6, "metal_dark")
    m.add_box(-2.2, 12.1, -2.2, 2.2, 14.5, 2.2, "glass_bright")
    m.add_box(-2.4, 14.5, -2.4, 2.4, 14.8, 2.4, "wood_light")
    add_windows(m, -3.5, -3.5, 3.5, 3.5, 0.3, 3, 3.5)
    models.append(m)

    return export_batch("batch_02_residential", models, write_files=write_files)


def build_batch_3(write_files=True):
    models = []

    # 51. Corner Bodega
    m = ObjMesh("51_shop_corner_bodega")
    add_lot_pad(m, "concrete_sidewalk")
    m.add_box(-3.5, 0.1, -3.5, 3.5, 4.2, 3.5, "brick_red")
    m.add_box(-3.6, 0.6, 3.5, 3.6, 2.7, 3.55, "glass_bright")
    m.add_tapered_box(-3.7, 3.5, 3.7, 4.0, -3.7, 3.5, 3.7, 3.5, 2.8, 3.5, "hazard_orange")
    m.add_box(2.5, 3.2, 3.5, 3.7, 4.3, 3.9, "neon_cyan")
    add_rooftop_ac(m, -1.2, -1.2, 4.2)
    models.append(m)

    # 52. Retro 50s Diner
    m = ObjMesh("52_diner_retro")
    add_lot_pad(m, "asphalt_light")
    m.add_box(-3.4, 0.1, -2.2, 3.4, 3.4, 2.2, "steel_gray")
    m.add_box(-3.5, 1.2, -2.3, 3.5, 2.6, 2.3, "glass_bright")
    m.add_box(-3.7, 3.4, -2.5, 3.7, 3.9, 2.6, "fire_red")
    m.add_box(-2.0, 3.9, 1.8, 2.0, 5.2, 2.3, "neon_pink")
    models.append(m)

    # 53. Strip Mall Unit
    m = ObjMesh("53_strip_mall_unit")
    add_lot_pad(m, "concrete_sidewalk")
    m.add_box(-3.9, 0.1, -3.2, 3.9, 4.5, 2.4, "stucco_cream")
    m.add_box(-3.9, 4.5, 2.4, 3.9, 5.4, 2.7, "brick_brown")
    m.add_box(-3.9, 2.8, 2.4, 3.9, 3.2, 3.6, "curb_gray")
    m.add_box(-3.6, 0.4, 2.4, 3.6, 2.6, 2.45, "window_glass")
    add_rooftop_ac(m, -2.0, -1.0, 4.5)
    add_rooftop_ac(m, 2.0, -1.0, 4.5)
    models.append(m)

    # 54. Gas Station Canopy + Kiosk
    m = ObjMesh("54_gas_station")
    add_lot_pad(m, "asphalt_light")
    m.add_box(-3.6, 0.1, -3.6, 3.6, 3.2, -1.4, "concrete_light")
    m.add_box(-3.4, 0.5, -1.4, 3.4, 2.4, -1.35, "glass_bright")
    for px in (-2.4, 2.4):
        m.add_box(px - 0.25, 0.1, 0.4, px + 0.25, 4.2, 0.9, "steel_gray")
        m.add_box(px - 0.4, 0.1, 1.5, px + 0.4, 1.6, 2.2, "fire_red")
    m.add_box(-3.6, 4.2, -0.4, 3.6, 4.9, 3.4, "paint_white")
    m.add_box(-3.65, 4.4, -0.45, 3.65, 4.7, 3.45, "hazard_orange")
    models.append(m)

    # 55. Classical Bank
    m = ObjMesh("55_bank_classical")
    add_lot_pad(m, "concrete_sidewalk")
    m.add_box(-3.4, 0.1, -3.2, 3.4, 6.2, 2.2, "concrete_light")
    for cx in (-2.4, -0.8, 0.8, 2.4):
        m.add_cylinder(cx, 2.8, 0.1, 5.5, 0.32, 8, "paint_white")
    m.add_gable_roof(-3.5, 2.2, 3.5, 3.2, 5.5, 7.2, "concrete_light", "z")
    add_windows(m, -3.4, -3.2, 3.4, 2.2, 0.4, 1, 4.0)
    models.append(m)

    # 56. Cinema Marquee
    m = ObjMesh("56_cinema_marquee")
    add_lot_pad(m, "concrete_sidewalk")
    m.add_box(-3.5, 0.1, -3.6, 3.5, 9.5, 2.6, "brick_brown")
    m.add_box(-3.6, 9.5, -3.7, 3.6, 10.3, 2.7, "gold_bronze")
    m.add_box(-2.4, 2.8, 2.6, 2.4, 4.2, 3.9, "neon_amber")
    m.add_box(-0.4, 4.2, 2.6, 0.4, 11.2, 3.5, "neon_pink")
    models.append(m)

    # 57. Shopping Mall Block
    m = ObjMesh("57_shopping_mall_block")
    add_lot_pad(m, "concrete_sidewalk")
    m.add_box(-3.9, 0.1, -3.9, 3.9, 8.2, 3.9, "stucco_cream")
    m.add_gable_roof(-2.5, -2.5, 2.5, 2.5, 8.2, 10.4, "glass_bright", "z")
    m.add_box(-2.0, 0.1, 3.9, 2.0, 4.2, 4.0, "glass_bright")
    add_rooftop_ac(m, -3.0, -3.0, 8.2)
    add_rooftop_ac(m, 3.0, -3.0, 8.2)
    models.append(m)

    # 58. Glass Midrise Office
    m = ObjMesh("58_office_midrise_glass")
    add_lot_pad(m, "concrete_sidewalk")
    m.add_box(-3.4, 0.1, -3.4, 3.4, 22.0, 3.4, "concrete_dark")
    add_window_bands(m, -3.4, -3.4, 3.4, 3.4, 0.3, 7, 3.0, "window_glass")
    add_rooftop_ac(m, -1.5, 0.0, 22.0, 1.3)
    add_rooftop_ac(m, 1.5, 0.0, 22.0, 1.3)
    models.append(m)

    # 59. Historic Brick Office
    m = ObjMesh("59_office_brick_historic")
    add_lot_pad(m, "concrete_sidewalk")
    m.add_box(-3.5, 0.1, -3.5, 3.5, 18.5, 3.5, "brick_red")
    m.add_box(-3.7, 18.5, -3.7, 3.7, 19.3, 3.7, "concrete_light")
    add_windows(m, -3.5, -3.5, 3.5, 3.5, 0.4, 6, 2.95)
    add_rooftop_water_tower(m, -1.6, -1.6, 19.3)
    models.append(m)

    # 60. Art Deco Skyscraper
    m = ObjMesh("60_skyscraper_art_deco")
    add_lot_pad(m, "concrete_sidewalk")
    m.add_box(-3.6, 0.1, -3.6, 3.6, 16.0, 3.6, "stucco_cream")
    m.add_box(-2.8, 16.0, -2.8, 2.8, 32.0, 2.8, "stucco_cream")
    m.add_box(-1.8, 32.0, -1.8, 1.8, 42.0, 1.8, "concrete_light")
    m.add_tapered_box(-1.6, -1.6, 1.6, 1.6, -0.3, -0.3, 0.3, 0.3, 42.0, 48.0, "gold_bronze")
    m.add_box(-0.12, 48.0, -0.12, 0.12, 54.0, 0.12, "steel_gray")
    add_windows(m, -2.8, -2.8, 2.8, 2.8, 16.2, 5, 3.0)
    models.append(m)

    # 61. Modern Glass Skyscraper
    m = ObjMesh("61_skyscraper_modern_glass")
    add_lot_pad(m, "concrete_sidewalk")
    m.add_prism([(-3.5, -2.0), (-2.0, -3.5), (2.0, -3.5), (3.5, -2.0), (3.5, 2.0), (2.0, 3.5), (-2.0, 3.5), (-3.5, 2.0)], 0.1, 44.0, "window_glass")
    m.add_prism([(-2.6, -1.5), (-1.5, -2.6), (1.5, -2.6), (2.6, -1.5), (2.6, 1.5), (1.5, 2.6), (-1.5, 2.6), (-2.6, 1.5)], 44.0, 52.0, "glass_bright")
    m.add_cylinder(0.0, 0.0, 52.0, 60.0, 0.2, 6, "steel_gray", 0.05)
    models.append(m)

    # 62. Twin Towers Complex
    m = ObjMesh("62_skyscraper_twin_towers")
    add_lot_pad(m, "concrete_sidewalk")
    m.add_box(-3.8, 0.1, -3.8, 3.8, 5.0, 3.8, "concrete_dark")
    m.add_box(-3.6, 5.0, -3.2, -0.6, 38.0, 3.2, "steel_gray")
    m.add_box(0.6, 5.0, -3.2, 3.6, 38.0, 3.2, "steel_gray")
    m.add_box(-0.6, 22.0, -1.2, 0.6, 25.0, 1.2, "glass_bright")
    add_window_bands(m, -3.6, -3.2, -0.6, 3.2, 5.2, 10, 3.1)
    add_window_bands(m, 0.6, -3.2, 3.6, 3.2, 5.2, 10, 3.1)
    models.append(m)

    # 63. Hotel with Porte-Cochere
    m = ObjMesh("63_hotel_porte_cochere")
    add_lot_pad(m, "concrete_sidewalk")
    m.add_box(-3.5, 0.1, -3.5, 3.5, 26.0, 1.8, "stucco_cream")
    m.add_box(-2.2, 3.4, 1.8, 2.2, 4.1, 3.8, "brick_red")
    m.add_box(-2.0, 0.1, 3.5, -1.7, 3.4, 3.8, "concrete_light")
    m.add_box(1.7, 0.1, 3.5, 2.0, 3.4, 3.8, "concrete_light")
    m.add_box(-1.8, 26.0, 0.8, 1.8, 27.6, 1.5, "neon_cyan")
    add_windows(m, -3.5, -3.5, 3.5, 1.8, 4.5, 7, 3.0)
    models.append(m)

    # 64. City Hall with Dome
    m = ObjMesh("64_city_hall_dome")
    add_lot_pad(m, "concrete_sidewalk")
    m.add_box(-3.7, 0.1, -3.0, 3.7, 8.5, 2.6, "concrete_light")
    m.add_cylinder(0.0, -0.2, 8.5, 11.2, 1.8, 8, "concrete_light")
    m.add_cylinder(0.0, -0.2, 11.2, 13.8, 1.75, 8, "gold_bronze", r_top=0.35)
    m.add_cylinder(0.0, -0.2, 13.8, 15.5, 0.12, 6, "gold_bronze", r_top=0.0)
    add_windows(m, -3.7, -3.0, 3.7, 2.6, 0.5, 2, 3.6)
    models.append(m)

    # 65. Police Station
    m = ObjMesh("65_police_station")
    add_lot_pad(m, "concrete_sidewalk")
    m.add_box(-3.5, 0.1, -3.2, 3.5, 8.5, 2.6, "concrete_sidewalk")
    m.add_box(-3.55, 3.2, -3.25, 3.55, 4.0, 2.65, "police_blue")
    m.add_box(-1.5, 4.2, 2.6, 1.5, 5.1, 3.0, "police_blue")
    m.add_cylinder(2.0, -1.5, 8.5, 12.0, 0.1, 6, "steel_gray", 0.04)
    add_windows(m, -3.5, -3.2, 3.5, 2.6, 0.4, 2, 3.6)
    models.append(m)

    # 66. Fire Station
    m = ObjMesh("66_fire_station")
    add_lot_pad(m, "concrete_sidewalk")
    m.add_box(-3.6, 0.1, -3.2, 3.6, 6.8, 2.6, "brick_red")
    for gx in (-1.6, 1.6):
        m.add_box(gx - 1.1, 0.1, 2.6, gx + 1.1, 3.5, 2.66, "fire_red")
    m.add_box(-3.6, 6.8, -3.2, -1.8, 12.2, -1.4, "brick_red")  # hose tower
    add_windows(m, -3.6, -3.2, 3.6, 2.6, 3.8, 1, 2.6)
    models.append(m)

    # 67. Hospital + Rooftop Helipad
    m = ObjMesh("67_hospital_helipad")
    add_lot_pad(m, "concrete_sidewalk")
    m.add_box(-3.6, 0.1, -3.6, 3.6, 17.5, 3.2, "ambulance_white")
    m.add_box(-1.6, 0.1, 3.2, 1.6, 3.2, 3.9, "fire_red")
    add_window_bands(m, -3.6, -3.6, 3.6, 3.2, 3.4, 4, 3.3, "window_glass")
    m.add_box(-2.4, 17.5, -2.4, 2.4, 17.7, 2.4, "concrete_dark")
    m.add_box(-0.9, 17.7, -1.1, -0.5, 17.75, 1.1, "paint_white")
    m.add_box(0.5, 17.7, -1.1, 0.9, 17.75, 1.1, "paint_white")
    m.add_box(-0.5, 17.7, -0.2, 0.5, 17.75, 0.2, "paint_white")
    models.append(m)

    # 68. Elementary School
    m = ObjMesh("68_school_elementary")
    add_lot_pad(m, "grass_green")
    m.add_box(-3.8, 0.1, -2.8, 3.8, 6.4, 1.6, "brick_red")
    m.add_gable_roof(-3.9, -3.0, 3.9, 1.8, 6.4, 8.2, "roof_slate", "x")
    m.add_box(-0.8, 7.6, -0.8, 0.8, 10.2, 0.8, "paint_white")
    m.add_cylinder(0.0, 0.0, 10.2, 11.8, 0.9, 6, "roof_slate", 0.0)
    add_windows(m, -3.8, -2.8, 3.8, 1.6, 0.3, 2, 2.8)
    models.append(m)

    # 69. Civic Library
    m = ObjMesh("69_library_civic")
    add_lot_pad(m, "concrete_sidewalk")
    m.add_box(-3.6, 0.1, -3.0, 3.6, 0.9, 3.2, "curb_gray")
    m.add_box(-3.4, 0.9, -2.8, 3.4, 7.4, 2.4, "concrete_light")
    m.add_box(-2.0, 7.4, -1.6, 2.0, 8.6, 1.2, "glass_bright")
    add_windows(m, -3.4, -2.8, 3.4, 2.4, 1.5, 1, 4.5)
    models.append(m)

    # 70. Post Office
    m = ObjMesh("70_post_office")
    add_lot_pad(m, "concrete_sidewalk")
    m.add_box(-3.4, 0.1, -2.8, 3.4, 4.8, 2.6, "brick_brown")
    m.add_box(-3.5, 4.8, -2.9, 3.5, 5.4, 2.7, "police_blue")
    m.add_box(-1.5, 0.1, 2.6, 1.5, 2.8, 2.66, "glass_bright")
    add_rooftop_ac(m, 0.0, 0.0, 5.4)
    models.append(m)

    # 71. Church with Steeple
    m = ObjMesh("71_church_steeple")
    add_lot_pad(m, "grass_green")
    m.add_box(-2.4, 0.1, -3.4, 2.4, 5.8, 1.8, "concrete_light")
    m.add_gable_roof(-2.6, -3.6, 2.6, 2.0, 5.8, 8.6, "roof_slate", "z")
    m.add_box(-1.2, 0.1, 1.4, 1.2, 11.2, 3.6, "concrete_light")
    m.add_tapered_box(-1.2, 1.4, 1.2, 3.6, -0.08, 2.42, 0.08, 2.58, 11.2, 17.5, "roof_slate")
    add_windows(m, -2.4, -3.4, 2.4, 1.8, 0.8, 1, 4.2, "neon_amber")
    models.append(m)

    # 72. Museum Rotunda
    m = ObjMesh("72_museum_rotunda")
    add_lot_pad(m, "concrete_sidewalk")
    m.add_box(-3.8, 0.1, -2.2, 3.8, 6.2, 2.2, "concrete_light")
    m.add_cylinder(0.0, 0.0, 0.1, 8.2, 2.5, 10, "stucco_cream")
    m.add_cylinder(0.0, 0.0, 8.2, 11.2, 2.4, 10, "concrete_dark", 0.3)
    models.append(m)

    # 73. Multi-story Parking Garage
    m = ObjMesh("73_parking_garage_multistory")
    add_lot_pad(m, "asphalt_light")
    for fl in range(4):
        y = 0.1 + fl * 3.0
        m.add_box(-3.6, y, -3.6, 3.6, y + 0.35, 3.6, "concrete_dark")
        m.add_box(-3.6, y + 0.35, -3.6, 3.6, y + 1.25, -3.35, "concrete_sidewalk")
        m.add_box(-3.6, y + 0.35, 3.35, 3.6, y + 1.25, 3.6, "concrete_sidewalk")
    for px in (-3.5, 3.2):
        for pz in (-3.5, 0.0, 3.2):
            m.add_box(px, 0.1, pz, px + 0.3, 12.4, pz + 0.3, "concrete_sidewalk")
    m.add_box(-3.6, 0.1, -3.6, -2.0, 13.5, -2.0, "concrete_dark")  # stair core
    models.append(m)

    # 74. Stadium Bowl Quadrant
    m = ObjMesh("74_stadium_quadrant")
    add_lot_pad(m, "concrete_sidewalk")
    m.add_box(-3.8, 0.1, -3.8, 3.8, 3.5, -1.5, "concrete_dark")
    m.add_box(-3.8, 3.5, -3.8, 3.8, 7.0, -2.3, "concrete_sidewalk")
    m.add_box(-3.8, 7.0, -3.8, 3.8, 10.5, -3.0, "concrete_dark")
    m.add_box(-3.8, 12.2, -3.9, 3.8, 12.8, -0.5, "paint_white")  # canopy
    m.add_box(-0.3, 10.5, -3.7, 0.3, 16.5, -3.2, "steel_gray")
    m.add_box(-1.2, 15.8, -3.4, 1.2, 17.2, -2.9, "neon_amber")
    models.append(m)

    # 75. Train Station Hall
    m = ObjMesh("75_train_station_hall")
    add_lot_pad(m, "concrete_sidewalk")
    m.add_box(-3.8, 0.1, -3.2, 3.8, 7.0, 2.4, "brick_red")
    m.add_gable_roof(-3.9, -3.3, 3.9, 2.5, 7.0, 10.2, "glass_bright", "x")
    m.add_box(-1.0, 0.1, 1.8, 1.0, 15.0, 3.6, "brick_red")
    m.add_box(-0.7, 12.5, 3.6, 0.7, 13.9, 3.7, "paint_white")
    m.add_gable_roof(-1.1, 1.7, 1.1, 3.7, 15.0, 17.5, "roof_slate", "z")
    models.append(m)

    return export_batch("batch_03_commercial_civic", models, write_files=write_files)


def build_batch_4(write_files=True):
    models = []

    # 76. Sawtooth Warehouse
    m = ObjMesh("76_warehouse_sawtooth")
    add_lot_pad(m, "asphalt_light")
    m.add_box(-3.8, 0.1, -3.5, 3.8, 5.0, 3.5, "brick_brown")
    for sz in (-2.3, 0.0, 2.3):
        m.add_gable_roof(-3.8, sz - 1.15, 3.8, sz + 1.15, 5.0, 6.6, "roof_slate", "x")
    models.append(m)

    # 77. Logistics Loading Dock
    m = ObjMesh("77_logistics_loading_dock")
    add_lot_pad(m, "asphalt_dark")
    m.add_box(-3.9, 0.1, -3.8, 3.9, 6.8, 1.8, "steel_gray")
    m.add_box(-3.9, 0.1, 1.8, 3.9, 1.1, 2.6, "concrete_dark")
    for dx in (-2.7, -0.9, 0.9, 2.7):
        m.add_box(dx - 0.65, 1.1, 1.8, dx + 0.65, 3.8, 1.86, "hazard_orange")
    models.append(m)

    # 78. Factory with Smokestacks
    m = ObjMesh("78_factory_smokestacks")
    add_lot_pad(m, "concrete_dark")
    m.add_box(-3.6, 0.1, -3.4, 3.6, 6.5, 2.8, "brick_red")
    m.add_gable_roof(-3.7, -3.5, 3.7, 2.9, 6.5, 8.2, "roof_tar", "x")
    for sx in (-2.0, 2.0):
        m.add_cylinder(sx, -1.8, 6.5, 16.5, 0.75, 8, "brick_brown", 0.42)
    models.append(m)

    # 79. Cylindrical Oil Storage Tank
    m = ObjMesh("79_oil_storage_tank")
    add_lot_pad(m, "dirt_brown")
    # Containment wall
    m.add_box(-3.8, 0.1, -3.8, 3.8, 0.9, -3.5, "concrete_dark")
    m.add_box(-3.8, 0.1, 3.5, 3.8, 0.9, 3.8, "concrete_dark")
    m.add_box(-3.8, 0.1, -3.5, -3.5, 0.9, 3.5, "concrete_dark")
    m.add_box(3.5, 0.1, -3.5, 3.8, 0.9, 3.5, "concrete_dark")
    m.add_cylinder(0.0, 0.0, 0.1, 6.2, 2.8, 12, "paint_white")
    m.add_cylinder(0.0, 0.0, 6.2, 6.8, 2.85, 12, "steel_gray", 0.4)
    models.append(m)

    # 80. Spherical Gas Tank
    m = ObjMesh("80_spherical_gas_tank")
    add_lot_pad(m, "concrete_dark")
    for i in range(6):
        ang = 2 * math.pi * i / 6
        m.add_cylinder(2.2 * math.cos(ang), 2.2 * math.sin(ang), 0.1, 4.2, 0.2, 6, "steel_gray")
    m.add_tapered_box(-2.4, -2.4, 2.4, 2.4, -1.0, -1.0, 1.0, 1.0, 3.8, 6.4, "paint_white")
    m.add_tapered_box(-1.0, -1.0, 1.0, 1.0, -2.4, -2.4, 2.4, 2.4, 1.4, 3.8, "paint_white")
    models.append(m)

    # 81. Refinery Pipe Rack
    m = ObjMesh("81_refinery_pipe_rack")
    add_lot_pad(m, "concrete_dark")
    m.add_cylinder(-2.2, -1.8, 0.1, 13.5, 0.9, 10, "steel_gray")
    m.add_cylinder(1.5, 1.2, 0.1, 8.5, 0.7, 8, "paint_white")
    for px in (-3.6, 0.0, 3.6):
        m.add_box(px - 0.15, 0.1, -2.5, px + 0.15, 4.5, -2.2, "metal_dark")
        m.add_box(px - 0.15, 0.1, 2.2, px + 0.15, 4.5, 2.5, "metal_dark")
    m.add_box(-3.8, 4.2, -0.5, 3.8, 4.7, 0.5, "hazard_orange")
    models.append(m)

    # 82. Power Substation
    m = ObjMesh("82_power_substation")
    add_lot_pad(m, "concrete_sidewalk")
    for tx in (-2.2, 0.0, 2.2):
        m.add_box(tx - 0.7, 0.1, -1.4, tx + 0.7, 2.6, 1.4, "steel_gray")
        m.add_cylinder(tx, 0.0, 2.6, 3.8, 0.16, 6, "concrete_light")
    m.add_box(-3.6, 0.1, -3.4, -3.3, 5.2, -3.1, "metal_dark")
    m.add_box(3.3, 0.1, -3.4, 3.6, 5.2, -3.1, "metal_dark")
    m.add_box(-3.6, 4.9, -3.4, 3.6, 5.2, -3.1, "metal_dark")
    models.append(m)

    # 83. Power Plant Cooling Towers
    m = ObjMesh("83_power_plant_cooling")
    add_lot_pad(m, "concrete_dark")
    m.add_box(-3.6, 0.1, 0.8, 3.6, 5.5, 3.5, "brick_brown")
    for cx in (-2.0, 2.0):
        m.add_cylinder(cx, -1.8, 0.1, 7.0, 1.75, 10, "concrete_light", 1.1)
        m.add_cylinder(cx, -1.8, 7.0, 11.5, 1.1, 10, "concrete_light", 1.45)
    models.append(m)

    # 84. Wind Turbine
    m = ObjMesh("84_wind_turbine")
    add_lot_pad(m, "grass_green")
    m.add_cylinder(0.0, 0.0, 0.1, 15.0, 0.85, 8, "paint_white", 0.4)
    m.add_box(-0.6, 14.8, -1.2, 0.6, 15.9, 1.2, "paint_white")
    # 3 rotor blades
    m.add_box(-0.22, 15.4, 1.2, 0.22, 21.5, 1.4, "ambulance_white")
    m.add_poly([(0.0, 15.4, 1.3), (-5.2, 12.4, 1.3), (-4.9, 12.0, 1.3), (0.3, 15.0, 1.3)], "ambulance_white")
    m.add_poly([(0.0, 15.4, 1.3), (5.2, 12.4, 1.3), (4.9, 12.0, 1.3), (-0.3, 15.0, 1.3)], "ambulance_white")
    models.append(m)

    # 85. Solar Panel Array Tile
    m = ObjMesh("85_solar_array_tile")
    add_lot_pad(m, "dirt_brown")
    for rz in (-2.5, 0.0, 2.5):
        for rx in (-2.2, 2.2):
            m.add_box(rx - 0.15, 0.1, rz - 0.15, rx + 0.15, 1.2, rz + 0.15, "steel_gray")
        m.add_poly([(-3.5, 0.7, rz + 0.8), (3.5, 0.7, rz + 0.8), (3.5, 1.8, rz - 0.7), (-3.5, 1.8, rz - 0.7)], "police_blue")
    models.append(m)

    # 86. Stilt Water Tower
    m = ObjMesh("86_water_tower_stilt")
    add_lot_pad(m, "grass_green")
    for lx in (-1.8, 1.8):
        for lz in (-1.8, 1.8):
            m.add_box(lx - 0.18, 0.1, lz - 0.18, lx + 0.18, 8.5, lz + 0.18, "steel_gray")
    m.add_cylinder(0.0, 0.0, 8.5, 12.5, 2.3, 10, "stucco_blue")
    m.add_cylinder(0.0, 0.0, 12.5, 14.2, 2.4, 10, "stucco_blue", 0.0)
    models.append(m)

    # 87. Water Clarifier Basin
    m = ObjMesh("87_water_clarifier_basin")
    add_lot_pad(m, "concrete_sidewalk")
    m.add_cylinder(0.0, 0.0, 0.1, 1.6, 3.5, 12, "concrete_dark")
    m.add_cylinder(0.0, 0.0, 1.5, 1.75, 3.1, 12, "water_blue")
    m.add_box(-0.35, 1.75, -0.35, 0.35, 2.5, 0.35, "steel_gray")
    m.add_box(-0.25, 2.0, 0.0, 0.25, 2.3, 3.4, "steel_gray")
    models.append(m)

    # 88. Sewage Pump Station
    m = ObjMesh("88_sewage_pump_station")
    add_lot_pad(m, "concrete_dark")
    m.add_box(-3.0, 0.1, -2.8, 2.6, 4.2, 2.6, "concrete_sidewalk")
    m.add_box(2.6, 0.1, -1.2, 3.5, 1.8, 1.2, "hazard_orange")
    m.add_cylinder(-1.8, 2.8, 0.1, 2.8, 0.35, 8, "steel_gray")
    add_rooftop_ac(m, 0.0, 0.0, 4.2)
    models.append(m)

    # 89. Landfill Waste Mound
    m = ObjMesh("89_landfill_waste_mound")
    add_lot_pad(m, "dirt_brown")
    m.add_tapered_box(-3.4, -3.4, 3.4, 3.4, -1.8, -1.8, 1.8, 1.8, 0.1, 2.2, "dirt_brown")
    m.add_box(-2.2, 1.6, -1.4, -0.6, 2.6, 0.4, "brick_brown")
    m.add_box(0.4, 1.8, 0.2, 1.6, 2.7, 1.4, "steel_gray")
    models.append(m)

    # 90. Recycling Center
    m = ObjMesh("90_recycling_center")
    add_lot_pad(m, "concrete_dark")
    m.add_box(-3.6, 0.1, -3.4, 3.6, 4.8, -0.4, "steel_gray")
    m.add_box(-2.8, 0.1, 1.2, -1.2, 1.4, 2.8, "police_blue")
    m.add_box(-0.8, 0.1, 1.2, 0.8, 1.4, 2.8, "foliage_bright")
    m.add_box(1.2, 0.1, 1.2, 2.8, 1.4, 2.8, "paint_yellow")
    models.append(m)

    # 91. Grain Silo Cluster
    m = ObjMesh("91_grain_silo_cluster")
    add_lot_pad(m, "concrete_sidewalk")
    for sx in (-1.5, 1.5):
        for sz in (-1.5, 1.5):
            m.add_cylinder(sx, sz, 0.1, 14.0, 1.35, 10, "concrete_light")
    m.add_box(-1.6, 14.0, -1.6, 1.6, 16.2, 1.6, "steel_gray")
    models.append(m)

    # 92. Tower Construction Crane
    m = ObjMesh("92_construction_crane")
    add_lot_pad(m, "dirt_brown")
    m.add_box(-1.8, 0.1, -1.8, 1.8, 0.8, 1.8, "concrete_dark")
    m.add_box(-0.55, 0.8, -0.55, 0.55, 18.0, 0.55, "paint_yellow")
    m.add_box(-0.65, 18.0, -0.65, 0.65, 19.2, 0.65, "hazard_orange")
    m.add_box(-3.8, 18.3, -0.45, 7.2, 19.0, 0.45, "paint_yellow")
    m.add_box(-3.6, 17.5, -0.5, -2.2, 18.3, 0.5, "concrete_dark")  # counterweight
    m.add_box(5.6, 14.0, -0.05, 5.7, 18.3, 0.05, "metal_dark")
    m.add_box(5.35, 13.6, -0.3, 5.95, 14.0, 0.3, "hazard_orange")
    models.append(m)

    # 93. Building Under Construction
    m = ObjMesh("93_building_under_construction")
    add_lot_pad(m, "dirt_brown")
    for fl in range(4):
        y = 0.1 + fl * 3.0
        m.add_box(-3.2, y, -3.2, 3.2, y + 0.3, 3.2, "concrete_sidewalk")
    for cx in (-3.0, 0.0, 3.0):
        for cz in (-3.0, 0.0, 3.0):
            m.add_box(cx - 0.2, 0.1, cz - 0.2, cx + 0.2, 12.0, cz + 0.2, "steel_gray")
    m.add_box(-3.3, 9.4, 3.1, 3.3, 10.2, 3.3, "hazard_orange")
    models.append(m)

    # 94. Single Shipping Container
    m = ObjMesh("94_shipping_container_single")
    add_lot_pad(m, "asphalt_dark")
    m.add_box(-1.25, 0.1, -3.1, 1.25, 2.7, 3.1, "fire_red")
    m.add_box(-1.28, 0.2, -3.0, 1.28, 2.6, -2.8, "metal_dark")
    m.add_box(-1.28, 0.2, 2.8, 1.28, 2.6, 3.0, "metal_dark")
    models.append(m)

    # 95. Multi-Color Container Stack
    m = ObjMesh("95_shipping_container_stack")
    add_lot_pad(m, "concrete_dark")
    m.add_box(-2.8, 0.1, -3.0, -0.3, 2.7, 3.0, "police_blue")
    m.add_box(0.3, 0.1, -3.0, 2.8, 2.7, 3.0, "hazard_orange")
    m.add_box(-2.8, 2.7, -3.0, -0.3, 5.3, 3.0, "foliage_dark")
    m.add_box(0.3, 2.7, -3.0, 2.8, 5.3, 3.0, "fire_red")
    m.add_box(-2.8, 5.3, -3.0, -0.3, 7.9, 3.0, "paint_yellow")
    models.append(m)

    # 96. Lumber Yard Stack
    m = ObjMesh("96_lumber_yard_stack")
    add_lot_pad(m, "dirt_brown")
    for px in (-2.5, 0.5):
        m.add_box(px, 0.1, -2.6, px + 2.0, 1.6, 2.6, "wood_light")
        m.add_box(px + 0.1, 1.6, -2.2, px + 1.9, 2.8, 2.2, "wood_brown")
    models.append(m)

    # 97. Radio Broadcast Tower
    m = ObjMesh("97_radio_broadcast_tower")
    add_lot_pad(m, "grass_green")
    m.add_box(-1.5, 0.1, -1.5, 1.5, 0.8, 1.5, "concrete_dark")
    for i, (y0, y1, w0, w1, col) in enumerate([
        (0.8, 6.0, 1.3, 0.9, "fire_red"),
        (6.0, 11.5, 0.9, 0.55, "paint_white"),
        (11.5, 17.0, 0.55, 0.25, "fire_red"),
        (17.0, 22.0, 0.25, 0.08, "paint_white"),
    ]):
        m.add_tapered_box(-w0, -w0, w0, w0, -w1, -w1, w1, w1, y0, y1, col)
    m.add_box(-0.15, 22.0, -0.15, 0.15, 22.6, 0.15, "neon_pink")
    models.append(m)

    # 98. Concrete Canal Dam / Sluice
    m = ObjMesh("98_canal_dam_sluice")
    m.add_box(-4.0, -1.8, -4.0, 4.0, -1.2, 4.0, "concrete_dark")
    m.add_box(-2.4, -1.2, -4.0, 2.4, -0.6, 4.0, "water_blue")
    m.add_box(-4.0, -1.2, -4.0, -2.4, 1.6, 4.0, "concrete_sidewalk")
    m.add_box(2.4, -1.2, -4.0, 4.0, 1.6, 4.0, "concrete_sidewalk")
    m.add_box(-2.4, -0.8, -0.6, 2.4, 1.6, 0.6, "concrete_light")
    for gx in (-1.2, 1.2):
        m.add_box(gx - 0.6, -0.6, -0.7, gx + 0.6, 1.1, 0.7, "steel_gray")
    models.append(m)

    # 99. Highway Overhead Sign Gantry
    m = ObjMesh("99_highway_gantry_sign")
    m.add_box(-3.8, 0.0, -0.3, -3.4, 6.2, 0.3, "steel_gray")
    m.add_box(3.4, 0.0, -0.3, 3.8, 6.2, 0.3, "steel_gray")
    m.add_box(-3.8, 5.4, -0.3, 3.8, 6.2, 0.3, "steel_gray")
    m.add_box(-2.9, 4.9, 0.3, -0.2, 6.5, 0.45, "foliage_dark")
    m.add_box(0.2, 4.9, 0.3, 2.9, 6.5, 0.45, "foliage_dark")
    models.append(m)

    # 100. Subway Entrance Kiosk
    m = ObjMesh("100_subway_entrance_kiosk")
    add_lot_pad(m, "concrete_sidewalk")
    m.add_box(-1.5, 0.1, -2.4, 1.5, 1.1, 2.4, "steel_gray")
    m.add_box(-1.1, 0.12, -2.0, 1.1, 1.15, 2.42, "drain_dark")
    m.add_box(-1.6, 2.3, -2.6, 1.6, 2.6, 2.5, "glass_bright")
    for px in (-1.5, 1.35):
        m.add_box(px, 0.1, -2.4, px + 0.15, 2.3, -2.25, "steel_gray")
        m.add_box(px, 0.1, 2.25, px + 0.15, 2.3, 2.4, "steel_gray")
    m.add_box(-0.25, 0.1, 2.6, 0.25, 3.4, 3.0, "police_blue")
    models.append(m)

    return export_batch("batch_04_industrial_infra", models, write_files=write_files)


def build_batch_5(write_files=True):
    models = []

    def add_car_wheels(m, x_off=0.82, z_f=1.25, z_r=-1.25, r=0.32):
        for sx in (-x_off, x_off):
            add_wheel(m, sx, r, z_f, r)
            add_wheel(m, sx, r, z_r, r)

    # 101. Compact Hatchback
    m = ObjMesh("101_car_hatchback")
    m.add_box(-0.85, 0.28, -1.75, 0.85, 0.85, 1.75, "stucco_blue")
    m.add_tapered_box(-0.78, -1.55, 0.78, 0.85, -0.68, -1.15, 0.68, 0.35, 0.85, 1.45, "window_glass")
    m.add_box(-0.68, 1.43, -1.15, 0.68, 1.49, 0.35, "stucco_blue")
    add_car_wheels(m, 0.82, 1.15, -1.15, 0.29)
    models.append(m)

    # 102. Classic 90s Sedan
    m = ObjMesh("102_car_sedan_90s")
    m.add_box(-0.90, 0.28, -2.15, 0.90, 0.88, 2.15, "brick_red")
    m.add_tapered_box(-0.80, -1.35, 0.80, 1.05, -0.70, -0.95, 0.70, 0.55, 0.88, 1.45, "window_glass")
    m.add_box(-0.70, 1.43, -0.95, 0.70, 1.49, 0.55, "brick_red")
    m.add_box(-0.75, 0.55, 2.15, -0.40, 0.75, 2.18, "paint_yellow")
    m.add_box(0.40, 0.55, 2.15, 0.75, 0.75, 2.18, "paint_yellow")
    add_car_wheels(m, 0.85, 1.35, -1.35, 0.31)
    models.append(m)

    # 103. Sports Coupe
    m = ObjMesh("103_car_sports_coupe")
    m.add_box(-0.95, 0.22, -2.1, 0.95, 0.74, 2.1, "fire_red")
    m.add_tapered_box(-0.82, -1.1, 0.82, 0.7, -0.70, -0.8, 0.70, 0.2, 0.74, 1.22, "window_glass")
    m.add_box(-0.85, 0.74, -2.0, 0.85, 0.98, -1.75, "metal_dark")  # spoiler
    add_car_wheels(m, 0.90, 1.35, -1.3, 0.31)
    models.append(m)

    # 104. Station Wagon
    m = ObjMesh("104_car_station_wagon")
    m.add_box(-0.90, 0.28, -2.25, 0.90, 0.90, 2.25, "foliage_dark")
    m.add_tapered_box(-0.82, -2.05, 0.82, 1.0, -0.72, -1.85, 0.72, 0.45, 0.90, 1.50, "window_glass")
    m.add_box(-0.72, 1.48, -1.85, 0.72, 1.55, 0.45, "foliage_dark")
    add_car_wheels(m, 0.86, 1.4, -1.4, 0.32)
    models.append(m)

    # 105. SUV
    m = ObjMesh("105_car_suv")
    m.add_box(-0.98, 0.36, -2.25, 0.98, 1.05, 2.25, "suit_charcoal")
    m.add_tapered_box(-0.90, -2.10, 0.90, 1.15, -0.80, -1.90, 0.80, 0.65, 1.05, 1.78, "window_glass")
    m.add_box(-0.80, 1.75, -1.90, 0.80, 1.83, 0.65, "suit_charcoal")
    m.add_box(-0.35, 0.65, -2.42, 0.35, 1.35, -2.25, "tire_black")  # spare tire
    add_car_wheels(m, 0.94, 1.42, -1.42, 0.38)
    models.append(m)

    # 106. Pickup Truck
    m = ObjMesh("106_truck_pickup")
    m.add_box(-0.98, 0.36, -2.4, 0.98, 1.05, 2.4, "police_blue")
    m.add_tapered_box(-0.90, -0.1, 0.90, 1.2, -0.82, -0.05, 0.82, 0.75, 1.05, 1.75, "window_glass")
    m.add_box(-0.82, 1.73, -0.05, 0.82, 1.80, 0.75, "police_blue")
    m.add_box(-0.82, 0.80, -2.25, 0.82, 1.06, -0.2, "metal_dark")
    add_car_wheels(m, 0.94, 1.5, -1.5, 0.38)
    models.append(m)

    # 107. Minivan
    m = ObjMesh("107_car_minivan")
    m.add_box(-0.95, 0.30, -2.3, 0.95, 1.00, 2.3, "stucco_cream")
    m.add_tapered_box(-0.88, -2.15, 0.88, 1.6, -0.78, -1.95, 0.78, 0.9, 1.00, 1.74, "window_glass")
    m.add_box(-0.78, 1.72, -1.95, 0.78, 1.78, 0.9, "stucco_cream")
    add_car_wheels(m, 0.90, 1.45, -1.45, 0.33)
    models.append(m)

    # 108. Yellow Taxi
    m = ObjMesh("108_taxi_yellow")
    m.add_box(-0.90, 0.28, -2.15, 0.90, 0.88, 2.15, "taxi_yellow")
    m.add_tapered_box(-0.80, -1.35, 0.80, 1.05, -0.70, -0.95, 0.70, 0.55, 0.88, 1.45, "window_glass")
    m.add_box(-0.70, 1.43, -0.95, 0.70, 1.49, 0.55, "taxi_yellow")
    m.add_box(-0.28, 1.49, -0.25, 0.28, 1.70, 0.05, "paint_white")
    add_car_wheels(m, 0.85, 1.35, -1.35, 0.31)
    models.append(m)

    # 109. Police Cruiser
    m = ObjMesh("109_police_cruiser")
    m.add_box(-0.92, 0.28, -2.2, 0.92, 0.90, 2.2, "suit_charcoal")
    m.add_box(-0.93, 0.30, -0.75, 0.93, 0.91, 0.75, "paint_white")
    m.add_tapered_box(-0.82, -1.35, 0.82, 1.05, -0.72, -0.95, 0.72, 0.55, 0.90, 1.48, "window_glass")
    m.add_box(-0.72, 1.46, -0.95, 0.72, 1.52, 0.55, "paint_white")
    m.add_box(-0.55, 1.52, -0.25, 0.0, 1.68, -0.05, "fire_red")
    m.add_box(0.0, 1.52, -0.25, 0.55, 1.68, -0.05, "police_blue")
    add_car_wheels(m, 0.88, 1.38, -1.38, 0.32)
    models.append(m)

    # 110. Box Ambulance
    m = ObjMesh("110_ambulance_box")
    m.add_box(-1.05, 0.35, 0.7, 1.05, 1.55, 2.5, "ambulance_white")
    m.add_box(-0.95, 1.0, 1.5, 0.95, 1.5, 2.52, "window_glass")
    m.add_box(-1.12, 0.45, -2.6, 1.12, 2.35, 0.7, "ambulance_white")
    m.add_box(-1.14, 1.1, -2.62, 1.14, 1.38, 0.72, "fire_red")
    m.add_box(-0.6, 2.35, 0.45, 0.6, 2.55, 0.68, "fire_red")
    add_car_wheels(m, 1.0, 1.7, -1.7, 0.36)
    models.append(m)

    # 111. Fire Engine
    m = ObjMesh("111_fire_engine")
    m.add_box(-1.15, 0.42, -3.5, 1.15, 2.35, 3.5, "fire_red")
    m.add_box(-1.05, 1.4, 2.2, 1.05, 2.1, 3.53, "window_glass")
    m.add_box(-1.17, 1.1, -3.52, 1.17, 1.35, 3.52, "paint_white")
    m.add_box(-0.4, 2.35, -3.4, 0.4, 2.75, 1.6, "steel_gray")  # ladder
    add_car_wheels(m, 1.10, 2.3, -2.3, 0.44)
    models.append(m)

    # 112. City Transit Bus
    m = ObjMesh("112_bus_city_transit")
    m.add_box(-1.2, 0.40, -4.5, 1.2, 2.85, 4.5, "stucco_blue")
    m.add_box(-1.22, 1.35, -4.3, 1.22, 2.35, 4.53, "window_glass")
    for z in (-2.0, 1.5):
        m.add_box(-0.7, 2.85, z - 0.8, 0.7, 3.15, z + 0.8, "paint_white")
    add_car_wheels(m, 1.12, 3.0, -3.0, 0.44)
    models.append(m)

    # 113. Articulated Bus
    m = ObjMesh("113_bus_articulated")
    m.add_box(-1.2, 0.40, 0.4, 1.2, 2.85, 5.2, "fire_red")
    m.add_box(-1.1, 0.45, -0.4, 1.1, 2.75, 0.4, "tire_black")
    m.add_box(-1.2, 0.40, -5.2, 1.2, 2.85, -0.4, "fire_red")
    m.add_box(-1.22, 1.35, -5.0, 1.22, 2.35, 5.23, "window_glass")
    add_car_wheels(m, 1.12, 3.6, -3.6, 0.44)
    add_wheel(m, -1.12, 0.44, -1.1, 0.44)
    add_wheel(m, 1.12, 0.44, -1.1, 0.44)
    models.append(m)

    # 114. School Bus
    m = ObjMesh("114_bus_school")
    m.add_box(-1.15, 0.40, -4.0, 1.15, 1.3, 4.0, "taxi_yellow")
    m.add_box(-1.15, 1.3, -4.0, 1.15, 2.75, 2.9, "taxi_yellow")
    m.add_box(-1.17, 1.45, -3.8, 1.17, 2.25, 2.93, "window_glass")
    add_car_wheels(m, 1.08, 2.6, -2.4, 0.42)
    models.append(m)

    # 115. Streetcar / Tram
    m = ObjMesh("115_tram_streetcar")
    m.add_box(-1.15, 0.35, -4.4, 1.15, 2.95, 4.4, "brick_red")
    m.add_box(-1.17, 1.3, -4.43, 1.17, 2.35, 4.43, "glass_bright")
    m.add_box(-0.9, 2.95, -4.0, 0.9, 3.25, 4.0, "stucco_cream")
    m.add_box(-0.5, 3.25, -0.6, 0.5, 4.0, 0.6, "steel_gray")  # pantograph
    add_car_wheels(m, 0.75, 2.8, -2.8, 0.32)
    models.append(m)

    # 116. Delivery Box Truck
    m = ObjMesh("116_truck_delivery_box")
    m.add_box(-1.05, 0.38, 1.4, 1.05, 2.25, 2.9, "ambulance_white")
    m.add_box(-0.95, 1.35, 2.2, 0.95, 2.1, 2.93, "window_glass")
    m.add_box(-1.18, 0.75, -3.2, 1.18, 2.95, 1.3, "paint_white")
    add_car_wheels(m, 1.02, 2.0, -2.0, 0.40)
    models.append(m)

    # 117. Semi-Truck Cab
    m = ObjMesh("117_semi_truck_cab")
    m.add_box(-1.15, 0.48, -3.0, 1.15, 1.15, 3.0, "metal_dark")
    m.add_box(-1.15, 1.15, -0.3, 1.15, 3.05, 2.0, "police_blue")
    m.add_box(-1.05, 1.15, 2.0, 1.05, 2.05, 3.0, "police_blue")
    m.add_box(-1.05, 2.1, 1.95, 1.05, 2.8, 2.05, "window_glass")
    m.add_cylinder(-1.1, -0.3, 1.2, 3.4, 0.1, 6, "steel_gray")
    m.add_cylinder(1.1, -0.3, 1.2, 3.4, 0.1, 6, "steel_gray")
    add_car_wheels(m, 1.08, 2.1, -2.1, 0.46)
    add_wheel(m, -1.08, 0.46, -1.1, 0.46)
    add_wheel(m, 1.08, 0.46, -1.1, 0.46)
    models.append(m)

    # 118. Semi-Trailer
    m = ObjMesh("118_semi_trailer")
    m.add_box(-1.22, 1.15, -4.6, 1.22, 3.65, 4.6, "paint_white")
    m.add_box(-0.9, 0.0, 2.8, -0.7, 1.15, 3.0, "steel_gray")
    m.add_box(0.7, 0.0, 2.8, 0.9, 1.15, 3.0, "steel_gray")
    add_car_wheels(m, 1.08, -2.8, -3.9, 0.46)
    models.append(m)

    # 119. Flatbed Cargo Truck
    m = ObjMesh("119_truck_flatbed")
    m.add_box(-1.1, 0.42, 1.2, 1.1, 2.45, 2.9, "hazard_orange")
    m.add_box(-1.0, 1.5, 2.2, 1.0, 2.25, 2.93, "window_glass")
    m.add_box(-1.15, 0.75, -3.2, 1.15, 1.05, 1.1, "wood_brown")
    m.add_box(-0.9, 1.05, -2.6, 0.9, 2.15, -0.8, "wood_light")
    add_car_wheels(m, 1.05, 2.0, -2.0, 0.42)
    models.append(m)

    # 120. Garbage Truck
    m = ObjMesh("120_truck_garbage")
    m.add_box(-1.15, 0.45, 1.4, 1.15, 2.45, 3.0, "paint_white")
    m.add_box(-1.05, 1.5, 2.3, 1.05, 2.25, 3.03, "window_glass")
    m.add_box(-1.2, 0.85, -2.4, 1.2, 2.85, 1.3, "foliage_dark")
    m.add_tapered_box(-1.15, -3.4, 1.15, -2.4, -1.1, -3.1, 1.1, -2.4, 0.85, 2.4, "foliage_dark")
    add_car_wheels(m, 1.08, 2.1, -1.9, 0.45)
    models.append(m)

    # 121. Heavy Dump Truck
    m = ObjMesh("121_truck_dump")
    m.add_box(-1.15, 0.45, 1.3, 1.15, 2.45, 2.9, "paint_yellow")
    m.add_box(-1.0, 1.5, 2.2, 1.0, 2.25, 2.93, "window_glass")
    m.add_box(-1.2, 0.85, -2.9, 1.2, 2.25, 1.2, "paint_yellow")
    m.add_box(-1.1, 2.25, 0.9, 1.1, 2.65, 2.0, "paint_yellow")  # cab shield
    add_car_wheels(m, 1.10, 2.0, -1.9, 0.46)
    models.append(m)

    # 122. Cement Mixer Truck
    m = ObjMesh("122_truck_cement_mixer")
    m.add_box(-1.1, 0.45, 1.4, 1.1, 2.45, 2.9, "fire_red")
    m.add_box(-1.0, 1.5, 2.2, 1.0, 2.25, 2.93, "window_glass")
    m.add_box(-1.0, 0.7, -2.8, 1.0, 1.05, 1.4, "metal_dark")
    m.add_tapered_box(-0.95, -2.4, 0.95, 0.9, -0.55, -2.6, 0.55, -2.0, 1.05, 2.75, "paint_white")
    add_car_wheels(m, 1.08, 2.1, -1.9, 0.45)
    models.append(m)

    # 123. Forklift
    m = ObjMesh("123_forklift")
    m.add_box(-0.65, 0.22, -1.1, 0.65, 0.95, 0.9, "hazard_orange")
    m.add_box(-0.6, 0.95, -0.8, 0.6, 2.05, 0.6, "metal_dark")
    m.add_box(-0.55, 0.25, 0.9, 0.55, 2.1, 1.1, "metal_dark")
    m.add_box(-0.45, 0.15, 1.1, -0.25, 0.25, 2.1, "steel_gray")
    m.add_box(0.25, 0.15, 1.1, 0.45, 0.25, 2.1, "steel_gray")
    add_car_wheels(m, 0.62, 0.65, -0.75, 0.25)
    models.append(m)

    # 124. Excavator
    m = ObjMesh("124_excavator")
    m.add_box(-1.25, 0.0, -1.6, -0.7, 0.65, 1.6, "tire_black")
    m.add_box(0.7, 0.0, -1.6, 1.25, 0.65, 1.6, "tire_black")
    m.add_box(-1.1, 0.65, -1.4, 1.1, 1.65, 1.2, "paint_yellow")
    m.add_box(-0.95, 1.65, -0.2, -0.05, 2.65, 1.1, "window_glass")
    m.add_box(0.15, 1.2, 0.6, 0.55, 3.2, 2.2, "paint_yellow")
    m.add_box(0.15, 1.0, 2.2, 0.55, 2.9, 2.6, "paint_yellow")
    m.add_box(0.05, 0.4, 2.1, 0.65, 1.0, 2.85, "metal_dark")  # bucket
    models.append(m)

    # 125. Motorcycle / Scooter
    m = ObjMesh("125_motorcycle_scooter")
    add_wheel(m, 0.0, 0.30, 0.72, 0.30, 0.14)
    add_wheel(m, 0.0, 0.30, -0.72, 0.30, 0.14)
    m.add_box(-0.18, 0.38, -0.75, 0.18, 0.78, 0.55, "fire_red")
    m.add_box(-0.14, 0.78, -0.55, 0.14, 0.90, 0.15, "tire_black")
    m.add_box(-0.38, 0.95, 0.45, 0.38, 1.05, 0.60, "steel_gray")
    models.append(m)

    return export_batch("batch_05_vehicles", models, write_files=write_files)


def build_batch_4b(write_files=True):
    models = []

    # 201. Grid Battery Bank (modular shipping-container battery packs with neon_cyan status bars)
    m = ObjMesh("201_grid_battery_bank")
    add_lot_pad(m, "concrete_sidewalk")
    for bz in (-2.0, 0.0, 2.0):
        m.add_box(-3.1, 0.1, bz - 0.72, 2.6, 2.3, bz + 0.72, "ambulance_white")
        m.add_box(-3.12, 2.1, bz - 0.74, 2.62, 2.35, bz + 0.74, "roof_slate")
        m.add_box(-2.8, 1.55, bz + 0.72, -1.6, 1.78, bz + 0.76, "neon_cyan")
        m.add_box(-2.8, 1.55, bz - 0.76, -1.6, 1.78, bz - 0.72, "neon_cyan")
        # Inverter cabinet
        m.add_box(2.75, 0.1, bz - 0.48, 3.45, 1.7, bz + 0.48, "steel_gray")
    models.append(m)

    # 202. Hydro Micro-Turbine (concrete sluice + turbine housing on water_blue channel)
    m = ObjMesh("202_hydro_micro_turbine")
    m.add_box(-4.0, -0.4, -4.0, 4.0, 0.0, 4.0, "concrete_dark")
    m.add_box(-4.0, 0.0, -2.1, 4.0, 0.12, 2.1, "water_blue")
    # Concrete sluice walls
    m.add_box(-4.0, 0.0, -4.0, 4.0, 1.35, -2.1, "concrete_sidewalk")
    m.add_box(-4.0, 0.0, 2.1, 4.0, 1.35, 4.0, "concrete_sidewalk")
    # Dam weir & turbine powerhouse
    m.add_box(-0.9, 0.12, -2.1, 0.9, 1.55, 2.1, "concrete_light")
    m.add_box(-1.3, 1.55, -1.4, 1.3, 3.1, 1.4, "steel_gray")
    m.add_gable_roof(-1.4, -1.5, 1.4, 1.5, 3.1, 3.9, "roof_slate", "x")
    m.add_cylinder(0.0, 0.0, 0.3, 1.4, 0.85, 10, "metal_dark")
    models.append(m)

    # 203. Tram Stop Island (sheltered center-median boarding platform)
    m = ObjMesh("203_tram_stop_island")
    m.add_box(-4.0, -0.4, -4.0, 4.0, 0.0, 4.0, "asphalt_dark")
    # Outer rail tracks along Z
    for rx in (-2.5, -1.5, 1.5, 2.5):
        m.add_box(rx - 0.07, 0.0, -4.0, rx + 0.07, 0.10, 4.0, "steel_gray")
    # Center island platform
    m.add_box(-1.05, 0.0, -3.5, 1.05, 0.28, 3.5, "concrete_sidewalk")
    m.add_box(-1.05, 0.28, -3.5, -0.92, 0.30, 3.5, "paint_yellow")
    m.add_box(0.92, 0.28, -3.5, 1.05, 0.30, 3.5, "paint_yellow")
    # Shelter canopy
    for pz in (-2.2, 0.0, 2.2):
        m.add_box(-0.1, 0.28, pz - 0.1, 0.1, 2.6, pz + 0.1, "metal_dark")
    m.add_box(-0.95, 2.55, -2.7, 0.95, 2.75, 2.7, "glass_bright")
    m.add_box(-0.25, 1.6, -2.9, 0.25, 2.2, -2.84, "neon_amber")
    models.append(m)

    # 204. Rail Junction 4-Way
    m = ObjMesh("204_rail_junction_4way")
    m.add_box(-4.0, -0.4, -4.0, 4.0, 0.0, 4.0, "dirt_brown")
    m.add_box(-1.6, 0.0, -4.0, 1.6, 0.08, 4.0, "concrete_dark")
    m.add_box(-4.0, 0.0, -1.6, 4.0, 0.08, 1.6, "concrete_dark")
    # Sleepers
    for i in range(-3, 4):
        pos = i * 1.05
        m.add_box(-1.15, 0.08, pos - 0.14, 1.15, 0.14, pos + 0.14, "wood_brown")
        m.add_box(pos - 0.14, 0.08, -1.15, pos + 0.14, 0.14, 1.15, "wood_brown")
    # Crossing rails
    for offset in (-0.65, 0.65):
        m.add_box(offset - 0.07, 0.14, -4.0, offset + 0.07, 0.24, 4.0, "steel_gray")
        m.add_box(-4.0, 0.14, offset - 0.07, 4.0, 0.24, offset + 0.07, "steel_gray")
    models.append(m)

    # 205. Rail Station Freight Depot (connecting warehouse + rail)
    m = ObjMesh("205_rail_station_freight_depot")
    add_lot_pad(m, "asphalt_light")
    # Rail siding along +Z edge
    for rz in (2.35, 3.35):
        m.add_box(-4.0, 0.10, rz - 0.07, 4.0, 0.22, rz + 0.07, "steel_gray")
    for rx in range(-3, 4):
        m.add_box(rx - 0.12, 0.10, 2.05, rx + 0.12, 0.14, 3.65, "wood_brown")
    # Loading platform & freight warehouse
    m.add_box(-3.6, 0.10, -3.4, 3.6, 0.75, 1.75, "concrete_sidewalk")
    m.add_box(-3.3, 0.75, -3.1, 3.3, 4.6, 1.15, "brick_brown")
    m.add_gable_roof(-3.5, -3.2, 3.5, 1.35, 4.6, 6.2, "roof_slate", "x")
    # Loading bay doors
    for dx in (-2.1, 0.0, 2.1):
        m.add_box(dx - 0.65, 0.75, 1.15, dx + 0.65, 2.9, 1.21, "hazard_orange")
    models.append(m)

    return export_batch("batch_04b_clean_transit", models, write_files=write_files)


if __name__ == "__main__":
    build_batch_2()
    build_batch_3()
    build_batch_4()
    build_batch_5()
    build_batch_4b()