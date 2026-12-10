"""Pure-Python glTF 2.0 binary (.glb) exporter for PS1 low-poly meshes.

Uses only stdlib `json` and `struct` (zero external dependencies).
Packs flat-shaded POSITION (VEC3 f32), NORMAL (VEC3 f32), COLOR_0 (VEC4 f32 with
baked AO in RGB and emissive flag in A), and triangle indices (u16 or u32).
"""

import json
import os
import struct


def _pad4(data: bytes, pad_byte: bytes = b"\x00") -> bytes:
    rem = len(data) % 4
    if rem:
        return data + pad_byte * (4 - rem)
    return data


def export_mesh_to_glb(mesh, out_path: str) -> dict:
    """Export an ObjMesh to a binary .glb file and return mesh stats."""
    positions, normals, colors, indices = mesh.compute_baked_ao()
    if not positions or not indices:
        raise ValueError(f"Mesh '{mesh.name}' has no geometry to export.")

    v_count = len(positions)
    i_count = len(indices)

    min_p = [
        min(p[0] for p in positions),
        min(p[1] for p in positions),
        min(p[2] for p in positions),
    ]
    max_p = [
        max(p[0] for p in positions),
        max(p[1] for p in positions),
        max(p[2] for p in positions),
    ]

    use_u16 = v_count <= 65535
    idx_fmt = "<H" if use_u16 else "<I"
    idx_component_type = 5123 if use_u16 else 5125  # UNSIGNED_SHORT : UNSIGNED_INT

    idx_bytes = b"".join(struct.pack(idx_fmt, idx) for idx in indices)
    idx_bytes_padded = _pad4(idx_bytes)

    pos_bytes = b"".join(struct.pack("<3f", *p) for p in positions)
    norm_bytes = b"".join(struct.pack("<3f", *n) for n in normals)
    col_bytes = b"".join(struct.pack("<4f", *c) for c in colors)

    idx_offset = 0
    pos_offset = len(idx_bytes_padded)
    norm_offset = pos_offset + len(pos_bytes)
    col_offset = norm_offset + len(norm_bytes)
    bin_blob = _pad4(idx_bytes_padded + pos_bytes + norm_bytes + col_bytes)

    gltf = {
        "asset": {
            "version": "2.0",
            "generator": "urban-planning-diorama-ps1-exporter",
        },
        "scene": 0,
        "scenes": [{"nodes": [0]}],
        "nodes": [{"mesh": 0, "name": mesh.name}],
        "materials": [
            {
                "name": "ps1_vertex_palette",
                "pbrMetallicRoughness": {
                    "baseColorFactor": [1.0, 1.0, 1.0, 1.0],
                    "metallicFactor": 0.0,
                    "roughnessFactor": 0.9,
                },
                "alphaMode": "OPAQUE",
                "doubleSided": False,
            }
        ],
        "meshes": [
            {
                "name": mesh.name,
                "primitives": [
                    {
                        "attributes": {
                            "POSITION": 1,
                            "NORMAL": 2,
                            "COLOR_0": 3,
                        },
                        "indices": 0,
                        "material": 0,
                        "mode": 4,
                    }
                ],
            }
        ],
        "buffers": [{"byteLength": len(bin_blob)}],
        "bufferViews": [
            {
                "buffer": 0,
                "byteOffset": idx_offset,
                "byteLength": len(idx_bytes),
                "target": 34963,  # ELEMENT_ARRAY_BUFFER
            },
            {
                "buffer": 0,
                "byteOffset": pos_offset,
                "byteLength": len(pos_bytes),
                "target": 34962,  # ARRAY_BUFFER
            },
            {
                "buffer": 0,
                "byteOffset": norm_offset,
                "byteLength": len(norm_bytes),
                "target": 34962,
            },
            {
                "buffer": 0,
                "byteOffset": col_offset,
                "byteLength": len(col_bytes),
                "target": 34962,
            },
        ],
        "accessors": [
            {
                "bufferView": 0,
                "componentType": idx_component_type,
                "count": i_count,
                "type": "SCALAR",
            },
            {
                "bufferView": 1,
                "componentType": 5126,  # FLOAT
                "count": v_count,
                "type": "VEC3",
                "min": [round(v, 5) for v in min_p],
                "max": [round(v, 5) for v in max_p],
            },
            {
                "bufferView": 2,
                "componentType": 5126,
                "count": v_count,
                "type": "VEC3",
            },
            {
                "bufferView": 3,
                "componentType": 5126,
                "count": v_count,
                "type": "VEC4",
            },
        ],
    }

    json_bytes = _pad4(json.dumps(gltf, separators=(",", ":")).encode("utf-8"), b" ")

    total_length = 12 + 8 + len(json_bytes) + 8 + len(bin_blob)
    header = struct.pack("<3I", 0x46546C67, 2, total_length)
    json_chunk = struct.pack("<2I", len(json_bytes), 0x4E4F534A) + json_bytes
    bin_chunk = struct.pack("<2I", len(bin_blob), 0x004E4942) + bin_blob

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "wb") as f:
        f.write(header)
        f.write(json_chunk)
        f.write(bin_chunk)

    return {
        "vertexCount": v_count,
        "triangleCount": i_count // 3,
        "bounds": {
            "min": [round(v, 4) for v in min_p],
            "max": [round(v, 4) for v in max_p],
        },
        "heightM": round(max_p[1] - min_p[1], 3),
        "byteLength": total_length,
    }
