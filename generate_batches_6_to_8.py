import math
from ps1_core import ObjMesh, add_lot_pad, add_person, add_wheel, export_batch


def build_batch_6(write_files=True):
    models = []

    # 126. Casual Pedestrian A
    m = ObjMesh("126_person_casual_a")
    add_person(m, shirt="stucco_blue", pants="denim_blue", skin="skin_light", hair="wood_brown")
    models.append(m)

    # 127. Casual Pedestrian B (Walking)
    m = ObjMesh("127_person_casual_b")
    add_person(m, shirt="fire_red", pants="suit_charcoal", skin="skin_tan", hair="tire_black", stride=0.14)
    models.append(m)

    # 128. Businessperson with Briefcase
    m = ObjMesh("128_person_business_suit")
    add_person(m, shirt="suit_charcoal", pants="suit_charcoal", skin="skin_light", hair="wood_brown")
    m.add_box(0.28, 0.35, -0.22, 0.42, 0.75, 0.22, "wood_brown")
    models.append(m)

    # 129. Office Worker with Coffee
    m = ObjMesh("129_person_office_coffee")
    add_person(m, shirt="brick_brown", pants="suit_charcoal", skin="skin_brown", hair="tire_black", arm_r=0.22)
    m.add_cylinder(0.28, 0.22, 0.95, 1.12, 0.06, 6, "paint_white")
    models.append(m)

    # 130. Construction Worker
    m = ObjMesh("130_person_construction")
    add_person(m, shirt="hazard_orange", pants="denim_blue", skin="skin_tan", hair="wood_brown", hat="paint_yellow")
    models.append(m)

    # 131. Police Officer
    m = ObjMesh("131_person_police_officer")
    add_person(m, shirt="police_blue", pants="police_blue", skin="skin_light", hair="tire_black", hat="police_blue")
    models.append(m)

    # 132. Firefighter
    m = ObjMesh("132_person_firefighter")
    add_person(m, shirt="taxi_yellow", pants="tire_black", skin="skin_light", hair="wood_brown", hat="fire_red")
    models.append(m)

    # 133. Paramedic / Doctor
    m = ObjMesh("133_person_paramedic_doctor")
    add_person(m, shirt="ambulance_white", pants="stucco_blue", skin="skin_tan", hair="tire_black")
    m.add_box(-0.42, 0.38, -0.18, -0.26, 0.72, 0.18, "fire_red")
    models.append(m)

    # 134. Vendor / Chef
    m = ObjMesh("134_person_vendor_chef")
    add_person(m, shirt="paint_white", pants="suit_charcoal", skin="skin_light", hair="wood_brown")
    m.add_cylinder(0.0, 0.0, 1.66, 1.96, 0.15, 8, "paint_white")
    models.append(m)

    # 135. Student with Backpack
    m = ObjMesh("135_person_student_backpack")
    add_person(m, shirt="foliage_bright", pants="denim_blue", skin="skin_tan", hair="tire_black")
    m.add_box(-0.18, 0.85, -0.29, 0.18, 1.35, -0.13, "fire_red")
    models.append(m)

    # 136. Kid Walking
    m = ObjMesh("136_person_kid")
    add_person(m, shirt="paint_yellow", pants="denim_blue", skin="skin_light", hair="wood_brown", scale=0.72, stride=0.12, hat="fire_red")
    models.append(m)

    # 137. Elderly Person with Cane
    m = ObjMesh("137_person_elderly_cane")
    add_person(m, shirt="stucco_cream", pants="curb_gray", skin="skin_light", hair="paint_white", scale=0.95)
    m.add_box(0.28, 0.0, 0.14, 0.34, 0.88, 0.20, "wood_brown")
    models.append(m)

    # 138. Jogger
    m = ObjMesh("138_person_jogger")
    add_person(m, shirt="neon_cyan", pants="tire_black", skin="skin_brown", hair="tire_black", stride=0.24, arm_l=0.18, arm_r=-0.10)
    models.append(m)

    # 139. Cyclist on Bike
    m = ObjMesh("139_person_cyclist")
    add_wheel(m, 0.0, 0.32, 0.55, 0.32, 0.08)
    add_wheel(m, 0.0, 0.32, -0.55, 0.32, 0.08)
    m.add_box(-0.05, 0.35, -0.55, 0.05, 0.82, 0.48, "fire_red")
    m.add_box(-0.26, 0.85, 0.35, 0.26, 0.92, 0.45, "steel_gray")
    m.add_box(-0.18, 0.72, -0.25, 0.18, 1.35, 0.10, "taxi_yellow")
    m.add_box(-0.13, 1.36, -0.10, 0.13, 1.62, 0.16, "skin_light")
    m.add_box(-0.16, 1.56, -0.13, 0.16, 1.68, 0.19, "police_blue")
    models.append(m)

    # 140. Skateboarder
    m = ObjMesh("140_person_skateboarder")
    m.add_box(-0.12, 0.08, -0.42, 0.12, 0.13, 0.42, "wood_light")
    m.add_box(-0.13, 0.0, -0.32, 0.13, 0.08, -0.22, "tire_black")
    m.add_box(-0.13, 0.0, 0.22, 0.13, 0.08, 0.32, "tire_black")
    add_person(m, shirt="stucco_pink", pants="denim_blue", skin="skin_tan", hair="tire_black", arm_l=0.15, arm_r=0.15)
    models.append(m)

    # 141. Dog Walker + Dog
    m = ObjMesh("141_person_dog_walker")
    add_person(m, shirt="stucco_blue", pants="denim_blue", skin="skin_light", hair="wood_brown")
    m.add_box(0.45, 0.22, 0.35, 0.75, 0.50, 0.95, "wood_light")  # dog body
    m.add_box(0.48, 0.45, 0.85, 0.72, 0.68, 1.12, "wood_light")  # dog head
    m.add_box(0.48, 0.0, 0.38, 0.56, 0.22, 0.46, "wood_light")
    m.add_box(0.64, 0.0, 0.82, 0.72, 0.22, 0.90, "wood_light")
    models.append(m)

    # 142. Street Sweeper
    m = ObjMesh("142_person_street_sweeper")
    add_person(m, shirt="hazard_orange", pants="foliage_dark", skin="skin_tan", hair="tire_black", hat="hazard_orange")
    m.add_box(0.12, 0.05, 0.32, 0.52, 0.20, 0.45, "wood_brown")
    m.add_box(0.28, 0.20, 0.22, 0.34, 1.25, 0.38, "wood_light")
    models.append(m)

    # 143. Tourist with Camera
    m = ObjMesh("143_person_tourist_camera")
    add_person(m, shirt="neon_pink", pants="stucco_cream", skin="skin_light", hair="wood_brown", hat="stucco_cream")
    m.add_box(-0.14, 1.18, 0.14, 0.14, 1.36, 0.26, "tire_black")
    models.append(m)

    # 144. Sitting Person (Bench Height)
    m = ObjMesh("144_person_sitting")
    m.add_box(-0.18, 0.0, 0.15, -0.02, 0.45, 0.32, "denim_blue")
    m.add_box(0.02, 0.0, 0.15, 0.18, 0.45, 0.32, "denim_blue")
    m.add_box(-0.20, 0.42, -0.12, 0.20, 0.56, 0.30, "denim_blue")
    m.add_box(-0.22, 0.56, -0.12, 0.22, 1.14, 0.12, "stucco_blue")
    m.add_box(-0.14, 1.16, -0.14, 0.14, 1.44, 0.14, "skin_light")
    m.add_box(-0.15, 1.38, -0.15, 0.15, 1.48, 0.15, "wood_brown")
    models.append(m)

    # 145. Waving / Hailing Taxi
    m = ObjMesh("145_person_waving")
    add_person(m, shirt="paint_white", pants="suit_charcoal", skin="skin_brown", hair="tire_black", arm_r=0.58)
    models.append(m)

    # 146. Delivery Courier with Parcel
    m = ObjMesh("146_person_courier")
    add_person(m, shirt="brick_brown", pants="brick_brown", skin="skin_tan", hair="tire_black", hat="brick_brown")
    m.add_box(-0.22, 0.85, 0.14, 0.22, 1.25, 0.48, "wood_light")
    models.append(m)

    # 147. Traffic Cop Directing
    m = ObjMesh("147_person_traffic_cop")
    add_person(m, shirt="hazard_orange", pants="police_blue", skin="skin_light", hair="tire_black", hat="police_blue")
    m.add_box(-0.62, 1.18, -0.08, -0.22, 1.32, 0.08, "hazard_orange")
    m.add_box(0.22, 1.18, -0.08, 0.62, 1.32, 0.08, "hazard_orange")
    models.append(m)

    # 148. Street Musician with Guitar
    m = ObjMesh("148_person_musician")
    add_person(m, shirt="brick_red", pants="denim_blue", skin="skin_light", hair="wood_brown")
    m.add_box(-0.22, 0.78, 0.14, 0.18, 1.18, 0.26, "wood_light")
    m.add_box(0.18, 1.02, 0.15, 0.55, 1.12, 0.23, "wood_brown")
    models.append(m)

    # 149. Pigeon Flock (4 birds)
    m = ObjMesh("149_bird_pigeon_flock")
    for bx, bz in ((-0.3, -0.2), (0.35, -0.1), (-0.1, 0.35), (0.4, 0.4)):
        m.add_box(bx - 0.08, 0.04, bz - 0.12, bx + 0.08, 0.16, bz + 0.12, "curb_gray")
        m.add_box(bx - 0.05, 0.14, bz + 0.06, bx + 0.05, 0.24, bz + 0.16, "concrete_dark")
    models.append(m)

    # 150. Pedestrian Crowd Group (3 People)
    m = ObjMesh("150_crowd_group_three")
    for ox, oz, sh in ((-0.55, -0.3, "stucco_blue"), (0.55, -0.25, "fire_red"), (0.0, 0.55, "taxi_yellow")):
        m.add_box(ox - 0.18, 0.0, oz - 0.09, ox + 0.18, 0.78, oz + 0.09, "denim_blue")
        m.add_box(ox - 0.22, 0.78, oz - 0.12, ox + 0.22, 1.38, oz + 0.12, sh)
        m.add_box(ox - 0.13, 1.40, oz - 0.13, ox + 0.13, 1.68, oz + 0.13, "skin_tan")
    models.append(m)

    return export_batch("batch_06_people", models, write_files=write_files)


