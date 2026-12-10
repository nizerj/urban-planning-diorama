"""Build all 205 PS1 .glb assets and emit public/assets/asset_manifest.json."""

import json
import os
import sys

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

import generate_batch_1
import generate_batches_2_to_5
import generate_batches_6_to_8
from scripts.export_glb import export_mesh_to_glb


# Canonical mapping from model name prefixes/IDs to simulation metadata
TILE_TYPE_OVERRIDES = {
    "17_sidewalk_plaza_fountain_base": "empty",
    "01_road_straight_2lane": "road",
    "02_road_corner_90": "road",
    "03_road_t_junction": "road",
    "04_road_4way_intersection": "road",
    "05_road_dead_end": "road",
    "06_road_4lane_avenue": "road",
    "07_road_4lane_crosswalk": "road",
    "08_road_highway_straight": "road",
    "20_rail_track_straight": "rail",
    "21_rail_track_curve": "rail",
    "204_rail_junction_4way": "rail",
    "205_rail_station_freight_depot": "rail",
    "203_tram_stop_island": "road",
    "84_wind_turbine": "wind",
    "85_solar_array_tile": "solar",
    "86_water_tower_stilt": "water_pump",
    "87_water_clarifier_basin": "water_pump",
    "88_sewage_pump_station": "water_pump",
    "201_grid_battery_bank": "battery",
    "202_hydro_micro_turbine": "hydro",
    "76_warehouse_sawtooth": "warehouse",
    "77_logistics_loading_dock": "warehouse",
    "95_shipping_container_stack": "warehouse",
}

AUTOTILE_MASKS = {
    "01_road_straight_2lane": 5,
    "02_road_corner_90": 3,
    "03_road_t_junction": 7,
    "04_road_4way_intersection": 15,
    "05_road_dead_end": 1,
    "06_road_4lane_avenue": 5,
    "08_road_highway_straight": 5,
    "20_rail_track_straight": 5,
    "21_rail_track_curve": 3,
    "204_rail_junction_4way": 15,
}

RESIDENTIAL_TIERS = {
    26: 1, 27: 1, 29: 1, 30: 1, 31: 1, 32: 1, 33: 1,
    28: 2, 34: 2, 35: 2, 37: 2,
    36: 3, 38: 3, 39: 3, 40: 3, 41: 3,
    42: 4, 43: 4, 44: 4, 45: 4, 48: 4,
    46: 5, 47: 5, 49: 5, 50: 5,
}

COMMERCIAL_TIERS = {
    51: 1, 52: 1, 54: 1,
    53: 2, 55: 2, 56: 2, 64: 2,
    57: 3, 58: 3, 59: 3, 73: 3,
    60: 4, 63: 4,
    61: 5, 62: 5,
}

INDUSTRIAL_TIERS = {
    76: 1, 96: 1, 97: 1,
    77: 2, 91: 2, 94: 2,
    78: 3, 79: 3, 80: 3, 90: 3,
    81: 4, 95: 4,
}


def classify_model(name: str, batch_name: str) -> dict:
    num = int(name.split("_", 1)[0])
    tile_type = TILE_TYPE_OVERRIDES.get(name)
    density_tier = 1
    category = batch_name

    if 26 <= num <= 50:
        tile_type = tile_type or "residential"
        density_tier = RESIDENTIAL_TIERS.get(num, 1)
    elif 51 <= num <= 75:
        tile_type = tile_type or "commercial"
        density_tier = COMMERCIAL_TIERS.get(num, 2)
    elif 76 <= num <= 100:
        if tile_type is None:
            tile_type = "industrial"
        density_tier = INDUSTRIAL_TIERS.get(num, 2)
    elif 101 <= num <= 125:
        category = "vehicle"
    elif 126 <= num <= 150:
        category = "citizen"
    elif 151 <= num <= 175:
        category = "street_prop"
    elif 176 <= num <= 200:
        category = "nature_rooftop_prop"

    return {
        "id": num,
        "name": name,
        "category": category,
        "tileType": tile_type,
        "densityTier": density_tier if tile_type in ("residential", "commercial", "industrial") else None,
        "footprint": "1x1",
        "autotileMask": AUTOTILE_MASKS.get(name),
    }


def collect_all_batches():
    return [
        ("batch_01_roads_ground", generate_batch_1.build_all(write_files=False)),
        ("batch_02_residential", generate_batches_2_to_5.build_batch_2(write_files=False)),
        ("batch_03_commercial_civic", generate_batches_2_to_5.build_batch_3(write_files=False)),
        ("batch_04_industrial_infra", generate_batches_2_to_5.build_batch_4(write_files=False)),
        ("batch_04b_clean_transit", generate_batches_2_to_5.build_batch_4b(write_files=False)),
        ("batch_05_vehicles", generate_batches_2_to_5.build_batch_5(write_files=False)),
        ("batch_06_people", generate_batches_6_to_8.build_batch_6(write_files=False)),
        ("batch_07_street_furniture", generate_batches_6_to_8.build_batch_7(write_files=False)),
        ("batch_08_nature_rooftops", generate_batches_6_to_8.build_batch_8(write_files=False)),
    ]


def build_all_assets():
    glb_dir = os.path.join(ROOT_DIR, "public", "assets", "glb")
    manifest_path = os.path.join(ROOT_DIR, "public", "assets", "asset_manifest.json")
    os.makedirs(glb_dir, exist_ok=True)

    models_manifest = []
    tile_def_map = {}

    for batch_name, models in collect_all_batches():
        for mesh in models:
            glb_filename = f"{mesh.name}.glb"
            glb_abs_path = os.path.join(glb_dir, glb_filename)
            stats = export_mesh_to_glb(mesh, glb_abs_path)
            meta = classify_model(mesh.name, batch_name)
            entry = {
                **meta,
                **stats,
                "glbPath": f"assets/glb/{glb_filename}",
            }
            models_manifest.append(entry)

            tt = meta["tileType"]
            if tt:
                tile_def_map.setdefault(tt, []).append(entry["glbPath"])

    manifest = {
        "version": 1,
        "tileSizeMeters": 8.0,
        "modelCount": len(models_manifest),
        "tileDefMappings": tile_def_map,
        "models": models_manifest,
    }

    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)

    print(f"Exported {len(models_manifest)} GLB models to '{glb_dir}' and wrote '{manifest_path}'.")
    return manifest


if __name__ == "__main__":
    build_all_assets()
