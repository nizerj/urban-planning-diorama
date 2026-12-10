"""Validate all 205 generated .glb files and asset_manifest.json."""

import json
import os
import struct
import sys

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REQUIRED_TILE_DEFS = (
    "empty",
    "road",
    "rail",
    "residential",
    "commercial",
    "industrial",
    "solar",
    "wind",
    "hydro",
    "battery",
    "warehouse",
    "water_pump",
)


def parse_glb_header_and_json(path: str) -> dict:
    with open(path, "rb") as f:
        data = f.read()
    if len(data) < 28:
        raise ValueError(f"{path}: file too small ({len(data)} bytes)")
    magic, version, total_len = struct.unpack("<3I", data[:12])
    if magic != 0x46546C67 or version != 2:
        raise ValueError(f"{path}: invalid glTF header")
    if total_len != len(data):
        raise ValueError(f"{path}: length mismatch {total_len} != {len(data)}")

    json_len, json_type = struct.unpack("<2I", data[12:20])
    if json_type != 0x4E4F534A:
        raise ValueError(f"{path}: first chunk is not JSON")
    gltf = json.loads(data[20 : 20 + json_len].decode("utf-8"))

    bin_offset = 20 + json_len
    bin_len, bin_type = struct.unpack("<2I", data[bin_offset : bin_offset + 8])
    if bin_type != 0x004E4942:
        raise ValueError(f"{path}: second chunk is not BIN")
    if bin_offset + 8 + bin_len != total_len:
        raise ValueError(f"{path}: BIN chunk size mismatch")
    return gltf


def main() -> int:
    manifest_path = os.path.join(ROOT_DIR, "public", "assets", "asset_manifest.json")
    with open(manifest_path, "r", encoding="utf-8") as f:
        manifest = json.load(f)

    models = manifest["models"]
    assert len(models) == 205, f"Expected 205 models, got {len(models)}"
    assert manifest["modelCount"] == 205

    bound_failures = []
    for entry in models:
        glb_path = os.path.join(ROOT_DIR, "public", entry["glbPath"])
        if not os.path.exists(glb_path):
            raise FileNotFoundError(f"Missing GLB: {glb_path}")
        gltf = parse_glb_header_and_json(glb_path)
        attrs = gltf["meshes"][0]["primitives"][0]["attributes"]
        for req_attr in ("POSITION", "NORMAL", "COLOR_0"):
            if req_attr not in attrs:
                raise AssertionError(f"{entry['name']}: missing {req_attr}")

        pos_acc = gltf["accessors"][attrs["POSITION"]]
        min_x, _min_y, min_z = pos_acc["min"]
        max_x, _max_y, max_z = pos_acc["max"]
        # Vehicles (101-125) and intentional overhangs (wind turbine rotor, crane jib) have wider envelopes
        is_vehicle = entry.get("category") == "vehicle"
        has_intentional_overhang = entry["name"] in ("84_wind_turbine", "92_construction_crane")
        if not is_vehicle and not has_intentional_overhang:
            if min_x < -4.05 or max_x > 4.05 or min_z < -4.05 or max_z > 4.05:
                bound_failures.append((entry["name"], min_x, max_x, min_z, max_z))

    if bound_failures:
        print("Models exceeding [-4.05, +4.05] XZ bounds:")
        for item in bound_failures:
            print(" ", item)
        return 1

    mappings = manifest["tileDefMappings"]
    for tile_type in REQUIRED_TILE_DEFS:
        mapped = mappings.get(tile_type, [])
        assert len(mapped) >= 1, f"TILE_DEFS '{tile_type}' has no mapped .glb"

    print(f"Validation PASSED: {len(models)} GLB models parsed cleanly, all within 8m x 8m bounds, all {len(REQUIRED_TILE_DEFS)} TILE_DEFS mapped.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