def build_batch_7(write_files=True):
    models = []

    # 151. Single Streetlamp
    m = ObjMesh("151_streetlamp_single")
    m.add_cylinder(0.0, 0.0, 0.0, 0.5, 0.22, 6, "metal_dark")
    m.add_cylinder(0.0, 0.0, 0.5, 5.2, 0.10, 6, "steel_gray", 0.07)
    m.add_box(-0.06, 5.05, 0.0, 0.06, 5.2, 1.3, "steel_gray")
    m.add_box(-0.18, 4.92, 0.9, 0.18, 5.10, 1.45, "neon_amber")
    models.append(m)

    # 152. Double Avenue Streetlamp
    m = ObjMesh("152_streetlamp_double")
    m.add_cylinder(0.0, 0.0, 0.0, 0.6, 0.25, 6, "metal_dark")
    m.add_cylinder(0.0, 0.0, 0.6, 5.6, 0.11, 6, "steel_gray", 0.08)
    m.add_box(-1.4, 5.45, -0.06, 1.4, 5.6, 0.06, "steel_gray")
    m.add_box(-1.55, 5.32, -0.18, -1.05, 5.48, 0.18, "neon_amber")
    m.add_box(1.05, 5.32, -0.18, 1.55, 5.48, 0.18, "neon_amber")
    models.append(m)

    # 153. Traffic Light Pole
    m = ObjMesh("153_traffic_light_pole")
    m.add_cylinder(0.0, 0.0, 0.0, 5.4, 0.14, 6, "metal_dark", 0.10)
    m.add_box(-0.08, 4.9, 0.0, 0.08, 5.1, 3.2, "metal_dark")
    m.add_box(-0.22, 4.2, 2.2, 0.22, 5.2, 2.55, "taxi_yellow")
    m.add_box(-0.12, 4.9, 2.55, 0.12, 5.1, 2.60, "fire_red")
    m.add_box(-0.12, 4.6, 2.55, 0.12, 4.8, 2.60, "paint_yellow")
    m.add_box(-0.12, 4.3, 2.55, 0.12, 4.5, 2.60, "foliage_bright")
    models.append(m)

    # 154. Pedestrian Walk Signal
    m = ObjMesh("154_pedestrian_signal")
    m.add_cylinder(0.0, 0.0, 0.0, 2.6, 0.07, 6, "metal_dark")
    m.add_box(-0.2, 2.1, -0.15, 0.2, 2.55, 0.2, "metal_dark")
    m.add_box(-0.15, 2.16, 0.20, 0.15, 2.48, 0.23, "paint_white")
    models.append(m)

    # 155. Stop Sign
    m = ObjMesh("155_sign_stop")
    m.add_box(-0.04, 0.0, -0.04, 0.04, 2.5, 0.04, "steel_gray")
    r = 0.38
    pts = [(r * math.cos(i * math.pi / 4 + math.pi / 8), r * math.sin(i * math.pi / 4 + math.pi / 8)) for i in range(8)]
    # Upright octagon via face box
    m.add_poly([(x, 2.45 + z, 0.06) for x, z in pts], "fire_red")
    m.add_poly([(x, 2.45 + z, 0.04) for x, z in reversed(pts)], "paint_white")
    models.append(m)

    # 156. Speed Limit Sign
    m = ObjMesh("156_sign_speed_limit")
    m.add_box(-0.04, 0.0, -0.04, 0.04, 2.6, 0.04, "steel_gray")
    m.add_box(-0.30, 2.0, 0.04, 0.30, 2.75, 0.08, "paint_white")
    m.add_box(-0.22, 2.12, 0.08, 0.22, 2.62, 0.10, "tire_black")
    models.append(m)

    # 157. Crossed Street Name Sign
    m = ObjMesh("157_sign_street_name")
    m.add_cylinder(0.0, 0.0, 0.0, 2.9, 0.05, 6, "steel_gray")
    m.add_box(-0.55, 2.65, -0.04, 0.55, 2.85, 0.04, "foliage_dark")
    m.add_box(-0.04, 2.86, -0.55, 0.04, 3.06, 0.55, "foliage_dark")
    models.append(m)

    # 158. Bus Stop Shelter
    m = ObjMesh("158_bus_stop_shelter")
    m.add_box(-1.6, 0.0, -0.75, 1.6, 0.08, 0.75, "concrete_sidewalk")
    for px in (-1.5, 1.4):
        m.add_box(px, 0.08, -0.7, px + 0.1, 2.35, -0.6, "metal_dark")
        m.add_box(px, 0.08, 0.55, px + 0.1, 2.35, 0.65, "metal_dark")
    m.add_box(-1.45, 0.2, -0.68, 1.45, 2.25, -0.62, "glass_bright")
    m.add_box(-1.7, 2.35, -0.85, 1.7, 2.52, 0.85, "police_blue")
    m.add_box(-1.1, 0.45, -0.45, 1.1, 0.55, 0.0, "wood_brown")
    models.append(m)

    # 159. Park Bench
    m = ObjMesh("159_park_bench")
    for lx in (-0.8, 0.8):
        m.add_box(lx - 0.05, 0.0, -0.28, lx + 0.05, 0.45, 0.28, "metal_dark")
    m.add_box(-0.95, 0.45, -0.25, 0.95, 0.54, 0.28, "wood_brown")
    m.add_box(-0.95, 0.54, -0.28, 0.95, 0.98, -0.18, "wood_brown")
    models.append(m)

    # 160. Picnic Table
    m = ObjMesh("160_picnic_table")
    m.add_box(-1.0, 0.72, -0.45, 1.0, 0.80, 0.45, "wood_light")
    m.add_box(-1.0, 0.40, -0.92, 1.0, 0.48, -0.60, "wood_light")
    m.add_box(-1.0, 0.40, 0.60, 1.0, 0.48, 0.92, "wood_light")
    for lx in (-0.75, 0.75):
        m.add_box(lx - 0.06, 0.0, -0.82, lx + 0.06, 0.72, 0.82, "wood_brown")
    models.append(m)

    # 161. Street Trash Bin
    m = ObjMesh("161_trash_bin")
    m.add_cylinder(0.0, 0.0, 0.0, 0.88, 0.30, 8, "foliage_dark")
    m.add_cylinder(0.0, 0.0, 0.88, 1.06, 0.32, 8, "metal_dark", 0.14)
    models.append(m)

    # 162. Alley Dumpster
    m = ObjMesh("162_dumpster_alley")
    m.add_box(-1.0, 0.12, -0.65, 1.0, 1.25, 0.65, "foliage_dark")
    m.add_box(-1.04, 1.25, -0.68, 1.04, 1.35, 0.68, "tire_black")
    for cx in (-0.85, 0.85):
        for cz in (-0.5, 0.5):
            m.add_box(cx - 0.07, 0.0, cz - 0.07, cx + 0.07, 0.12, cz + 0.07, "tire_black")
    models.append(m)

    # 163. Classic Blue Mailbox
    m = ObjMesh("163_mailbox_classic")
    m.add_box(-0.32, 0.0, -0.32, 0.32, 0.85, 0.32, "police_blue")
    m.add_tapered_box(-0.32, -0.32, 0.32, 0.32, -0.26, -0.26, 0.26, 0.26, 0.85, 1.15, "police_blue")
    models.append(m)

    # 164. Newspaper Box
    m = ObjMesh("164_newspaper_box")
    m.add_box(-0.26, 0.0, -0.24, 0.26, 1.05, 0.24, "fire_red")
    m.add_box(-0.20, 0.65, 0.24, 0.20, 0.95, 0.27, "glass_bright")
    models.append(m)

    # 165. Payphone Booth
    m = ObjMesh("165_payphone_booth")
    m.add_box(-0.48, 0.0, -0.48, 0.48, 2.25, 0.48, "fire_red")
    m.add_box(-0.36, 0.3, -0.36, 0.36, 1.95, 0.50, "glass_bright")
    m.add_box(-0.52, 2.25, -0.52, 0.52, 2.40, 0.52, "fire_red")
    models.append(m)

    # 166. Fire Hydrant
    m = ObjMesh("166_fire_hydrant")
    m.add_cylinder(0.0, 0.0, 0.0, 0.15, 0.22, 8, "fire_red")
    m.add_cylinder(0.0, 0.0, 0.15, 0.72, 0.16, 8, "fire_red")
    m.add_cylinder(0.0, 0.0, 0.72, 0.88, 0.20, 8, "steel_gray", 0.05)
    m.add_box(-0.26, 0.45, -0.07, 0.26, 0.60, 0.07, "steel_gray")
    models.append(m)

    # 167. Parking Meter
    m = ObjMesh("167_parking_meter")
    m.add_cylinder(0.0, 0.0, 0.0, 1.15, 0.05, 6, "steel_gray")
    m.add_box(-0.14, 1.15, -0.08, 0.14, 1.45, 0.08, "concrete_dark")
    models.append(m)

    # 168. Steel Bollard
    m = ObjMesh("168_bollard_steel")
    m.add_cylinder(0.0, 0.0, 0.0, 0.75, 0.10, 8, "paint_yellow")
    m.add_cylinder(0.0, 0.0, 0.75, 0.90, 0.10, 8, "tire_black")
    models.append(m)

    # 169. Concrete Jersey Barrier
    m = ObjMesh("169_jersey_barrier")
    m.add_tapered_box(-1.25, -0.32, 1.25, 0.32, -1.25, -0.18, 1.25, 0.18, 0.0, 0.30, "concrete_sidewalk")
    m.add_tapered_box(-1.25, -0.18, 1.25, 0.18, -1.25, -0.10, 1.25, 0.10, 0.30, 0.85, "curb_gray")
    models.append(m)

    # 170. Traffic Cone
    m = ObjMesh("170_traffic_cone")
    m.add_box(-0.22, 0.0, -0.22, 0.22, 0.05, 0.22, "tire_black")
    m.add_cylinder(0.0, 0.0, 0.05, 0.40, 0.16, 8, "hazard_orange", 0.09)
    m.add_cylinder(0.0, 0.0, 0.40, 0.55, 0.09, 8, "paint_white", 0.06)
    m.add_cylinder(0.0, 0.0, 0.55, 0.75, 0.06, 8, "hazard_orange", 0.02)
    models.append(m)

    # 171. Construction Barricade
    m = ObjMesh("171_construction_barricade")
    for lx in (-0.8, 0.8):
        m.add_box(lx - 0.05, 0.0, -0.35, lx + 0.05, 1.0, -0.25, "steel_gray")
        m.add_box(lx - 0.05, 0.0, 0.25, lx + 0.05, 1.0, 0.35, "steel_gray")
    m.add_box(-1.0, 0.68, -0.06, 1.0, 0.98, 0.06, "hazard_orange")
    m.add_box(-0.5, 0.68, -0.07, 0.0, 0.98, 0.07, "paint_white")
    models.append(m)

    # 172. Chainlink Fence Segment (4m)
    m = ObjMesh("172_fence_chainlink")
    for px in (-1.95, 0.0, 1.95):
        m.add_cylinder(px, 0.0, 0.0, 2.0, 0.05, 6, "steel_gray")
    m.add_box(-2.0, 1.90, -0.03, 2.0, 1.98, 0.03, "steel_gray")
    m.add_box(-2.0, 0.10, -0.015, 2.0, 1.88, 0.015, "curb_gray")
    models.append(m)

    # 173. Brick Garden Wall (4m)
    m = ObjMesh("173_wall_brick_garden")
    m.add_box(-2.0, 0.0, -0.18, 2.0, 1.45, 0.18, "brick_red")
    m.add_box(-2.05, 1.45, -0.22, 2.05, 1.60, 0.22, "concrete_light")
    m.add_box(-2.05, 0.0, -0.24, -1.65, 1.75, 0.24, "brick_red")
    m.add_box(1.65, 0.0, -0.24, 2.05, 1.75, 0.24, "brick_red")
    models.append(m)

    # 174. Wrought Iron Park Fence (4m)
    m = ObjMesh("174_fence_wrought_iron")
    m.add_box(-2.0, 0.0, -0.20, -1.6, 1.65, 0.20, "concrete_light")
    m.add_box(1.6, 0.0, -0.20, 2.0, 1.65, 0.20, "concrete_light")
    m.add_box(-1.6, 0.25, -0.03, 1.6, 0.32, 0.03, "tire_black")
    m.add_box(-1.6, 1.35, -0.03, 1.6, 1.42, 0.03, "tire_black")
    for ix in range(-7, 8):
        x = ix * 0.20
        m.add_box(x - 0.02, 0.0, -0.02, x + 0.02, 1.55, 0.02, "tire_black")
    models.append(m)

    # 175. Rooftop Commercial AC Unit
    m = ObjMesh("175_rooftop_ac_unit")
    m.add_box(-0.9, 0.0, -0.7, 0.9, 0.95, 0.7, "steel_gray")
    m.add_cylinder(-0.35, 0.0, 0.95, 1.12, 0.35, 8, "metal_dark")
    m.add_cylinder(0.45, 0.0, 0.95, 1.12, 0.35, 8, "metal_dark")
    m.add_box(0.9, 0.2, -0.3, 1.45, 0.75, 0.3, "curb_gray")
    models.append(m)

    return export_batch("batch_07_street_furniture", models, write_files=write_files)


def build_batch_8(write_files=True):
    models = []

    # 176. Oak Tree A
    m = ObjMesh("176_tree_oak_a")
    m.add_cylinder(0.0, 0.0, 0.0, 2.4, 0.32, 6, "wood_brown", 0.22)
    m.add_cylinder(0.0, 0.0, 2.2, 4.4, 1.65, 8, "foliage_dark", 1.25)
    m.add_cylinder(0.5, 0.4, 3.0, 4.9, 1.1, 7, "grass_green", 0.6)
    m.add_cylinder(-0.4, -0.3, 3.6, 5.4, 1.0, 7, "foliage_bright", 0.3)
    models.append(m)

    # 177. Broad Street Tree B
    m = ObjMesh("177_tree_oak_b")
    m.add_cylinder(0.0, 0.0, 0.0, 2.8, 0.28, 6, "wood_brown", 0.20)
    m.add_box(-1.6, 2.6, -1.6, 1.6, 5.2, 1.6, "grass_green")
    m.add_box(-1.1, 4.8, -1.1, 1.1, 6.2, 1.1, "foliage_bright")
    models.append(m)

    # 178. Conifer Pine Tree
    m = ObjMesh("178_tree_pine")
    m.add_cylinder(0.0, 0.0, 0.0, 1.8, 0.26, 6, "wood_brown")
    m.add_cylinder(0.0, 0.0, 1.4, 3.4, 1.6, 7, "foliage_dark", 0.1)
    m.add_cylinder(0.0, 0.0, 2.8, 4.8, 1.3, 7, "foliage_dark", 0.1)
    m.add_cylinder(0.0, 0.0, 4.1, 6.2, 0.95, 7, "grass_green", 0.0)
    models.append(m)

    # 179. Palm Tree
    m = ObjMesh("179_tree_palm")
    for i in range(5):
        y0, y1 = i * 1.1, (i + 1) * 1.1
        ox = i * 0.12
        m.add_cylinder(ox, 0.0, y0, y1, 0.24 - i * 0.02, 6, "wood_light")
    cx, cy = 0.52, 5.4
    for i in range(6):
        ang = i * math.pi / 3
        dx, dz = math.cos(ang), math.sin(ang)
        m.add_poly([
            (cx, cy, 0.0),
            (cx + dx * 1.1 - dz * 0.22, cy + 0.35, dz * 1.1 + dx * 0.22),
            (cx + dx * 2.2, cy - 0.35, dz * 2.2),
            (cx + dx * 1.1 + dz * 0.22, cy + 0.35, dz * 1.1 - dx * 0.22),
        ], "foliage_bright")
    models.append(m)

    # 180. Street Planter Box with Shrub
    m = ObjMesh("180_planter_box_shrub")
    m.add_box(-0.75, 0.0, -0.75, 0.75, 0.55, 0.75, "concrete_sidewalk")
    m.add_box(-0.62, 0.50, -0.62, 0.62, 0.58, 0.62, "dirt_brown")
    m.add_box(-0.55, 0.58, -0.55, 0.55, 1.35, 0.55, "foliage_dark")
    models.append(m)

    # 181. Park Hedge Row (4m)
    m = ObjMesh("181_hedge_straight")
    m.add_box(-2.0, 0.0, -0.45, 2.0, 1.15, 0.45, "foliage_dark")
    m.add_box(-1.95, 1.10, -0.40, 1.95, 1.25, 0.40, "grass_green")
    models.append(m)

    # 182. Flowerbed Patch
    m = ObjMesh("182_flowerbed_patch")
    m.add_box(-1.4, 0.0, -1.0, 1.4, 0.16, 1.0, "dirt_brown")
    for fx, fz, col in ((-0.8, -0.4, "fire_red"), (-0.2, 0.3, "paint_yellow"), (0.5, -0.3, "neon_pink"), (0.9, 0.4, "paint_white")):
        m.add_box(fx - 0.18, 0.16, fz - 0.18, fx + 0.18, 0.38, fz + 0.18, "grass_green")
        m.add_box(fx - 0.12, 0.38, fz - 0.12, fx + 0.12, 0.50, fz + 0.12, col)
    models.append(m)

    # 183. Rock / Boulder Cluster
    m = ObjMesh("183_rock_boulder_cluster")
    m.add_tapered_box(-1.1, -0.9, 0.4, 0.6, -0.7, -0.5, 0.1, 0.2, 0.0, 0.95, "curb_gray")
    m.add_tapered_box(0.2, -0.3, 1.2, 0.8, 0.4, -0.1, 0.9, 0.5, 0.0, 0.65, "concrete_dark")
    m.add_tapered_box(-0.6, 0.4, 0.3, 1.1, -0.4, 0.5, 0.1, 0.9, 0.0, 0.48, "curb_gray")
    models.append(m)

    # 184. Tiered Park Fountain
    m = ObjMesh("184_park_fountain_tiered")
    m.add_cylinder(0.0, 0.0, 0.0, 0.45, 2.0, 10, "concrete_light")
    m.add_cylinder(0.0, 0.0, 0.45, 0.50, 1.75, 10, "water_blue")
    m.add_cylinder(0.0, 0.0, 0.50, 1.35, 0.40, 8, "concrete_light")
    m.add_cylinder(0.0, 0.0, 1.35, 1.55, 1.05, 8, "concrete_light")
    m.add_cylinder(0.0, 0.0, 1.55, 1.60, 0.85, 8, "water_blue")
    m.add_cylinder(0.0, 0.0, 1.60, 2.25, 0.22, 8, "concrete_light", 0.08)
    models.append(m)

    # 185. Civic Statue on Plinth
    m = ObjMesh("185_civic_statue_plinth")
    m.add_box(-1.1, 0.0, -1.1, 1.1, 0.35, 1.1, "concrete_dark")
    m.add_box(-0.75, 0.35, -0.75, 0.75, 1.9, 0.75, "concrete_light")
    m.add_box(-0.28, 1.9, -0.20, 0.28, 2.9, 0.20, "gold_bronze")
    m.add_box(-0.32, 2.9, -0.22, 0.32, 3.65, 0.22, "gold_bronze")
    m.add_box(-0.16, 3.68, -0.16, 0.16, 4.02, 0.16, "gold_bronze")
    models.append(m)

    # 186. Playground Slide
    m = ObjMesh("186_playground_slide")
    m.add_box(-0.45, 0.0, -0.9, 0.45, 1.6, -0.1, "police_blue")
    m.add_poly([(-0.4, 1.5, -0.1), (0.4, 1.5, -0.1), (0.4, 0.2, 1.6), (-0.4, 0.2, 1.6)], "paint_yellow")
    m.add_poly([(-0.4, 0.1, 1.6), (0.4, 0.1, 1.6), (0.4, 0.2, 1.6), (-0.4, 0.2, 1.6)], "paint_yellow")
    models.append(m)

    # 187. Playground Swing Set
    m = ObjMesh("187_playground_swings")
    for lx in (-1.5, 1.5):
        m.add_box(lx - 0.06, 0.0, -0.9, lx + 0.06, 2.5, -0.8, "fire_red")
        m.add_box(lx - 0.06, 0.0, 0.8, lx + 0.06, 2.5, 0.9, "fire_red")
    m.add_box(-1.6, 2.42, -0.08, 1.6, 2.56, 0.08, "fire_red")
    for sx in (-0.55, 0.55):
        m.add_box(sx - 0.25, 0.55, -0.15, sx + 0.25, 0.62, 0.15, "tire_black")
        m.add_box(sx - 0.2, 0.62, -0.02, sx - 0.17, 2.42, 0.02, "steel_gray")
        m.add_box(sx + 0.17, 0.62, -0.02, sx + 0.2, 2.42, 0.02, "steel_gray")
    models.append(m)

    # 188. Playground Seesaw
    m = ObjMesh("188_playground_seesaw")
    m.add_box(-0.22, 0.0, -0.22, 0.22, 0.55, 0.22, "metal_dark")
    m.add_poly([(-1.5, 0.22, -0.18), (1.5, 0.88, -0.18), (1.5, 0.88, 0.18), (-1.5, 0.22, 0.18)], "paint_yellow")
    m.add_poly([(-1.5, 0.14, 0.18), (1.5, 0.80, 0.18), (1.5, 0.88, 0.18), (-1.5, 0.22, 0.18)], "paint_yellow")
    models.append(m)

    # 189. Basketball Hoop
    m = ObjMesh("189_basketball_hoop")
    m.add_cylinder(0.0, -0.6, 0.0, 3.3, 0.08, 6, "steel_gray")
    m.add_box(-0.06, 3.0, -0.6, 0.06, 3.15, 0.0, "steel_gray")
    m.add_box(-0.75, 2.75, 0.0, 0.75, 3.65, 0.06, "paint_white")
    m.add_box(-0.22, 2.95, 0.06, 0.22, 3.02, 0.45, "hazard_orange")
    models.append(m)

    # 190. Tennis Court Tile (8x8m)
    m = ObjMesh("190_tennis_court_tile")
    add_lot_pad(m, "foliage_dark", 0.12)
    m.add_box(-3.2, 0.12, -3.5, 3.2, 0.14, 3.5, "police_blue")
    m.add_box(-3.2, 0.14, -3.5, 3.2, 0.16, -3.4, "paint_white")
    m.add_box(-3.2, 0.14, 3.4, 3.2, 0.16, 3.5, "paint_white")
    m.add_box(-3.2, 0.14, -3.4, -3.1, 0.16, 3.4, "paint_white")
    m.add_box(3.1, 0.14, -3.4, 3.2, 0.16, 3.4, "paint_white")
    m.add_box(-3.4, 0.14, -0.03, 3.4, 1.02, 0.03, "paint_white")
    models.append(m)

    # 191. Park Gazebo
    m = ObjMesh("191_park_gazebo")
    m.add_cylinder(0.0, 0.0, 0.0, 0.45, 2.4, 8, "wood_light")
    for i in range(8):
        ang = i * math.pi / 4
        px, pz = 2.05 * math.cos(ang), 2.05 * math.sin(ang)
        m.add_box(px - 0.08, 0.45, pz - 0.08, px + 0.08, 2.8, pz + 0.08, "paint_white")
    m.add_cylinder(0.0, 0.0, 2.8, 4.3, 2.6, 8, "roof_terracotta", 0.0)
    models.append(m)

    # 192. Hotdog / Food Cart
    m = ObjMesh("192_food_cart_hotdog")
    m.add_box(-0.65, 0.25, -1.0, 0.65, 1.15, 1.0, "steel_gray")
    m.add_box(-0.67, 0.70, -1.02, 0.67, 0.90, 1.02, "fire_red")
    add_wheel(m, -0.72, 0.25, -0.3, 0.25, 0.10)
    add_wheel(m, 0.72, 0.25, -0.3, 0.25, 0.10)
    m.add_cylinder(0.0, 0.0, 1.15, 2.4, 0.04, 6, "steel_gray")
    m.add_cylinder(0.0, 0.0, 2.25, 2.65, 1.1, 8, "taxi_yellow", 0.0)
    models.append(m)

    # 193. Outdoor Cafe Umbrella + Table
    m = ObjMesh("193_cafe_umbrella_table")
    m.add_cylinder(0.0, 0.0, 0.0, 0.74, 0.08, 6, "metal_dark")
    m.add_cylinder(0.0, 0.0, 0.72, 0.78, 0.65, 8, "paint_white")
    m.add_cylinder(0.0, 0.0, 0.78, 2.3, 0.04, 6, "wood_brown")
    m.add_cylinder(0.0, 0.0, 2.15, 2.55, 1.25, 8, "fire_red", 0.0)
    for cx in (-0.85, 0.85):
        m.add_box(cx - 0.22, 0.0, -0.22, cx + 0.22, 0.45, 0.22, "wood_light")
    models.append(m)

    # 194. Standalone Billboard
    m = ObjMesh("194_billboard_standalone")
    m.add_cylinder(0.0, 0.0, 0.0, 6.5, 0.35, 8, "steel_gray")
    m.add_box(-3.6, 5.2, -0.3, 3.6, 8.6, 0.3, "metal_dark")
    m.add_box(-3.4, 5.4, 0.3, 3.4, 8.4, 0.36, "neon_cyan")
    m.add_box(-3.4, 5.4, -0.36, 3.4, 8.4, -0.3, "neon_pink")
    models.append(m)

    # 195. Rooftop Neon Sign Frame
    m = ObjMesh("195_rooftop_neon_sign")
    for px in (-2.2, 0.0, 2.2):
        m.add_box(px - 0.08, 0.0, -0.2, px + 0.08, 3.2, 0.2, "steel_gray")
    m.add_box(-2.6, 1.2, -0.05, 2.6, 3.0, 0.15, "neon_pink")
    m.add_box(-2.4, 1.4, 0.15, 2.4, 2.8, 0.22, "neon_cyan")
    models.append(m)

    # 196. Rooftop Wooden Water Tank
    m = ObjMesh("196_rooftop_water_tank")
    for lx in (-0.65, 0.65):
        for lz in (-0.65, 0.65):
            m.add_box(lx - 0.08, 0.0, lz - 0.08, lx + 0.08, 1.4, lz + 0.08, "steel_gray")
    m.add_cylinder(0.0, 0.0, 1.4, 3.2, 0.95, 10, "wood_brown")
    m.add_cylinder(0.0, 0.0, 3.2, 3.9, 1.02, 10, "roof_slate", 0.0)
    models.append(m)

    # 197. Rooftop Satellite Dish
    m = ObjMesh("197_rooftop_satellite_dish")
    m.add_cylinder(0.0, 0.0, 0.0, 0.9, 0.12, 6, "steel_gray")
    m.add_cylinder(0.0, 0.15, 0.75, 1.5, 0.15, 8, "paint_white", 0.85)
    m.add_box(-0.04, 1.15, 0.15, 0.04, 1.65, 0.65, "metal_dark")
    models.append(m)

    # 198. Rooftop Solar Water Heater
    m = ObjMesh("198_rooftop_solar_heater")
    m.add_box(-0.9, 0.0, -0.7, 0.9, 0.2, 0.7, "steel_gray")
    m.add_poly([(-0.85, 0.18, 0.7), (0.85, 0.18, 0.7), (0.85, 0.95, -0.45), (-0.85, 0.95, -0.45)], "police_blue")
    m.add_box(-0.85, 0.95, -0.75, 0.85, 1.40, -0.30, "paint_white")
    models.append(m)

    # 199. Crates & Wooden Pallets Stack
    m = ObjMesh("199_crates_pallets_stack")
    m.add_box(-1.0, 0.0, -0.8, 1.0, 0.14, 0.8, "wood_brown")
    m.add_box(-0.85, 0.14, -0.65, 0.0, 0.95, 0.65, "wood_light")
    m.add_box(0.05, 0.14, -0.60, 0.85, 0.78, 0.20, "wood_light")
    m.add_box(-0.75, 0.95, -0.50, -0.1, 1.55, 0.15, "brick_brown")
    models.append(m)

    # 200. Street Market Stall / Tent
    m = ObjMesh("200_market_stall_tent")
    for px in (-1.4, 1.3):
        for pz in (-0.9, 0.8):
            m.add_box(px, 0.0, pz, px + 0.1, 2.3, pz + 0.1, "wood_brown")
    m.add_box(-1.35, 0.0, 0.1, 1.35, 0.85, 0.85, "wood_light")
    m.add_gable_roof(-1.55, -1.05, 1.55, 1.05, 2.3, 2.95, "fire_red", "x")
    models.append(m)

    return export_batch("batch_08_nature_rooftops", models, write_files=write_files)


if __name__ == "__main__":
    build_batch_6()
    build_batch_7()
    build_batch_8()