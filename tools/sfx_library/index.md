# คลังเสียง absurd-cases (SFX library)

1804 ไฟล์ (1804 อยู่บนคลัง GitHub, 671 อยู่ในเครื่อง) · 258 เสียง · สร้างใหม่: `python3 tools/sfx_index.py build` · ค้น: `python3 tools/sfx_index.py search <คำ>` (ไทยก็ได้)

## วิธีใช้

1. อ่านสคริปต์ตอนใหม่ แล้วไล่ทีละจังหวะ: ฉากอยู่ที่ไหน (bed) → คนทำอะไร (spot) → ช่วงพีก (จับ/ตัดสิน/มุก). หาเสียงจากหมวดด้านล่างหรือ `search`
2. มีเสียงที่ตรง → `python3 tools/sfx_index.py pull <cue> --ep N` (ดึงเฉพาะไฟล์นั้นจากคลังบน GitHub มาไว้ `public/absurd-cases/epN/sfx_sao/<cue>_r1.wav`) แล้วเรียกใน premix ด้วย `take('<cue>', synth_สำรอง, ความยาว)`
3. ไม่มี / ไม่ตรง → เจนเฉพาะ cue ที่ขาดด้วย `tools/ai-sfx/gen_sao_epN.py` (ตั้งชื่อ cue อังกฤษค้นง่าย) แล้วเพิ่มบรรทัดใน `tools/sfx_library/usage.json` ว่าใช้ตอนไหน แล้ว `build` + `upload` แล้ว `clean-local` ลบของในเครื่อง (ลบเฉพาะไฟล์ที่ยืนยันแล้วว่าอยู่บนคลัง)
4. ลำดับความไว้ใจ: engine `sao` (Stable Audio Open 44.1 kHz) > `audioldm2` (16 kHz) > รุ่นเก่า `_v1/_v2` (EP1–2). คะแนน CLAP < 0.05 = take พลาด ใช้ synth แทน
5. ไม่มีเพลงเด็ดขาด. ระดับ: bed rms ≈ 0.0038 (−40 dBFS) · spot peak 0.15–0.62 · ค้อนตัดสิน/ป้ายข้อหาดังสุด · ทุกอย่างหลบใต้พากย์ ~3 dB · มิกซ์จบ −15 LUFS

## สารบัญหมวด

- **บรรยากาศพื้นหลัง (bed)** — วางยาวตลอดฉาก loop ได้ ด้วย M.bed(...) ระดับ rms ≈ BED (0.0038, ≈ −40 dBFS) ใต้เสียงพากย์ เปลี่ยน bed ตรงคัตเปลี่ยนสถานที่ ครอสเฟด 0.2–0.3 วิ
- **ท่าทางคน (เดิน หายใจ ไอ จาม)** — spot ตรงเฟรมที่ตัวละครทำ ใส่ก่อนเหตุการณ์ 0.02–0.1 วิ peak 0.15–0.35 ฝีเท้าใช้ rms ต่ำ (~0.02) เพราะยาว
- **ของใช้ในบ้าน / เรื่องธรรมดาตอนเปิดเรื่อง** — ใช้ในช่วง 'ชายคนนี้ กำลัง…' ให้ฉากธรรมดาฟังดูจริง ก่อนเรื่องจะเพี้ยน peak 0.2–0.4
- **โทรศัพท์ / แจ้งเหตุ / อุปกรณ์** — ช็อต MCU มือถือ: เสียงแตะจอตรงนิ้วแตะ, เสียงเตือนตอน UI เด้ง peak 0.15–0.3
- **ตำรวจ / หน่วยพิเศษบุก / จับกุม** — ไซเรนเข้าก่อนภาพตำรวจ 0.3–0.6 วิแล้ว loop ใต้ช็อตบุก (rms ต่ำ ~0.006), ฝีเท้า SWAT ตรงคัตเข้า, กุญแจมือตรงเฟรมใส่ (peak 0.4+) = จุดพีกของช่วงจับ
- **สถาบัน: ห้องสอบสวน ศาล เอกสาร** — bed ห้อง + spot เด่นหนึ่งเสียงต่อช็อต (คลิกโคมไฟตอนเปิดไฟสอบสวน, ค้อนตอนตัดสิน peak ~0.6 = ดังสุดของคลิป, ตราปั๊มตรงเฟรมปั๊ม)
- **คุก / บทลงโทษ** — ประตูเหล็ก/ล็อกปิดตรงคัตเข้าคุก (peak 0.5–0.6), bed ทางเดินคุกเบาๆ, สัญญาณเตือนเมื่อมีหนี
- **มุกการ์ตูน / ยาง / ของย้วย** — เสียงของคำตอบหรือสิ่งที่ผิดธรรมชาติ (เงา ยาง สบู่) ใส่ตรงเฟรมขยับ peak 0.18–0.38; ซ้ำ 2–3 ครั้งห่าง 0.3 วิได้; อย่าใช้เพลง
- **เหตุใหญ่ / ภัย / ไฟฟ้า / ยานพาหนะ** — ใช้ตอนเรื่องบานปลาย (ฮ.บิน, รถทหาร, ฟ้าผ่า, ไฟช็อต) วางเป็น bed สั้นหรือ spot ใหญ่ peak 0.4–0.6 ลดลงใต้คำพากย์
- **กระแทก / ทรานซิชัน / ล้ม** — ปิดท้ายแอ็กชันหรือคัตแรง (ล้ม, ประตูพัง, riser ก่อนคัตใหญ่) peak 0.3–0.55 ใส่ thud ต่ำซ้อนได้

## บรรยากาศพื้นหลัง (bed)

วางยาวตลอดฉาก loop ได้ ด้วย M.bed(...) ระดับ rms ≈ BED (0.0038, ≈ −40 dBFS) ใต้เสียงพากย์ เปลี่ยน bed ตรงคัตเปลี่ยนสถานที่ ครอสเฟด 0.2–0.3 วิ

| เสียง | ใช้ตอนไหน | เคยใช้ | take ที่ดีที่สุด | engine · วิ · score | takes |
|---|---|---|---|---|---|
| **air_drift** | ลมอ่อนข้างหน้าต่าง ฉากสูดอากาศ เช้าสงบ |  | ☁ `sounds/air_drift/air_drift_r1_audioldm2_ep3.wav` | sao · 3.0 ·  | 7 |
| **car_pass** | รถวิ่งผ่านเร็วหนึ่งคัน ฉากริมถนน/ข้ามถนน (วางทับ bed) | EP15 wide, EP6 cars | ☁ `sounds/car_pass/car_pass_r1_audioldm2_ep6.wav` | sao · 2.5 ·  | 5 |
| **cell_hum** | ทางเดินคุกคอนกรีต พัดลมระบายอากาศ น้ำหยด | EP10 bed box→guardsNet, EP7 bed cell18→prisonTop, EP9 bed darkCell→release | ☁ `sounds/cell_hum/cell_hum_r1_sao_ep10.wav` | sao · 6.0 ·  | 17 |
| **court_amb** | ห้องพิจารณาคดี เสียงพึมพำ กระดาษ เก้าอี้ลั่น (ตัวหลักของศาล) | EP10 bed court→box, EP8b bed court→vest, EP9 bed court→darkCell | `public/absurd-affiliate/ep2/sfx_sao/court_amb_r1.wav` | sao · 6.0 · 0.02 | 22 |
| **court_room** | ศาลรุ่นเก่า AudioLDM2 ใช้เมื่อ court_amb ไม่เข้า | EP6 bed courtIn→cellPush, EP7 bed court→cell18, EP8 bed court→vest | `public/absurd-affiliate/ep4/sfx_sao/court_room_r1.wav` | sao · 6.0 ·  | 11 |
| **crickets** | จิ้งหรีดกลางคืน นอกบ้าน/หน้าบ้านดึก | EP10 bed …→lastLight | `public/absurd-affiliate/ep1/sfx_sao/crickets_r1.wav` | sao · 10.0 ·  | 17 |
| **fan_hum** | พัดลมเปิดแรงสุด เสียงมอเตอร์+ใบพัด เป็น bed ในห้อง | EP20 fan, EP5 bed fan19→report | `public/absurd-cases/ep20/sfx_sao/fan_hum_r1.wav` | sao · 6.0 ·  | 7 |
| **fire_crackle** | เปลวไฟเล็กลุกนิ่งๆ มีเสียงแตกเปาะเบาๆ วางเป็นพื้นตลอดช่วงที่มีไฟในฉาก | EP17, EP20, EP25 door | ☁ `sounds/fire_crackle/fire_crackle_r1_sao.wav` | sao · 5.0 · 0.28 | 9 |
| **flood_hum** | สปอตไลต์ใหญ่กลางแจ้งหึ่ง วางหลังเปิดไฟส่องผู้ต้องหา | EP8b bed lights→interro | `public/absurd-cases/ep8/sfx_sao/flood_hum_r1.wav` | sao · 6.0 · 0.2 | 5 |
| **fridge_hum** | ตู้เย็นหึ่งในครัวมืด ฉากดึก | EP17, EP20 | ☁ `sounds/fridge_hum/fridge_hum_r1_audioldm2_ep3.wav` | sao · 6.0 ·  | 9 |
| **morning_birds** | นกร้องตอนเช้า หน้าบ้าน/หมู่บ้าน | EP12 bed …→court, EP9 bed …→interro, EP9 bed …→newMirror | `public/absurd-affiliate/ep1/sfx_sao/morning_birds_r1.wav` | sao · 8.0 ·  | 14 |
| **murmur** | เสียงพึมพำฝูงคน รุ่นเก่า (ศาล/ฝูงชน) | EP16 court, EP17 court, EP18 gavel, EP19, EP31 step | `public/absurd-affiliate/ep2/sfx_sao/murmur_r1.wav` | sao · 10.0 ·  | 11 |
| **night_kitchen** | ครัวเงียบตอนดึก จิ้งหรีดไกลๆ |  | `public/absurd-affiliate/ep1/sfx_sao/night_kitchen_r1.wav` | sao · 8.0 ·  | 6 |
| **night_quiet** | กลางคืนเงียบ รุ่นเก่า | EP10 bed …→interro | `public/absurd-affiliate/ep4/sfx_sao/night_quiet_r1.wav` | sao · 10.0 ·  | 20 |
| **noon_amb** | เที่ยงร้อนป้ายรถเมล์ จักจั่นดัง รถผ่าน (ตัวหลักของกลางวันร้อน) | EP8b bed vest→report | `public/absurd-affiliate/ep2/sfx_sao/noon_amb_r1.wav` | sao · 10.0 · 0.18 | 6 |
| **noon_cicadas** | จักจั่นเที่ยงร้อน รุ่น AudioLDM2 | EP8 bed sun→report | `public/absurd-cases/ep40/sfx_sao/noon_cicadas_r1.wav` | sao · 8.0 ·  | 5 |
| **outdoor_prison** | ลานโล่งหน้าอาคาร ลมเบา นกไกลๆ (หน้าคุก/หน้าสถานที่ราชการ) | EP10 bed release→jobHunt, EP6 bed prisonFront→notice, EP8 bed vest→sun, EP9 bed release→ringLive | ☁ `sounds/outdoor_prison/outdoor_prison_r1_sao_ep10.wav` | sao · 6.0 ·  | 13 |
| **prison_hall** | ทางเดินคุก รุ่นเก่า | EP10 bed guardsNet→release | ☁ `sounds/prison_hall/prison_hall_r1_sao_ep10.wav` | sao · 8.0 ·  | 18 |
| **room_hum** | ห้องสอบสวน ไฟนีออนหึ่ง รุ่น AudioLDM2 | EP10 bed interro→court, EP7 bed interro→court, EP8 bed interro→court, EP9 bed interro→court | ☁ `sounds/room_hum/room_hum_r1_sao_ep10.wav` | sao · 6.0 ·  | 13 |
| **room_tone** | ห้องสอบสวน ไฟนีออน+แอร์เบาๆ (ตัวหลักของห้องสอบสวน) | EP8b bed interro→court, EP9 bed ringLive→newMirror | `public/absurd-affiliate/ep1/sfx_sao/room_tone_r1.wav` | sao · 6.0 · 0.15 | 24 |
| **sea_waves** | ทะเลเปิดกลางคืน คลื่นเบาๆ กระทบแพ/ทุ่น (เสียงพื้นฉากกลางทะเล) |  | ☁ `sounds/sea_waves/sea_waves_r1_sao.wav` | sao · 8.0 · 0.21 | 5 |
| **seagulls** | นกนางนวลร้องเหนือทะเลตอนรุ่งเช้า คลื่นไกลๆ |  | ☁ `sounds/seagulls/seagulls_r1_sao.wav` | sao · 6.0 · 0.32 | 5 |
| **sleigh_bells** | กระดิ่งเลื่อนกรุ๊งกริ๊งต่อเนื่อง บรรยากาศขั้วโลก/คริสต์มาส (EP30) | EP36 flip, AFF EP4 door, AFF EP5 door | `public/absurd-affiliate/ep4/sfx_sao/sleigh_bells_r1.wav` | sao · 8.0 ·  | 3 |
| **traffic_bed** | ถนนใหญ่ 8 เลนกลางวัน รถผ่าน แตรไกล | EP6 bed …→cranes, EP8 bed …→interro | `public/absurd-cases/ep39/sfx_sao/traffic_bed_r1.wav` | sao · 8.0 ·  | 7 |
| **underwater_bed** | ใต้น้ำ น้ำไหลอู้ๆ ฟองเบาๆ 9.5 วิ (EP38 ตอนโคมฉายทะเล) |  | `public/absurd-cases/ep38/sfx_sao/underwater_bed_r1.wav` | sao · 9.5 ·  | 1 |
| **village_amb** | ถนนในหมู่บ้านไทยบ่ายแดดดี นกร้อง (ตัวหลักของฉากหมู่บ้าน) | EP10 bed jobHunt→lastLight, EP8b bed …→interro | `public/absurd-affiliate/ep3/sfx_sao/village_amb_r1.wav` | sao · 10.0 · 0.22 | 14 |
| **wind_gap** | ลมหวีดผ่านช่องแคบในตึกปูน หลอนๆ | EP11 noHands, EP40 gust, EP6 answer | ☁ `sounds/wind_gap/wind_gap_r1_audioldm2_ep6.wav` | sao · 3.0 ·  | 6 |
| **wind_gust** | ลมกระโชก รุ่นเก่า | EP13 bed …→haunted, EP23 turn, EP24 escape | ☁ `sounds/wind_gust/wind_gust_r1_sao_ep13.wav` | sao · 6.0 ·  | 6 |
| **wind_high** | ลมบนที่สูงเหนือเมือง โล่งๆ (ช็อตมุมสูง/บนฟ้า) | EP7 bed prisonTop→alert | ☁ `sounds/wind_high/wind_high_r1_audioldm2_ep7.wav` | sao · 8.0 ·  | 7 |
| **floodlight_hum** | สปอตไลต์หึ่ง รุ่น AudioLDM2 (ใช้ flood_hum ก่อน) | EP8 bed lights→interro | ☁ `sounds/floodlight_hum/floodlight_hum_r1_audioldm2_ep8.wav` | audioldm2 · 6.0 · 0.22 | 4 |
| **high_wind_rain** | ลมแรงฝนหนักในพายุ ฉากบนฟ้า/ในพายุ | EP7 bed chase→interro | ☁ `sounds/high_wind_rain/high_wind_rain_r1_audioldm2_ep7.wav` | audioldm2 · 8.0 · 0.24 | 4 |
| **night_street_rain** | ฝนตกบนถนนกลางคืน ล้อรถเปียกไกลๆ | EP7 bed throttle→chase | ☁ `sounds/night_street_rain/night_street_rain_r1_audioldm2_ep7.wav` | audioldm2 · 8.0 · 0.25 | 4 |
| **rain_window** | ฝนหนักกระทบหน้าต่างห้องนอน ฟ้าร้องไกล | EP7 bed …→throttle | ☁ `sounds/rain_window/rain_window_r1_audioldm2_ep7.wav` | audioldm2 · 8.0 · 0.32 | 4 |
| **shower_bed** | ฝักบัวเปิดในห้องน้ำเล็ก น้ำกระเซ็น | EP5 bed …→kick | ☁ `sounds/shower_bed/shower_bed_r1_audioldm2_ep5.wav` | audioldm2 · 8.0 · 0.34 | 4 |

## ท่าทางคน (เดิน หายใจ ไอ จาม)

spot ตรงเฟรมที่ตัวละครทำ ใส่ก่อนเหตุการณ์ 0.02–0.1 วิ peak 0.15–0.35 ฝีเท้าใช้ rms ต่ำ (~0.02) เพราะยาว

| เสียง | ใช้ตอนไหน | เคยใช้ | take ที่ดีที่สุด | engine · วิ · score | takes |
|---|---|---|---|---|---|
| **applause** | คนดูในหอประชุมปรบมือ (ต้อนรับ ปิดงาน) | EP18, AFF EP1 cheer | ☁ `sounds/applause/applause_r1_sao.wav` | sao · 4.0 · 0.33 | 8 |
| **breath_in** | สูดหายใจลึกทางจมูกแล้วผ่อน ฉากสูดอากาศ/ดมกลิ่น | EP18 wedding, EP19 trip, EP23, AFF EP1 out1, AFF EP2 drip, AFF EP3 notice, AFF EP4 lean, AFF EP5 lean | `public/absurd-affiliate/ep1/sfx_sao/breath_in_r1.wav` | sao · 3.0 ·  | 10 |
| **bush_rustle** | คนโผล่พรวดจากพุ่มไม้ ใบไม้กิ่งไม้กรอบแกรบ (affiliate EP3 สายลับซุ่ม) | AFF EP3 spies | `public/absurd-affiliate/ep3/sfx_sao/bush_rustle_r1.wav` | sao · 2.0 ·  | 3 |
| **can_open_gulp** | เปิดกระป๋องฟู่ แล้วกลืนอึกๆ (EP29) | EP29 grab | `public/absurd-cases/ep29/sfx_sao/can_open_gulp_r1.wav` | sao · 3.0 ·  | 3 |
| **cookie_break** | หักขนมกรอบนอกนุ่มในเป็นสองท่อน กร๊อบแล้วฉีกนุ่ม | EP34 crack | `public/absurd-cases/ep34/sfx_sao/cookie_break_r1.wav` | sao · 1.5 ·  | 4 |
| **cough** | คนแก่ไอสองทีกระแอม ช่วงเงียบในศาล/ห้องสอบสวนก่อนพูด | EP17 soot, EP23 window, EP23 dial, EP23 faint, EP35 cry, EP8b cough | ☁ `sounds/cough/cough_r1_sao_ep8.wav` | sao · 2.5 · 0.36 | 8 |
| **crowd_cheer** | ผู้ชายกลุ่มหนึ่งเฮดีใจ สั้นๆ ในห้อง | AFF EP4 cheer, AFF EP5 cheer | `public/absurd-affiliate/ep4/sfx_sao/crowd_cheer_r1.wav` | sao · 3.0 ·  | 5 |
| **crowd_gasp** | ฝูงคนอ้าปากค้าง สูดลมเฮือกพร้อมกัน (ตกใจทั้งเมือง) | EP19 blank, EP31 burst, EP35 eat, EP36 reveal, EP37 lean, EP40 lift, EP40 burst, EP41 stick, AFF EP1 reveal, AFF EP2 queue, AFF EP3 wire, AFF EP4 lid1, AFF EP5 lid1 | ☁ `sounds/crowd_gasp/crowd_gasp_r1_sao.wav` | sao · 2.0 · 0.16 | 19 |
| **crowd_heave** | คนหมู่มากออกแรงดึงพร้อมกัน ฮึบๆ (ชักเย่อ รุมดึง) | EP16 heave, EP36 rush, EP36 grab, EP41 dead | ☁ `sounds/crowd_heave/crowd_heave_r1_sao.wav` | sao · 3.0 · 0.14 | 7 |
| **crowd_scramble** | กลุ่มผู้ชายตะโกนแย่งของกันชุลมุน ไม่เป็นคำ | AFF EP2 grab | `public/absurd-affiliate/ep2/sfx_sao/crowd_scramble_r1.wav` | sao · 3.0 ·  | 3 |
| **crowd_wail** | ผู้ชายทั้งกลุ่มร้องไห้โฮพร้อมกัน | AFF EP1 again | `public/absurd-affiliate/ep1/sfx_sao/crowd_wail_r1.wav` | sao · 3.0 ·  | 5 |
| **crowd_yawn** | ฝูงคนหาวพร้อมกันทั้งเมือง (ทุกคนง่วงพร้อมกัน) |  | ☁ `sounds/crowd_yawn/crowd_yawn_r1_sao.wav` | sao · 4.0 · 0.11 | 4 |
| **crunch_bite** | กัดและเคี้ยวผักกรอบๆ หนึ่งคำ (ส้มตำ) ตอนตัวเอกกินคำแรก | EP17 dig, EP17 bite, EP17 bite2, EP32 | ☁ `sounds/crunch_bite/crunch_bite_r1_sao.wav` | sao · 1.5 · 0.36 | 6 |
| **flipflop_steps** | รองเท้าแตะเดินตบส้นแปะๆ บนทางเท้า (เดินเล่น ออกจากบ้าน) | EP12 | ☁ `sounds/flipflop_steps/flipflop_steps_r1_sao.wav` | sao · 4.0 · 0.29 | 5 |
| **guard_sing** | ผู้ชายร้องเพลงเสียงดังเพี้ยนๆ ในโถงคอนกรีต (ผู้คุมร้องเพลง คาราโอเกะ) | EP13 release | ☁ `sounds/guard_sing/guard_sing_r1_sao.wav` | sao · 4.0 · 0.23 | 5 |
| **knee_crack** | ข้อเข่าลั่นกึก ตอนนั่งยองๆ/ลุก (มุกคนแก่) | EP32 rise, EP6 knee | `public/absurd-cases/ep32/sfx_sao/knee_crack_r1.wav` | sao · 1.0 ·  | 5 |
| **man_sigh** | ผู้ชายถอนหายใจโล่งสบาย ตอนได้ลมเย็น/สบายตัว | AFF EP2 blow, AFF EP2 test, AFF EP2 mine | `public/absurd-affiliate/ep2/sfx_sao/man_sigh_r1.wav` | sao · 2.0 ·  | 3 |
| **man_sob** | ผู้ชายร้องไห้โฮแบบเวอร์ คนเดียว | AFF EP1 burst, AFF EP1 dab, AFF EP4 pity, AFF EP5 pity | `public/absurd-affiliate/ep1/sfx_sao/man_sob_r1.wav` | sao · 3.0 ·  | 6 |
| **mint_exhale** | หลายคนเป่าลมหายใจยาว โล่ง สดชื่น หลังแปรงฟัน (aff EP5: ปากเย็นทั้งแล็บ) |  | ☁ `sounds/mint_exhale/mint_exhale_r1_sao.wav` | sao · 2.5 ·  | 4 |
| **mosquito** | ยุงบินหึ่งใกล้หู ตัวเดียว | EP20, EP21 | `public/absurd-cases/ep20/sfx_sao/mosquito_r1.wav` | sao · 5.0 ·  | 5 |
| **newspaper_snap** | สะบัดหนังสือพิมพ์ลงพรึ่บ ตอนคนซุ่มอ่านหนังสือพิมพ์เผยตัว (affiliate EP3) | AFF EP3 spies | `public/absurd-affiliate/ep3/sfx_sao/newspaper_snap_r1.wav` | sao · 1.5 ·  | 3 |
| **panting** | หอบเหนื่อยหลังวิ่ง ตอนหนีหรือไล่จับ | EP41 chase, EP6 knee | `public/absurd-cases/ep41/sfx_sao/panting_r1.wav` | sao · 3.0 ·  | 5 |
| **scream_short** | ผู้หญิงกรี๊ดสั้นๆ ตกใจ (โดนผีหลอก) | EP13 boo, EP17, EP17 fire2, EP40 lift | ☁ `sounds/scream_short/scream_short_r1_sao.wav` | sao · 1.5 · 0.28 | 7 |
| **skin_scratch** | เล็บเกาผิว/เสื้อรัวๆ — คันไปทั้งตัว EP21 | EP21 plate2 | `public/absurd-cases/ep21/sfx_sao/skin_scratch_r1.wav` | sao · 3.0 ·  | 2 |
| **sniff** | สูดดมทางจมูก 2 ที ตอนได้กลิ่น | EP34 sniff, EP35 tears, EP35 cry, EP35 wipe, AFF EP1 lip, AFF EP1 calm, AFF EP4 pity, AFF EP5 pity | `public/absurd-affiliate/ep1/sfx_sao/sniff_r1.wav` | sao · 1.5 ·  | 8 |
| **snow_steps** | เดินบนหิมะ กรอบๆ ทีละก้าว (EP30) | EP30 land | `public/absurd-cases/ep30/sfx_sao/snow_steps_r1.wav` | sao · 3.0 ·  | 1 |
| **steps_road** | เดินช้าบนถนนยาง รองเท้าผ้าใบ ฉากเดินเล่นเปิดเรื่อง (loop ได้) | EP12 door, EP19 trip, EP27 walk, EP28 queue, EP29 cops, EP36 leave, EP41 dead, EP41 chase, EP8b | ☁ `sounds/steps_road/steps_road_r1_sao_ep8.wav` | sao · 5.0 · 0.24 | 12 |
| **steps_stop** | เดิน 3 ก้าวแล้วหยุด ตรงจังหวะชะงัก/สังเกตเห็นความผิดปกติ | EP8b stop | ☁ `sounds/steps_stop/steps_stop_r1_sao_ep8.wav` | sao · 2.0 · 0.13 | 6 |
| **street_steps** | เดินบนฟุตบาทแล้วหยุด รุ่น AudioLDM2 | EP31 step, EP8 | `public/absurd-cases/ep31/sfx_sao/street_steps_r1.wav` | sao · 3.0 ·  | 6 |
| **tired_steps** | ขึ้นบันไดปูนช้าๆ หอบ ตอนเดินขึ้นตึก/ไปรับโทษ | EP38 movein, EP6 stairsUp | `public/absurd-cases/ep23/sfx_sao/tired_steps_r1.wav` | sao · 4.0 ·  | 7 |
| **toothbrush** | แปรงฟันถูๆ เปียก ฟอง วนใต้ฉากแปรงฟันหน้ากระจก (EP9) | EP9 | ☁ `sounds/toothbrush/toothbrush_r1_sao.wav` | sao · 4.0 · 0.33 | 5 |
| **yawn** | คนหาวยาวๆ เสียงสูดลมแล้วครางออก (หาว ง่วง เบื่อ) |  | ☁ `sounds/yawn/yawn_r1_sao.wav` | sao · 3.5 · 0.16 | 4 |
| **sneeze** | จามดังหนึ่งที ฮัดชิ่ว |  | ☁ `sounds/sneeze/sneeze_v1_r1_audioldm2.wav` | audioldm2 ·  ·  | 6 |
| **throat_clear** | คนแก่กระแอม ก่อนผู้พิพากษา/เจ้าหน้าที่พูด | EP6 ahem | ☁ `sounds/throat_clear/throat_clear_r1_audioldm2_ep6.wav` | audioldm2 · 1.5 · 0.11 | 4 |

## ของใช้ในบ้าน / เรื่องธรรมดาตอนเปิดเรื่อง

ใช้ในช่วง 'ชายคนนี้ กำลัง…' ให้ฉากธรรมดาฟังดูจริง ก่อนเรื่องจะเพี้ยน peak 0.2–0.4

| เสียง | ใช้ตอนไหน | เคยใช้ | take ที่ดีที่สุด | engine · วิ · score | takes |
|---|---|---|---|---|---|
| **alarm_bell** | นาฬิกาปลุกกระดิ่งคู่ดังรัว (เปิดเรื่อง / ปลุก / สัญญาณเตือนแบบกลไก) | EP11, AFF EP3 | ☁ `sounds/alarm_bell/alarm_bell_r1_sao.wav` | sao · 5.0 · 0.44 | 6 |
| **box_lid_small** | เปิดฝากล่องกระดาษใบเล็ก (กล่องสุ่ม) ป๊อกเดียวเบาๆ | AFF EP4, AFF EP5 | `public/absurd-affiliate/ep4/sfx_sao/box_lid_small_r1.wav` | sao · 1.5 ·  | 5 |
| **breaker_clunk** | สับคัตเอาต์ ไฟดับ/ติดทั้งบ้าน |  | `public/absurd-cases/ep39/sfx_sao/breaker_clunk_r1.wav` | sao · 2.0 ·  | 3 |
| **carton_open** | เปิดฝาลังกระดาษลูกฟูกใบใหญ่ | AFF EP1 flaps | `public/absurd-affiliate/ep1/sfx_sao/carton_open_r1.wav` | sao · 2.0 ·  | 7 |
| **charm_jingle** | พวงกุญแจโดนยกขึ้นห้อย กริ๊งเบาๆ ครั้งเดียว | AFF EP4, AFF EP4 turn, AFF EP4 shake, AFF EP5, AFF EP5 turn, AFF EP5 shake | `public/absurd-affiliate/ep4/sfx_sao/charm_jingle_r1.wav` | sao · 1.5 ·  | 5 |
| **clock_tick** | นาฬิกาเดินติ๊กต็อก (ห้องเงียบ รอเวลา นับถอยหลัง เข็มวินาที) | EP11 ring, EP18 peel | ☁ `sounds/clock_tick/clock_tick_r1_sao.wav` | sao · 5.0 · 0.27 | 9 |
| **coin_insert** | หยอดเหรียญลงช่องตู้ เหรียญไหลกริ๊ก (EP29) | EP29 eat | `public/absurd-cases/ep29/sfx_sao/coin_insert_r1.wav` | sao · 1.5 ·  | 3 |
| **coin_scratch** | ขอบเหรียญขูดสติกเกอร์ขูด/สลากเป็นจังหวะสั้นๆ ถี่ๆ (EP36 การ์ดขูด) | EP36 | `public/absurd-cases/ep36/sfx_sao/coin_scratch_r1.wav` | sao · 3.0 ·  | 5 |
| **dish_wash** | ล้างจานเซรามิกในซิงก์ น้ำก๊อกไหล จานกระทบกัน (EP36) | EP36 rush | `public/absurd-cases/ep36/sfx_sao/dish_wash_r1.wav` | sao · 4.0 ·  | 5 |
| **domino_place** | วางโดมิโนตัวเดียวลงพื้นเบาๆ แก๊ก (ตั้งใจ ประณีต) | EP14 lastDomino, EP14 place, EP33, EP34 tagA, EP35 tip, EP36 deck, EP36 order | ☁ `sounds/domino_place/domino_place_r1_sao.wav` | sao · 1.0 · 0.22 | 9 |
| **door_creak** | ประตูไม้เปิดเอี๊ยดยาว มีเสียงลูกบิดกริ๊กก่อน (เปิดประตูบ้าน ห้อง ตู้) | EP12, EP13 haunted | ☁ `sounds/door_creak/door_creak_r1_sao.wav` | sao · 3.0 · 0.39 | 6 |
| **door_open** | เปิดประตูบ้านธรรมดา | EP32 door, AFF EP4 door, AFF EP5 door | `public/absurd-affiliate/ep4/sfx_sao/door_open_r1.wav` | sao · 2.0 ·  | 5 |
| **fan_gear** | เฟืองพัดลมตั้งโต๊ะส่ายดังกึกๆ ฉากพัดลม |  | `public/absurd-cases/ep40/sfx_sao/fan_gear_r1.wav` | sao · 2.5 ·  | 5 |
| **fan_motor** | มอเตอร์พัดลม รุ่นเก่า | EP23 fan, EP27 ex1, EP40 fan | `public/absurd-cases/ep23/sfx_sao/fan_motor_r1.wav` | sao · 8.0 ·  | 5 |
| **fan_winddown** | พัดลมค่อยๆ หยุดหมุน หลังถูกปิด/ยึด | EP21 stare | `public/absurd-cases/ep21/sfx_sao/fan_winddown_r1.wav` | sao · 4.0 ·  | 3 |
| **flicker** | หลอดไฟกะพริบ ช่วงเพี้ยน/ไฟจะดับ |  | `public/absurd-cases/ep39/sfx_sao/flicker_r1.wav` | sao · 10.0 ·  | 3 |
| **fridge_open** | เปิดตู้เย็น ขอบยางดูดป๊อก ไฟตู้เย็นติด | EP21 stare, EP25 door | `public/absurd-cases/ep20/sfx_sao/fridge_open_r1.wav` | sao · 2.0 ·  | 8 |
| **gas_ignite** | บิดลูกบิดเตาแก๊สปิคนิค: คลิกแล้วไฟติดฟึ่บ (EP35) ไม่มีเสียงฟู่ต่อ ต้องซ้อน synth | EP35 ignite | `public/absurd-cases/ep35/sfx_sao/gas_ignite_r1.wav` | sao · 2.5 ·  | 2 |
| **gift_lid** | เปิดฝากล่องของขวัญ กระดาษทิชชูกรอบแกรบ (EP30) | EP30 lid, EP37 want | `public/absurd-affiliate/ep4/sfx_sao/gift_lid_r1.wav` | sao · 2.0 ·  | 3 |
| **house_door** | เปิดประตูบ้านไม้: กดลูกบิดกริ๊ก แล้วบานพับเอี๊ยดเบาๆ (ออกจากบ้าน กลับบ้าน) |  | ☁ `sounds/house_door/house_door_r1_sao.wav` | sao · 3.0 · 0.32 | 5 |
| **jar_lid** | ปิดฝาโหลแก้วหมุนแน่น ตอนเก็บ 'หลักฐาน' ใส่โหล | EP13 jarIn, EP19 jar, EP19 lid, EP21 halfout | ☁ `sounds/jar_lid/jar_lid_r1_audioldm2_ep3.wav` | sao · 2.0 ·  | 8 |
| **key_turn** | ไขกุญแจบ้าน กลอนดีดกลับ | AFF EP4 turn, AFF EP5 turn | `public/absurd-affiliate/ep4/sfx_sao/key_turn_r1.wav` | sao · 1.5 ·  | 5 |
| **knock** | เคาะประตู ตำรวจมาเคาะ/มีคนมา | EP10 tower, EP38 knock | `public/absurd-affiliate/ep4/sfx_sao/knock_r1.wav` | sao · 1.5 ·  | 5 |
| **minifan_run** | พัดลมมือถือตัวจิ๋วกดเปิด รอบขึ้นเร็วแล้วเป่าลมต่อเนื่อง (affiliate EP2) | AFF EP2 | `public/absurd-affiliate/ep2/sfx_sao/minifan_run_r1.wav` | sao · 4.0 ·  | 3 |
| **mw_door** | ปิดประตูไมโครเวฟกลอนดังแกร๊ก | EP34 mwClose | `public/absurd-cases/ep34/sfx_sao/mw_door_r1.wav` | sao · 1.0 ·  | 4 |
| **mw_hum** | ไมโครเวฟทำงานหึ่ง จานหมุน (นับถอยหลังในเวฟ) | EP34 ding | `public/absurd-cases/ep34/sfx_sao/mw_hum_r1.wav` | sao · 4.0 ·  | 4 |
| **noodle_plop** | ก้อนบะหมี่หล่นลงน้ำเดือด จุ๋มเล็กๆ (EP35) | EP35 drop | `public/absurd-cases/ep35/sfx_sao/noodle_plop_r1.wav` | sao · 1.5 ·  | 2 |
| **paste_squeeze** | บีบยาสีฟัน/เจลออกจากหลอดลงแปรง เสียงแฉะสั้นๆ (aff EP5) |  | ☁ `sounds/paste_squeeze/paste_squeeze_r1_sao.wav` | sao · 2.0 ·  | 4 |
| **ring_click** | สวิตช์พลาสติกเปิดริงไลท์ คลิกแล้วฮัมเบาๆ | EP11 unhand, EP9 ring, AFF EP4 thread, AFF EP5 thread | ☁ `sounds/ring_click/ring_click_r1_sao.wav` | sao · 1.5 · 0.35 | 7 |
| **rocking_chair** | เก้าอี้โยกไม้ลั่นเอี๊ยดช้าๆ เป็นจังหวะ (ฉากเกษียณ บ้านเก่า กลางคืน) | EP13 retire | ☁ `sounds/rocking_chair/rocking_chair_r1_sao.wav` | sao · 4.0 · 0.39 | 5 |
| **scissors_snip** | กรรไกรใหญ่ตัดกระดาษหนาฉับเดียว (ตัดหนังสือ ตัดเอกสาร) |  | ☁ `sounds/scissors_snip/scissors_snip_r1_sao.wav` | sao · 1.2 · 0.26 | 4 |
| **tissue_pull** | ดึงทิชชู่ออกจากห่อหนึ่งแผ่น | AFF EP1 | `public/absurd-affiliate/ep1/sfx_sao/tissue_pull_r1.wav` | sao · 1.0 ·  | 5 |
| **usb_plug** | เสียบปลั๊ก USB คลิกเดียวสั้นๆ (EP38 เสียบโคมไฟ) | EP38, EP38 off, AFF EP3 plug | `public/absurd-affiliate/ep3/sfx_sao/usb_plug_r1.wav` | sao · 1.0 ·  | 2 |
| **washer_wash** | เครื่องซักผ้าฝาบนกำลังซัก น้ำกระฉอกเป็นจังหวะ (EP28) | EP28 | `public/absurd-cases/ep28/sfx_sao/washer_wash_r1.wav` | sao · 8.0 ·  | 3 |
| **water_boil** | น้ำเดือดในหม้อ ฟองปุดๆ ต่อเนื่อง (EP35 ต้มบะหมี่) วนเป็น bed ได้ | EP35 pour | `public/absurd-cases/ep35/sfx_sao/water_boil_r1.wav` | sao · 6.0 ·  | 2 |
| **gear_creak** | เฟืองลั่นเอี๊ยด ของเก่าขยับ |  | ☁ `sounds/gear_creak/gear_creak_v1_r1_audioldm2.wav` | audioldm2 ·  ·  | 2 |
| **light_switch** | กดสวิตช์ไฟบ้าน | EP8 lamp | ☁ `sounds/light_switch/light_switch_v1_r1_audioldm2.wav` | audioldm2 ·  ·  | 2 |
| **mouse_clicks** | คลิกเมาส์+พิมพ์คีย์บอร์ดรัว ฉากเล่นคอม | EP7 | ☁ `sounds/mouse_clicks/mouse_clicks_r1_audioldm2_ep7.wav` | audioldm2 · 3.0 · 0.37 | 4 |
| **vacuum_roar** | เครื่องดูดฝุ่นคำราม |  | ☁ `sounds/vacuum_roar/vacuum_roar_v1_r1_audioldm2.wav` | audioldm2 ·  ·  | 2 |
| **window_creak** | หน้าต่างลั่นเอี๊ยด รุ่นเก่า |  | ☁ `sounds/window_creak/window_creak_v1_r1_audioldm2.wav` | audioldm2 ·  ·  | 2 |
| **window_open** | ปลดกลอนหน้าต่างไม้เลื่อนเปิด |  | ☁ `sounds/window_open/window_open_r1_audioldm2_ep3.wav` | audioldm2 · 2.5 ·  | 4 |

## โทรศัพท์ / แจ้งเหตุ / อุปกรณ์

ช็อต MCU มือถือ: เสียงแตะจอตรงนิ้วแตะ, เสียงเตือนตอน UI เด้ง peak 0.15–0.3

| เสียง | ใช้ตอนไหน | เคยใช้ | take ที่ดีที่สุด | engine · วิ · score | takes |
|---|---|---|---|---|---|
| **dial_beeps** | ตัวเลขดิจิทัลวิ่ง/นับเร็วขึ้นเรื่อยๆ ตอนมิเตอร์พุ่ง | EP17 phoneUp, EP18 phoneUp, EP19 phoneUp, EP20 dial, EP20 dial2, EP21 dial, EP21 dial2, EP22 dial, EP23 dial, EP25 dial, EP26 dial, EP27 dial, EP31 phoneUp, EP33 phoneUp, EP34 phoneUp, EP35 phoneUp, EP36 phoneUp, EP37 phoneUp, EP38 phoneUp, EP7 dial, AFF EP1 phoneUp, AFF EP2 phoneUp, AFF EP3 phoneUp, AFF EP4 phoneUp, AFF EP5 phoneUp | `public/absurd-affiliate/ep1/sfx_sao/dial_beeps_r1.wav` | sao · 2.0 ·  | 29 |
| **phone_alert** | เสียงเตือนฉุกเฉินมือถือ ติ๊ดๆ ตอนแจ้งเตือนทั้งประเทศ/แอปแจ้ง | EP20 answer, EP21 answer, EP21 answer2, EP22 answer, EP23 answer, EP25 redial0, EP26, EP27 ring, EP31 views, EP7 alert | `public/absurd-cases/ep20/sfx_sao/phone_alert_r1.wav` | sao · 2.0 ·  | 12 |
| **phone_taps** | นิ้วแตะจอ 3 ทีแล้วเสียงรอสาย ตรงช็อตกดโทรแจ้งตำรวจ | EP10 oneBar, EP10 press, EP10 judgeType, EP11 press, EP12 press, EP13 press, EP14 press, EP15 press, EP16, EP16 press, EP20 hang, EP20 cut, EP21 retract, EP22 answer, EP31, EP32 phoneUp, EP33 phoneUp, EP34 phoneUp, EP34 tap, EP35 phoneUp, EP36 phoneUp, EP37 phoneUp, EP38 phoneUp, EP39 phoneUp, EP40 phoneUp, EP41 phoneUp, EP8b press, EP9 press, EP9 phone2, AFF EP1 phoneUp, AFF EP2 phoneUp, AFF EP3 phoneUp, AFF EP4 phoneUp, AFF EP5 phoneUp | `public/absurd-affiliate/ep1/sfx_sao/phone_taps_r1.wav` | sao · 2.0 · 0.21 | 31 |

## ตำรวจ / หน่วยพิเศษบุก / จับกุม

ไซเรนเข้าก่อนภาพตำรวจ 0.3–0.6 วิแล้ว loop ใต้ช็อตบุก (rms ต่ำ ~0.006), ฝีเท้า SWAT ตรงคัตเข้า, กุญแจมือตรงเฟรมใส่ (peak 0.4+) = จุดพีกของช่วงจับ

| เสียง | ใช้ตอนไหน | เคยใช้ | take ที่ดีที่สุด | engine · วิ · score | takes |
|---|---|---|---|---|---|
| **barrier_drop** | แผงกั้นถนนเหล็กวางกระแทกพื้น ฉากปิดล้อม | AFF EP2 barrier | `public/absurd-affiliate/ep2/sfx_sao/barrier_drop_r1.wav` | sao · 1.5 ·  | 3 |
| **cable_cinch** | สายแลน/สายยางพันรัดแน่น ตอนมัดเสาอากาศไขว้หลัง | EP10 lan, EP10 tie, AFF EP3 wire | ☁ `sounds/cable_cinch/cable_cinch_r1_sao.wav` | sao · 2.0 · 0.24 | 6 |
| **car_brake** | รถมาเบรกจอด ยางเอี๊ยดสั้นๆ แล้วเครื่องเดินเบา (รถตำรวจมาถึง) | EP15 charge, EP15 reach, EP17, EP19 cars, EP22 cars1, EP29 cops, EP31 busStop, EP40 halt, EP41 arrive, AFF EP2 brake | ☁ `sounds/car_brake/car_brake_r1_sao.wav` | sao · 2.5 · 0.15 | 14 |
| **car_door_open** | เปิดประตูรถแรงๆ ลมพัดเข้า ตอนตำรวจลงรถกลางพายุ | EP7 jump, AFF EP2 brake | `public/absurd-affiliate/ep2/sfx_sao/car_door_open_r1.wav` | sao · 1.5 ·  | 5 |
| **car_door_slam** | ปิดประตูรถแรงๆ ปึ้ง (ยัดผู้ต้องหาลงเบาะหลัง) | EP14 backseat, EP29 cops, EP41 ring | ☁ `sounds/car_door_slam/car_door_slam_r1_sao.wav` | sao · 1.5 · 0.4 | 7 |
| **cuff_click** | กุญแจมือล็อก รุ่นเก่า (ใช้ cuffs ก่อน) | EP13 jarIn, EP21 cuff, EP22 cuff, EP23 cuff, EP24 aircuff, EP25 cuff1, EP25 cuff2, EP26 cuff, EP31 row, EP33 lift, EP33 unlock, EP34 whole, EP36 cuff1, EP37 cuffL, EP41 c0, AFF EP1, AFF EP2 cuff, AFF EP2 bail | `public/absurd-affiliate/ep1/sfx_sao/cuff_click_r1.wav` | sao · 1.5 ·  | 20 |
| **cuffs** | กุญแจมือรูดล็อกกริ๊กๆ ตรงเฟรมใส่กุญแจมือ (พีกช่วงจับกุม) | EP14 cuff, EP15 cuff, EP16 cuff, EP17 cuff, EP18 cuff, EP19 cuff, EP29 cuffd, EP30 cuff, EP32 cuff, EP33 cuff, EP34 cuff, EP35 cuff, EP36 cuffAll, EP37 cuffL, EP38 cuff, EP39 cuffL, EP40 sealed, EP41 snap, EP8b cuff, EP9 cuff, AFF EP3 boss, AFF EP4 cuff, AFF EP5 cuff | `public/absurd-affiliate/ep3/sfx_sao/cuffs_r1.wav` | sao · 2.0 · 0.43 | 28 |
| **cuffs_drop** | กุญแจมือเหล็กตกถนน กระเด้งสองที (โยนของโลหะลงพื้น) | EP16 clat, EP22 slip2, EP33 unlock | ☁ `sounds/cuffs_drop/cuffs_drop_r1_sao.wav` | sao · 1.5 · 0.42 | 9 |
| **dog_pant** | สุนัขดมกลิ่นหอบแฮ่กๆ สลับสูดดม ตอนนั่งชี้ของกลาง | EP34 sit | `public/absurd-cases/ep34/sfx_sao/dog_pant_r1.wav` | sao · 3.0 ·  | 4 |
| **dog_paws** | สุนัขตำรวจหลายตัววิ่งกรูเข้าห้อง เล็บกระทบพื้นกระเบื้อง | EP34 door | `public/absurd-cases/ep34/sfx_sao/dog_paws_r1.wav` | sao · 3.0 ·  | 4 |
| **door_crash** | พังประตูไม้ล้มลงพื้น ตอนหน่วยบุกเข้าห้อง | EP31 burst, EP33 door, EP34 door, EP36 hatch, EP39 kick, EP5 kick | `public/absurd-cases/ep31/sfx_sao/door_crash_r1.wav` | sao · 2.5 ·  | 13 |
| **door_kick** | เตะประตูห้องนอนเปิดกระแทกผนัง ตอนหน่วยบุกเข้าห้อง (ในบ้าน) | EP10 door, EP11 door, EP33 door, EP34 door, EP37 kick, EP9 door, AFF EP1 kick | ☁ `sounds/door_kick/door_kick_r1_sao.wav` | sao · 2.5 · 0.29 | 11 |
| **engine_rev** | รถตำรวจหลายคันเร่งเครื่องพร้อมกัน ก่อนออกไล่ล่า | EP15 lift, EP31 night, EP40 doi, EP41 arrive, EP7 tyres | ☁ `sounds/engine_rev/engine_rev_r1_audioldm2_ep7.wav` | sao · 3.0 ·  | 8 |
| **flood_on** | สปอตไลต์เปิดทีละดวงดังปึก ตรงจังหวะไฟส่องผู้ต้องหา (ใส่ 2 ชั้นห่าง 0.2 วิ) | EP8b | `public/absurd-cases/ep31/sfx_sao/flood_on_r1.wav` | sao · 2.5 · 0.32 | 6 |
| **handcuffs** | กุญแจมือล็อก รุ่น AudioLDM2 (ใช้ cuffs ก่อน) | EP31 cuff, EP5, EP7 cuff, EP8 cuff | `public/absurd-affiliate/ep4/sfx_sao/handcuffs_r1.wav` | sao · 1.5 ·  | 14 |
| **heavy_boots** | รองเท้าบู๊ตหนักวิ่ง รุ่นเก่า | EP11 carry, EP13 cops, EP22 aim, EP23 walk0, EP23 night, EP32 door, EP32 ringUp, EP33 stomp, EP35 zone | `public/absurd-affiliate/ep4/sfx_sao/heavy_boots_r1.wav` | sao · 5.0 ·  | 13 |
| **mask_breath** | หายใจผ่านหน้ากากกันแก๊ส ฟู่ๆ หน่วยพิเศษชุดป้องกัน | EP21 clear, EP23, EP24, EP25, EP35 seal | `public/absurd-cases/ep21/sfx_sao/mask_breath_r1.wav` | sao · 3.0 ·  | 10 |
| **mask_cough** | ไอผ่านหน้ากากกันแก๊ส อู้อี้ (มุกกลิ่นแรง) | EP8 cough | `public/absurd-cases/ep23/sfx_sao/mask_cough_r1.wav` | sao · 2.0 ·  | 5 |
| **net_throw** | เหวี่ยงแห: วูบกว้างแล้วตะกั่วถ่วงตกกราว (EP38 ตำรวจน้ำเหวี่ยงแหใส่โลมาบนเพดาน) จังหวะตกคือยอดที่สอง หลัง 0.6 วิ | EP38 | `public/absurd-cases/ep38/sfx_sao/net_throw_r1.wav` | sao · 2.0 ·  | 1 |
| **plastic_bag** | ถุงดำพลาสติกสะบัดคลุมของ ดังกรอบแกรบ ตรงจังหวะคลุมถุง | EP23 wrap0, EP32, EP33, EP34, EP35, EP9 bag | ☁ `sounds/plastic_bag/plastic_bag_r1_sao.wav` | sao · 2.5 · 0.31 | 11 |
| **police_arrive** | รถตำรวจมาจอด รุ่นเก่า | EP22 cars0 | ☁ `sounds/police_arrive/police_arrive_r1_sao_ep13.wav` | sao · 6.0 ·  | 6 |
| **police_sirens** | ไซเรนตำรวจหลายคันบนถนนเมือง (กำลังมาก) | EP17 tongs, EP18, EP19, EP22, EP40 doi, EP41 brake, EP6 courtExt, EP7 interro, EP8 scrape | ☁ `sounds/police_sirens/police_sirens_r1_audioldm2_ep7.wav` | sao · 6.0 ·  | 15 |
| **police_whistle** | นกหวีดตำรวจจราจรเป่า (ตำรวจจราจรมาถึง สั่งหยุด เรียกรถ) | EP12 cop, EP16 army, EP26 run, EP28 frogs, EP29 cops, EP40 halt | ☁ `sounds/police_whistle/police_whistle_r1_sao.wav` | sao · 3.0 · 0.27 | 10 |
| **radio_squelch** | วิทยุสื่อสารตำรวจซ่า-แกร๊ก ก่อน/หลังสั่งการ | EP22 lookup, EP33 megaUp, EP36 aim, EP37 aim, EP39 kick, EP41 mega, AFF EP1 kick, AFF EP2 tape, AFF EP3 spies, AFF EP4 rush, AFF EP5 rush | `public/absurd-affiliate/ep1/sfx_sao/radio_squelch_r1.wav` | sao · 1.5 ·  | 13 |
| **rope_rappel** | เชือกโรยตัววิ่งผ่านห่วงเสียงซิปยาวแล้วกระแทก — หน่วยจู่โจมโรยตัวลงมา (EP36) | EP36 | `public/absurd-cases/ep36/sfx_sao/rope_rappel_r1.wav` | sao · 2.0 ·  | 5 |
| **siren** | ไซเรนตำรวจคันเดียวใกล้ๆ ถนนเงียบ เข้าก่อนภาพตำรวจ แล้ว loop ใต้ช็อตบุก | EP10 interro, EP11 interro, EP12 towed, EP13 mediate, EP14 interro, EP15 reach, EP16 army, EP38 marine, EP8b scrape, EP9 bag, AFF EP2 van | `public/absurd-affiliate/ep2/sfx_sao/siren_r1.wav` | sao · 7.0 · 0.34 | 16 |
| **spotlight_on** | สปอตไลต์สนามเปิดปึก+หึ่งไต่ รุ่น AudioLDM2 (ใช้ flood_on ก่อน) | EP22 spot, EP8 | `public/absurd-cases/ep22/sfx_sao/spotlight_on_r1.wav` | sao · 2.0 ·  | 5 |
| **suit_breath** | หายใจในชุดป้องกัน รุ่นเก่า | EP11 pliers, EP35 bag | ☁ `sounds/suit_breath/suit_breath_r1_sao_ep11.wav` | sao · 6.0 ·  | 4 |
| **swat_boots** | หน่วยบุกวิ่งเข้าห้อง บู๊ตหนัก อุปกรณ์กระทบ (ในอาคาร) | EP16 army, EP33 door, EP36 land, EP37 land, EP39 nogold, EP5 kick, EP8 swat | ☁ `sounds/swat_boots/swat_boots_r1_audioldm2_ep3.wav` | sao · 3.0 ·  | 16 |
| **swat_indoor** | หน่วยบุกวิ่งเข้าห้องเล็ก บู๊ตบนพื้นไม้ อุปกรณ์กระทบ (ในอาคาร) | EP10 door, EP11 door, EP34 door, EP35 seal, EP9 door, AFF EP3 boss, AFF EP4 rush, AFF EP5 rush | ☁ `sounds/swat_indoor/swat_indoor_r1_sao.wav` | sao · 3.0 · 0.06 | 12 |
| **swat_run** | หน่วยบุกวิ่งบนถนนยาง (กลางแจ้ง) ตรงคัตเข้าช็อต SWAT | EP26 run, EP31 burst, EP33 door, EP36 rush, EP37 land, EP39 kick, EP8b swat, AFF EP1 kick, AFF EP2 jump, AFF EP2 queue | `public/absurd-affiliate/ep1/sfx_sao/swat_run_r1.wav` | sao · 4.0 · 0.19 | 13 |
| **tape_unroll** | ดึงเทปกั้นพื้นที่ (เทปเหลือง) ตอนกั้นที่เกิดเหตุ | EP35 wrap0, AFF EP2 barrier | `public/absurd-affiliate/ep2/sfx_sao/tape_unroll_r1.wav` | sao · 2.0 ·  | 7 |
| **tow_winch** | รถยกกว้านสลิงยกของขึ้น (ลากรถ ยกผู้ต้องหาขึ้นรถยก) | EP12 hook, EP18 tow | ☁ `sounds/tow_winch/tow_winch_r1_sao.wav` | sao · 4.0 · 0.31 | 6 |
| **traffic_cones** | วางกรวยจราจรพลาสติกเร็วๆ ตอนปิดถนน | EP40 lift, EP6 cones | `public/absurd-cases/ep40/sfx_sao/traffic_cones_r1.wav` | sao · 2.0 ·  | 5 |
| **tyre_squeal** | ล้อหมุนฟรีเอี๊ยดบนถนนเปียก รถตำรวจออกตัว | EP15 turnL, EP17, EP19 cars, EP22 cars1, EP40 doi, EP41 arrive, EP7 tyres | ☁ `sounds/tyre_squeal/tyre_squeal_r1_audioldm2_ep7.wav` | sao · 2.0 ·  | 10 |
| **wheel_clamp** | ล็อกล้อเหล็กหนีบปิดดังแกร๊ง (ตำรวจจราจรล็อกล้อ ยึดของ) | EP12 clamp | ☁ `sounds/wheel_clamp/wheel_clamp_r1_sao.wav` | sao · 2.0 · 0.35 | 5 |
| **wire_coil** | คลี่ลวดหนามหีบเพลง เหล็กเสียดสี กรุ๊งกริ๊ง | EP18 wireDone | ☁ `sounds/wire_coil/wire_coil_r1_sao.wav` | sao · 3.0 · 0.3 | 5 |
| **car_door** | ประตูรถตำรวจเปิด-ปิดตอนมาถึง |  | ☁ `sounds/car_door/car_door_v1_r1_audioldm2.wav` | audioldm2 ·  ·  | 2 |
| **taser** | ปืนช็อตไฟฟ้าแปร๊บๆ ตอนจับกุมด้วยไฟฟ้า | EP5 tongs | ☁ `sounds/taser/taser_r1_audioldm2_ep5.wav` | audioldm2 · 3.0 · 0.29 | 4 |
| **zap_taser** | ปืนช็อต รุ่นเก่า |  | ☁ `sounds/zap_taser/zap_taser_v1_r1_audioldm2.wav` | audioldm2 ·  ·  | 2 |

## สถาบัน: ห้องสอบสวน ศาล เอกสาร

bed ห้อง + spot เด่นหนึ่งเสียงต่อช็อต (คลิกโคมไฟตอนเปิดไฟสอบสวน, ค้อนตอนตัดสิน peak ~0.6 = ดังสุดของคลิป, ตราปั๊มตรงเฟรมปั๊ม)

| เสียง | ใช้ตอนไหน | เคยใช้ | take ที่ดีที่สุด | engine · วิ · score | takes |
|---|---|---|---|---|---|
| **camera_shutter** | กล้องนักข่าวรัวชัตเตอร์พร้อมแฟลชในห้องแถลงข่าว (EP36) | EP36 flashA, EP36 flashB, EP37 flashA, EP37 flashB | `public/absurd-cases/ep36/sfx_sao/camera_shutter_r1.wav` | sao · 2.5 ·  | 6 |
| **conveyor_belt** | สายพานเครื่องเอกซเรย์/ด่านศุลกากร เริ่มเดินแล้ววิ่งต่อเนื่อง | AFF EP2 scan, AFF EP2 only | `public/absurd-affiliate/ep2/sfx_sao/conveyor_belt_r1.wav` | sao · 4.0 ·  | 2 |
| **gavel** | ค้อนผู้พิพากษาเคาะแท่น 2 ที ตรงคำตัดสิน (เสียงดังสุดของคลิป peak ~0.62) | EP10, EP11 gavel, EP12 gavel, EP13 gavel, EP14 gavel, EP15 gavel, EP17 gavel, EP18 gavel, EP19, EP28 gavel, EP30 gavel, EP33 gavel, EP35 gavel, EP37 gavel, EP39 gavel, EP8b gavel, EP9, AFF EP2 gavel, AFF EP4 gavel, AFF EP5 gavel | `public/absurd-affiliate/ep2/sfx_sao/gavel_r1.wav` | sao · 2.0 · 0.25 | 24 |
| **knife_chop** | มีดผ่าลงขนมกรอบถึงโต๊ะ ฉึก (ผ่าพิสูจน์ของกลาง) | EP34 | `public/absurd-cases/ep34/sfx_sao/knife_chop_r1.wav` | sao · 1.0 ·  | 5 |
| **lamp_click** | สวิตช์โคมไฟโต๊ะคลิกเดียว ตอนเปิดไฟส่องหน้าในห้องสอบสวน | EP11 interro, EP31 lineup, EP32 interro, EP35 pour, EP8b lamp, AFF EP3 boss | `public/absurd-affiliate/ep3/sfx_sao/lamp_click_r1.wav` | sao · 1.5 · 0.47 | 11 |
| **mic_feedback** | ไมค์หอนสั้นๆ ก่อนแถลงข่าว/ประกาศ | EP33 megaUp, EP41 mega, EP7 blast, AFF EP4 horn, AFF EP5 horn | `public/absurd-affiliate/ep4/sfx_sao/mic_feedback_r1.wav` | sao · 1.5 ·  | 7 |
| **noon_bell** | ระฆังตีเที่ยงหนึ่งครั้ง หางยาว บอกเวลา/เปลี่ยนช่วง | EP8 bell, EP8b bell | `public/absurd-cases/ep8/sfx_sao/noon_bell_r1.wav` | sao · 5.0 · 0.26 | 9 |
| **pen_scribble** | ปากกาลูกลื่นเขียนเร็วบนกระดาษแล้วขีดเส้นใต้ ตอนเจ้าหน้าที่จดบันทึก | EP15 cross, EP34 cal, EP37 ring, EP9 note, AFF EP4 sock, AFF EP5 sock | ☁ `sounds/pen_scribble/pen_scribble_r1_sao.wav` | sao · 3.0 · 0.36 | 9 |
| **pen_writing** | ปากกาเขียนบนกระดาษ จดบันทึกปากคำ | EP36 write | `public/absurd-cases/ep36/sfx_sao/pen_writing_r1.wav` | sao · 3.0 ·  | 3 |
| **rubber_stamp** | ตรายางปั๊มกระดาษตุ้บเดียว รุ่น AudioLDM2 (ใช้ stamp ก่อน) | EP11 stamp, EP13 cut, EP14 plate2, EP19, EP22 stamp, EP23 stamp, EP30 stamp, EP6 stamp, EP8 stamp, AFF EP1 board | `public/absurd-affiliate/ep1/sfx_sao/rubber_stamp_r1.wav` | sao · 1.0 ·  | 14 |
| **singing_bowl** | ขันสมาธิ/ระฆังเคาะครั้งเดียว หางยาว (วัด สำนักสมาธิ ความสงบ มุกปิดแบบนิ่ง) | EP11 | ☁ `sounds/singing_bowl/singing_bowl_r1_sao.wav` | sao · 5.0 · 0.25 | 5 |
| **stamp** | ตรายางปั๊มกระดาษบนโต๊ะไม้ตุ้บ ตรงเฟรมปั๊ม (อนุมัติ/ตัดสิน/ปิดคดี) | EP18 stamp, EP34 stamp, EP8b stamp, AFF EP2 bail, AFF EP3 stamp | `public/absurd-affiliate/ep2/sfx_sao/stamp_r1.wav` | sao · 1.5 · 0.15 | 11 |
| **table_slam** | ฝ่ามือตบโต๊ะเหล็กห้องสอบสวน ปังเดียว | EP10, EP11, EP15 table, EP17 interro, EP23 sign, EP36 slam, EP39 bang, EP9, AFF EP1 slam, AFF EP3 slap | ☁ `sounds/table_slam/table_slam_r1_sao.wav` | sao · 1.5 · 0.31 | 17 |
| **tongs_creak** | คีมเหล็กยาวบีบดังเอี๊ยด ตอนคีบ 'หลักฐาน' | EP11 pliers, EP11 unhand, EP17 grip, EP35 lift, EP5 grab | ☁ `sounds/tongs_creak/tongs_creak_r1_audioldm2_ep5.wav` | sao · 2.0 ·  | 7 |
| **wedding_bells** | ระฆังงานแต่งงานดังรัวอย่างมีความสุข | EP18 | ☁ `sounds/wedding_bells/wedding_bells_r1_sao.wav` | sao · 5.0 · 0.27 | 5 |
| **gavel_metal** | ค้อนเคาะราวเหล็ก ดังกริ๊ง ศาลกลางแจ้ง/ศาลแปลกที่ | EP6 gavel, EP8 gavel | ☁ `sounds/gavel_metal/gavel_metal_r1_audioldm2_ep6.wav` | audioldm2 · 1.5 · 0.12 | 4 |
| **hammer** | ตอกตะปู 2 ที ติดประกาศ/ปิดตาย |  | ☁ `sounds/hammer/hammer_r1_audioldm2_ep3.wav` | audioldm2 · 2.0 ·  | 4 |
| **hammer_nail** | ตอกตะปู รุ่นเก่า |  | ☁ `sounds/hammer_nail/hammer_nail_v1_r1_audioldm2.wav` | audioldm2 ·  ·  | 2 |

## คุก / บทลงโทษ

ประตูเหล็ก/ล็อกปิดตรงคัตเข้าคุก (peak 0.5–0.6), bed ทางเดินคุกเบาๆ, สัญญาณเตือนเมื่อมีหนี

| เสียง | ใช้ตอนไหน | เคยใช้ | take ที่ดีที่สุด | engine · วิ · score | takes |
|---|---|---|---|---|---|
| **bars_grip** | มือจับลูกกรงห้องขังแล้วเขย่าครั้งเดียว ดังกึงทุ้ม + สั่นสั้น (เปิดเรื่องในคุก; SA3 บน Mac) | EP20, EP21, EP21 stuck, EP22 pull, EP22 lodge, EP23 grab, EP23 peer, EP24 quake0, EP25 out24 | `public/absurd-cases/ep20/sfx_sao/bars_grip_r1.wav` | sao · 2.5 ·  | 6 |
| **beep** | กำไล EM ที่ข้อเท้าร้องสองที ตอนรับโทษคุมประพฤติ | EP8b em | `public/absurd-cases/ep35/sfx_sao/beep_r1.wav` | sao · 2.0 · 0.33 | 6 |
| **cell_door** | ประตูห้องขังเลื่อนปิดดังกึง ตรงคัตเข้าคุก | EP10 lidOpen, EP11 cellShut, EP12 cellShut, EP13 cellShut, EP14 cellShut, EP15 flip, EP16 cell, EP17 fridge, EP19 cell, EP28, EP29, EP30 job, EP38 shut, EP5 clang, EP7 cellDoor, EP9 darkCell, EP9 release | ☁ `sounds/cell_door/cell_door_r1_sao_ep9.wav` | sao · 2.5 ·  | 24 |
| **chain_rattle** | โซ่เหล็กลากตึง ตอนพันธนาการเกินเหตุ | EP12 hook, EP15 interro, EP20 turn, EP26 cut, EP27 strain, EP28 lift, EP28 cuff, EP29 cuffm, EP29 cuffd, EP32 ringUp, EP34 whole, EP35 labDrop, EP39 cuffR, EP40 sealed, EP41 c1, EP6 chain, AFF EP4 cuff, AFF EP4 forgot, AFF EP5 cuff, AFF EP5 forgot | `public/absurd-affiliate/ep4/sfx_sao/chain_rattle_r1.wav` | sao · 2.5 ·  | 18 |
| **concrete_bars** | ก้อนปูนกระแทกลูกกรง ตอนขังของแปลกๆ (เสา/ก้อนปูน) | EP6 | `public/absurd-cases/ep24/sfx_sao/concrete_bars_r1.wav` | sao · 2.0 ·  | 5 |
| **giant_lock** | แม่กุญแจยักษ์ล็อกดังกึงก้อง ปิดท้ายการขัง | EP11 gate, EP12 gate, EP13 gate, EP28 cuff, EP29 cuffm, EP32 ring, EP6 cuff | ☁ `sounds/giant_lock/giant_lock_r1_audioldm2_ep6.wav` | sao · 2.5 ·  | 11 |
| **keys** | พวงกุญแจกรุ๊งกริ๊ง ผู้คุมเปิดห้องขัง | EP23 lead, EP33 unlock, EP38, EP41 key | `public/absurd-affiliate/ep4/sfx_sao/keys_r1.wav` | sao · 2.0 ·  | 8 |
| **steel_lid_slam** | ฝากล่องเหล็กกระแทกปิด+แม่กุญแจล็อก ตอนขังของในกล่อง | EP10 boxShut, EP17 fridge | ☁ `sounds/steel_lid_slam/steel_lid_slam_r1_sao.wav` | sao · 2.0 · 0.37 | 6 |
| **vest** | สวมเสื้อกั๊กสะท้อนแสง ผ้า+ตีนตุ๊กแก ตอนเริ่มบริการสังคม | EP8b vest | `public/absurd-cases/ep8/sfx_sao/vest_r1.wav` | sao · 2.0 · 0.13 | 5 |
| **broom_sweep** | กวาดพื้นถนน ฉากทำงานบริการสังคม | EP8 vest | ☁ `sounds/broom_sweep/broom_sweep_r1_audioldm2_ep8.wav` | audioldm2 · 3.0 · 0.21 | 4 |
| **prison_alarm** | สัญญาณเตือนนักโทษหนีในทางเดินคุก | EP5 report | ☁ `sounds/prison_alarm/prison_alarm_r1_audioldm2_ep5.wav` | audioldm2 · 6.0 · 0.16 | 4 |
| **prison_siren** | ไซเรนคุก รุ่นเก่า |  | ☁ `sounds/prison_siren/prison_siren_v1_r1_audioldm2.wav` | audioldm2 ·  ·  | 2 |

## มุกการ์ตูน / ยาง / ของย้วย

เสียงของคำตอบหรือสิ่งที่ผิดธรรมชาติ (เงา ยาง สบู่) ใส่ตรงเฟรมขยับ peak 0.18–0.38; ซ้ำ 2–3 ครั้งห่าง 0.3 วิได้; อย่าใช้เพลง

| เสียง | ใช้ตอนไหน | เคยใช้ | take ที่ดีที่สุด | engine · วิ · score | takes |
|---|---|---|---|---|---|
| **bubble_pop** | ฟองสบู่แตกเบาๆ ฉากห้องน้ำ/สบู่ | EP21 bubbles, EP22, EP5 pop | ☁ `sounds/bubble_pop/bubble_pop_r1_audioldm2_ep5.wav` | sao · 1.5 ·  | 8 |
| **dejavu_shimmer** | ประกายวิ้งเบาๆ ไต่ขึ้นแล้วจาง ตอนเดจาวูโผล่หรือร่างเงาซ้อนแยกตัว (EP19) | EP19, EP24 lift, EP25 orbit0, EP26 fireout, EP38, EP38 bloom | ☁ `sounds/dejavu_shimmer/dejavu_shimmer_r1_sao.wav` | sao · 3.0 · 0.31 | 8 |
| **foam_fizz** | ฟองโฟมฟู่ซ่า ตอนฟองสบู่เยอะผิดปกติ | EP21 touch, EP22, EP22 rub0, EP5 report | `public/absurd-cases/ep21/sfx_sao/foam_fizz_r1.wav` | sao · 6.0 ·  | 7 |
| **fold** | พับแผ่นยางหนาครึ่ง ตบแปะ ตอนพับผู้ต้องหาที่แบน (เงา ผ้า) | EP19 cell, EP20 paper, EP23 mask, EP8b fold | ☁ `sounds/fold/fold_r1_sao_ep8.wav` | sao · 2.0 · 0.23 | 8 |
| **ghost_moan** | ผีครางวู้ว ก้องในบ้านร้าง (บ้านผีสิง ผีหลอก) | EP13 boo | ☁ `sounds/ghost_moan/ghost_moan_r1_sao.wav` | sao · 3.0 · 0.39 | 5 |
| **paper_tear** | ฉีกแผ่นปฏิทินออกจากเล่ม แควก แล้วกระดาษพลิ้ว | EP18 peel, EP22 slap, EP30 give, EP32 tear, EP33 peek, EP35 tear, EP40 again | ☁ `sounds/paper_tear/paper_tear_r1_sao.wav` | sao · 1.5 · 0.38 | 12 |
| **paper_unroll** | ม้วนกระดาษยาวคลี่กลิ้งไปบนพื้น (EP30 บัญชีเด็กดื้อ) | EP30 unroll, EP33 roll1, AFF EP1 bill, AFF EP2 scan, AFF EP2 rise, AFF EP3 form, AFF EP4 seal, AFF EP5 seal | `public/absurd-affiliate/ep1/sfx_sao/paper_unroll_r1.wav` | sao · 2.0 ·  | 7 |
| **peel** | ลอกแผ่นยางเหนียวขึ้นจากถนน ดังแคว๊ก ตอนลอกเงา/สติกเกอร์/ของติดพื้น | EP27 slide, EP36 peel, EP8b peel | `public/absurd-cases/ep27/sfx_sao/peel_r1.wav` | sao · 3.0 · 0.26 | 8 |
| **rubber_flap** | แผ่นยางเปียกตบพื้นแปะๆ ตอนของแบนขยับ | EP21 slide, EP22 pull, EP28 pull, EP35 swell, EP36 press, EP36 paste, EP40 sealed, EP8 | `public/absurd-cases/ep21/sfx_sao/rubber_flap_r1.wav` | sao · 2.0 ·  | 10 |
| **rubber_shrink** | ลูกโป่งหดเร็วฟึ่บ ตอนของหด/คำตอบเป็นเสียงยาง | EP21 flat0, EP8 answer | `public/absurd-cases/ep21/sfx_sao/rubber_shrink_r1.wav` | sao · 1.0 ·  | 5 |
| **sheet_fold** | พับแผ่นยาง รุ่นแรก (ใช้ fold ก่อน) | EP11 bow, EP21 flatB, EP22 rub0, EP24 drop, EP8 fold, AFF EP1 | `public/absurd-affiliate/ep1/sfx_sao/sheet_fold_r1.wav` | sao · 1.5 ·  | 12 |
| **shrink** | เสียงยางบีบเอี๊ยดสั้นๆ ใช้เป็น 'คำตอบ' ของผู้ต้องหาที่พูดไม่ได้ (ดังกว่าพากย์ +4 dB) | EP8b | `public/absurd-cases/ep8/sfx_sao/shrink_r1.wav` | sao · 1.5 · 0.27 | 5 |
| **sizzle** | ฉ่าสั้นๆ ของโดนกระทะร้อน (มุกหน้าไหม้/แดดเผา) | EP17, EP17 melted, EP26, EP27, EP35 sauce, EP35 pour, EP35 bite, EP8 burn | ☁ `sounds/sizzle/sizzle_r1_audioldm2_ep8.wav` | sao · 1.5 ·  | 8 |
| **smell_puff** | ปล่อยแก๊สฟู่ทุ้มๆ ตอนกลิ่นปล่อยออกมา | EP22 stink, EP23 stink, EP23 puff, EP8 court | `public/absurd-cases/ep22/sfx_sao/smell_puff_r1.wav` | sao · 2.0 ·  | 7 |
| **soap_scrub** | ถูสบู่บนผิวเอี๊ยดๆ ฉากอาบน้ำ | EP22, EP5 slip | `public/absurd-cases/ep22/sfx_sao/soap_scrub_r1.wav` | sao · 3.0 ·  | 5 |
| **soap_slip** | สบู่ลื่นหลุดมือไถลบนกระเบื้อง | EP21 touch, EP22 slip, EP22 grab, EP22 slip2, EP5 slip | `public/absurd-cases/ep21/sfx_sao/soap_slip_r1.wav` | sao · 1.5 ·  | 6 |
| **squash** | ยางเปียกบี้ไถลบนพื้น ตอนของแบนถูกเหยียบ/หนี | EP21 stuck, EP21 grip, EP22 stamp, EP22 lodge, EP22 grab, EP23 puff, EP35 sauce, EP35 pour, EP35 bite, EP35 squeeze, EP8b squash | `public/absurd-cases/ep21/sfx_sao/squash_r1.wav` | sao · 2.0 · 0.24 | 9 |
| **tape_peel** | ลอกเทปเหนียวยาวขึ้นจากพื้นปูน แคว๊กยาว | EP35 tape, EP36, EP8 swat, EP8 scrape, EP8 peel | `public/absurd-cases/ep33/sfx_sao/tape_peel_r1.wav` | sao · 2.5 ·  | 7 |
| **trombone_down** | ทรอมโบนไหลลงวาวาว ปิดมุกแป้ก (ใช้น้อย — ไม่ใช่เพลง แต่ระวังให้ดูถูก) | EP26 land, EP30 coal, EP35 end, EP36 inspRead, EP37 sigh, EP8 squash | `public/absurd-cases/ep21/sfx_sao/trombone_down_r1.wav` | sao · 2.0 ·  | 12 |
| **trowel_scrape** | เกรียงเหล็กขูดถนนแรงๆ ตอนขูดเงา/ของติดพื้น | EP8b scrape | `public/absurd-cases/ep8/sfx_sao/trowel_scrape_r1.wav` | sao · 3.0 · 0.38 | 5 |
| **gavel_rubber** | ค้อนยางทุบโต๊ะดังตุ้บ ตอนค้อนกลายเป็นของนิ่ม (มุก) | EP7 gavel | ☁ `sounds/gavel_rubber/gavel_rubber_r1_audioldm2_ep7.wav` | audioldm2 · 1.0 · 0.08 | 4 |
| **guard_slip** | ผู้คุมลื่นล้มหงาย (มุกพื้นเปียก/สบู่) | EP5 guardSlip | ☁ `sounds/guard_slip/guard_slip_r1_audioldm2_ep5.wav` | audioldm2 · 2.0 · 0.07 | 4 |
| **slip_falls** | หลายคนลื่นล้มต่อกันเป็นทอดๆ | EP5 slip0 | ☁ `sounds/slip_falls/slip_falls_r1_audioldm2_ep5.wav` | audioldm2 · 3.0 · 0.08 | 4 |

## เหตุใหญ่ / ภัย / ไฟฟ้า / ยานพาหนะ

ใช้ตอนเรื่องบานปลาย (ฮ.บิน, รถทหาร, ฟ้าผ่า, ไฟช็อต) วางเป็น bed สั้นหรือ spot ใหญ่ peak 0.4–0.6 ลดลงใต้คำพากย์

| เสียง | ใช้ตอนไหน | เคยใช้ | take ที่ดีที่สุด | engine · วิ · score | takes |
|---|---|---|---|---|---|
| **army_trucks** | รถทหารหลายคันติดเครื่องรอ ตอนรัฐส่งกำลังใหญ่เกินเหตุ | EP17, EP6 bed cranes→courtExt, EP6 cranes | ☁ `sounds/army_trucks/army_trucks_r1_audioldm2_ep6.wav` | sao · 6.0 ·  | 5 |
| **boat_fleet** | กองเรือตำรวจน้ำหลายลำแล่นผ่านเร็ว เครื่องยนต์คำราม น้ำแตกฟอง | EP18 hundred, EP38 marine | ☁ `sounds/boat_fleet/boat_fleet_r1_sao.wav` | sao · 5.0 · 0.16 | 6 |
| **earth_burst** | พื้นถนนแตกระเบิด ของใหญ่หลุดขึ้นจากดิน เศษหินดินกระจาย | EP16 pop | ☁ `sounds/earth_burst/earth_burst_r1_sao.wav` | sao · 2.5 · 0.33 | 5 |
| **earthquake_rumble** | แผ่นดินไหวเขย่าบ้าน เสียงครืนต่ำ ของสั่นกระทบ (ภัยพิบัติ / ผู้ต้องหาสั่น) | EP14 charge, EP14 court, EP14 wobble, EP16 heave, EP20 earth, EP24 quake0 | ☁ `sounds/earthquake_rumble/earthquake_rumble_r1_sao.wav` | sao · 4.0 · 0.27 | 8 |
| **electric_buzz** | ไฟฟ้าซ่าต่อเนื่อง ของเสียบปลั๊กเพี้ยน | EP10 tower | ☁ `sounds/electric_buzz/electric_buzz_r1_sao_ep10.wav` | sao · 3.0 ·  | 3 |
| **electric_pop** | เครื่องใช้ไฟฟ้าลัดวงจรดังป๊อก ควันขึ้น | EP11 pull, EP7 routerBoom | ☁ `sounds/electric_pop/electric_pop_r1_audioldm2_ep7.wav` | sao · 2.0 ·  | 5 |
| **fire_hose** | สายดับเพลิงหลายสายฉีดน้ำแรงดันสูงกระแทกพื้น น้ำกระจาย ตอนรถดับเพลิงฉีด | EP17, EP18 stamp | ☁ `sounds/fire_hose/fire_hose_r1_sao.wav` | sao · 4.0 · 0.18 | 6 |
| **fire_whoosh** | ไฟลุกพรึ่บขึ้นทันที แล้วลุกค้าง ใช้ตรงจังหวะไฟติด/ไฟกลับมาลุก | EP17, EP26 flare, EP27 ld0 | ☁ `sounds/fire_whoosh/fire_whoosh_r1_sao.wav` | sao · 2.0 · 0.29 | 6 |
| **fogger** | เครื่องพ่นหมอกควันไล่ยุง (two-stroke หึ่งๆ + ฟู่) — ผู้คุมพ่นหมอกทั้งแดน EP21; ซ้อน noise hiss ให้ต่อเนื่อง | EP21, EP26 out | `public/absurd-cases/ep21/sfx_sao/fogger_r1.wav` | sao · 5.0 ·  | 3 |
| **heli_hover** | เฮลิคอปเตอร์ลอยเหนือหัว ใบพัดตึกๆ ตอนกำลังใหญ่เกินเหตุ | EP6 lanes | `public/absurd-cases/ep25/sfx_sao/heli_hover_r1.wav` | sao · 6.0 ·  | 5 |
| **jet_takeoff** | เครื่องเจ็ตขึ้นบิน เสียงพุ่ง ตอนของพุ่งขึ้นฟ้า | EP30 launch, EP30 turn, EP7 liftoff | ☁ `sounds/jet_takeoff/jet_takeoff_r1_audioldm2_ep7.wav` | sao · 4.0 ·  | 6 |
| **mic_blast** | ไมค์โดนไฟระเบิดดังปัง แล้วซ่า | EP7 zap | `public/absurd-cases/ep33/sfx_sao/mic_blast_r1.wav` | sao · 2.5 ·  | 5 |
| **mosquito_swarm** | ฝูงยุงมหาศาลหวีดหึ่ง ตอนยุงยกพวกมา | EP21, EP6 notice | `public/absurd-cases/ep21/sfx_sao/mosquito_swarm_r1.wav` | sao · 6.0 ·  | 5 |
| **rocket_liftoff** | เครื่องยนต์เจ็ต/จรวดจุดติดแล้วพุ่งขึ้นฟ้า (รถตำรวจบินขึ้น ยานออกตัว) | EP14 space, EP15 space, EP15 reach, EP15 interro | ☁ `sounds/rocket_liftoff/rocket_liftoff_r1_sao.wav` | sao · 3.0 · 0.08 | 7 |
| **rope_strain** | เชือกเส้นใหญ่ตึงเอี๊ยดบนรอก ตอนชักเย่อ/ดึงของหนัก | EP16 heave | ☁ `sounds/rope_strain/rope_strain_r1_sao.wav` | sao · 3.0 · 0.35 | 5 |
| **stampede** | ฝูงคน/สัตว์วิ่งกรู รุ่นเก่า | EP36 rush | `public/absurd-cases/ep36/sfx_sao/stampede_r1.wav` | sao · 4.0 ·  | 3 |
| **swarm** | ฝูงแมลงหึ่ง รุ่นเก่า | EP21 | `public/absurd-cases/ep21/sfx_sao/swarm_r1.wav` | sao · 10.0 ·  | 3 |
| **truck_away** | รถกระบะออกตัวขับออกไปไกล (รถยกลากออกไป รถตำรวจพาตัวไป) | EP12 lift, EP12 vanGo | ☁ `sounds/truck_away/truck_away_r1_sao.wav` | sao · 4.0 · 0.19 | 5 |
| **vending_rattle** | เขย่าตู้กดน้ำ ตู้โยกกระแทก กระป๋องข้างในกระทบกัน (EP29; ซ้อน thud synth) | EP29 drop | `public/absurd-cases/ep29/sfx_sao/vending_rattle_r1.wav` | sao · 3.0 ·  | 3 |
| **washer_spin** | เครื่องซักผ้าเข้าโหมดปั่น เสียงหวีดไต่ขึ้น ตัวเครื่องสั่นกระแทก (EP28) | EP28 land | `public/absurd-cases/ep28/sfx_sao/washer_spin_r1.wav` | sao · 5.0 ·  | 3 |
| **wind_blast** | ลมพายุพัดแรงแบบทอร์นาโด | EP40, EP7 blow, EP8 busStop | `public/absurd-cases/ep40/sfx_sao/wind_blast_r1.wav` | sao · 3.0 ·  | 5 |
| **crane_lift** | เครนยกของหนัก ตอนต้องยกผู้ต้องหาที่เป็นวัตถุใหญ่ | EP6 lift | ☁ `sounds/crane_lift/crane_lift_r1_audioldm2_ep6.wav` | audioldm2 · 4.0 · 0.12 | 4 |
| **electric_crackle** | ไฟแรงสูงแลบเป็นสาย ตอนของเริ่มมีพลังผิดปกติ | EP7 phone | ☁ `sounds/electric_crackle/electric_crackle_r1_audioldm2_ep7.wav` | audioldm2 · 4.0 · 0.24 | 4 |
| **electric_zip** | ไฟวิ่งปรี๊ดไปตามราวเหล็ก/ลูกกรง | EP7 barJump | ☁ `sounds/electric_zip/electric_zip_r1_audioldm2_ep7.wav` | audioldm2 · 1.5 · 0.2 | 4 |
| **fan_spinup** | พัดลมหมุนเร็วขึ้นจนกรีดเหมือนเครื่องเจ็ต ตอนของธรรมดาบานปลาย | EP7 blow | ☁ `sounds/fan_spinup/fan_spinup_r1_audioldm2_ep7.wav` | audioldm2 · 4.0 · 0.15 | 4 |
| **glass_burst** | หน้าต่างปะทะพายุ กระจกสั่น ลมพุ่งเข้า | EP7 strike | ☁ `sounds/glass_burst/glass_burst_r1_audioldm2_ep7.wav` | audioldm2 · 2.0 · 0.05 | 4 |
| **helicopter** | เฮลิคอปเตอร์ รุ่นเก่า |  | ☁ `sounds/helicopter/helicopter_v1_r1_audioldm2.wav` | audioldm2 ·  ·  | 2 |
| **national_alarm** | ไซเรนเตือนภัยทั้งเมืองหวอยาวไกลๆ ตอนเรื่องเล็กกลายเป็นวิกฤตชาติ | EP7 prisonTop | ☁ `sounds/national_alarm/national_alarm_r1_audioldm2_ep7.wav` | audioldm2 · 8.0 · 0.38 | 4 |
| **power_spark** | ไฟช็อตสปาร์ก รุ่นเก่า |  | ☁ `sounds/power_spark/power_spark_v1_r1_audioldm2.wav` | audioldm2 ·  ·  | 2 |
| **saw_concrete** | เลื่อยวงเดือนตัดเสาปูนกรีดหวีด ตอนตัดผู้ต้องหาที่ติดอยู่กับที่ | EP6 cuffs | ☁ `sounds/saw_concrete/saw_concrete_r1_audioldm2_ep6.wav` | audioldm2 · 4.0 · 0.22 | 4 |
| **thunder_close** | ฟ้าผ่าใกล้มาก เปรี้ยงแล้วครืน | EP7 strike, EP7 carHit | ☁ `sounds/thunder_close/thunder_close_r1_audioldm2_ep7.wav` | audioldm2 · 4.0 · 0.3 | 4 |
| **zap_arc** | ไฟอาร์กแลบ รุ่นเก่า |  | ☁ `sounds/zap_arc/zap_arc_v1_r1_audioldm2.wav` | audioldm2 ·  ·  | 2 |
| **zap_shock** | ไฟช็อตคน รุ่นเก่า |  | ☁ `sounds/zap_shock/zap_shock_v1_r1_audioldm2.wav` | audioldm2 ·  ·  | 2 |

## กระแทก / ทรานซิชัน / ล้ม

ปิดท้ายแอ็กชันหรือคัตแรง (ล้ม, ประตูพัง, riser ก่อนคัตใหญ่) peak 0.3–0.55 ใส่ thud ต่ำซ้อนได้

| เสียง | ใช้ตอนไหน | เคยใช้ | take ที่ดีที่สุด | engine · วิ · score | takes |
|---|---|---|---|---|---|
| **baton_wood** | กระบองฟาดกรอบไม้ ป๊อกๆ ไม่มีแก้วแตก ตอนรุมตีของ (EP9 ตีกระจก) | EP9 | ☁ `sounds/baton_wood/baton_wood_r1_sao.wav` | sao · 2.0 · 0.33 | 5 |
| **body_fall** | คนล้มหงายลงพื้นแข็ง (ผู้ต้องหาหมดสติ ช็อก) | EP12 fall, EP16 pop, EP23 faint, EP26 land, EP27 ld4, EP28 fling, EP9 reel | ☁ `sounds/body_fall/body_fall_r1_sao_ep9.wav` | sao · 2.0 ·  | 15 |
| **boom_hit** | ตูมหนักๆ ตรงคัตใหญ่ / เปิดเผยข้อหา (EP1 รุ่นเก่า) | EP31 burst, EP32 ring, EP33 stomp, EP33 gavel, EP34 cut2, EP34 stamp, EP35 swell, EP35 cuff, EP35 lvl, EP35 gavel, EP36 slam, EP36 land, EP36 reveal, EP37 kick, EP37 land, EP37 gavel, EP38, EP39, EP40, EP41, AFF EP1, AFF EP2, AFF EP3, AFF EP4, AFF EP5 | `public/absurd-affiliate/ep1/sfx_sao/boom_hit_r1.wav` | sao · 3.0 ·  | 18 |
| **brick_smash** | ค้อนปอนด์ทุบกำแพงอิฐ อิฐแตกร่วง ตอนตำรวจทุบห้อง | EP13 hit1, EP13 rubble, EP24 collapse, EP38 burst | ☁ `sounds/brick_smash/brick_smash_r1_sao.wav` | sao · 2.0 · 0.44 | 7 |
| **can_drop** | กระป๋องตกลงถาดตู้กดน้ำ ตึง (EP29) | EP29 drop | `public/absurd-cases/ep29/sfx_sao/can_drop_r1.wav` | sao · 1.5 ·  | 3 |
| **domino_cascade** | โดมิโนหลายร้อยตัวล้มพร้อมกันบนพื้นไม้ กริ๊กๆ รัว | EP14 quake, EP14 wobble | ☁ `sounds/domino_cascade/domino_cascade_r1_sao.wav` | sao · 3.0 · 0.25 | 5 |
| **glass_hit** | กระทบกระจก รุ่นเก่า | EP39 kick | `public/absurd-cases/ep39/sfx_sao/glass_hit_r1.wav` | sao · 1.5 ·  | 3 |
| **hit** | ตีกระแทกทั่วไป รุ่นเก่า |  | `public/absurd-cases/ep22/sfx_sao/hit_r1.wav` | sao · 2.0 ·  | 3 |
| **machine_crash** | เครื่องจักรเหล็กเล็กตกโต๊ะกระแทกพื้นกระเบื้อง แกร๊ง | EP14 fall | ☁ `sounds/machine_crash/machine_crash_r1_sao.wav` | sao · 2.0 · 0.35 | 6 |
| **phone_drop** | มือถือตกกระแทกถนน จอแตก (ของหลุดมือตกพื้น) | EP16 hit, EP24 phone0 | ☁ `sounds/phone_drop/phone_drop_r1_sao.wav` | sao · 1.5 · 0.32 | 7 |
| **riser** | เสียงไต่ขึ้นก่อนคัตใหญ่/เปิดเผยข้อหา (ใช้น้อยๆ) | EP23 black, EP24 black, EP25 black, EP26 black, EP27 stand, EP27 black | ☁ `sounds/riser/riser_r1_sao_ep19.wav` | sao · 5.0 ·  | 9 |
| **rubble_fall** | อิฐปูนถล่มลงพื้น หลังทุบ/รื้อ | EP13 rubble, EP16 pop, EP24 collapse, EP26 hole, EP36 hatch, EP38 burst, EP6 rubble | ☁ `sounds/rubble_fall/rubble_fall_r1_audioldm2_ep6.wav` | sao · 3.0 ·  | 11 |
| **splash_dive** | คนกระโดดดำลงถังน้ำ สาดกระเซ็น (EP28) | EP28 | `public/absurd-cases/ep28/sfx_sao/splash_dive_r1.wav` | sao · 1.5 ·  | 3 |
| **thud1** | ตุ้บทุ้ม รุ่นเก่า | EP20 wall, EP20 puff, EP32 | ☁ `sounds/thud1/thud1_r1_sao_ep9.wav` | sao · 2.0 ·  | 17 |
| **thud2** | ตุ้บทุ้ม รุ่นเก่า | EP27 ld2 | `public/absurd-cases/ep27/sfx_sao/thud2_r1.wav` | sao · 1.5 ·  | 5 |
| **whoosh_cloud** | วูบผ่านเมฆ ทรานซิชัน/กล้องพุ่ง | EP14 space, EP15 space, EP19 lift, EP21 fogAll, EP23 puff, EP23 sweep, EP23 window, EP24 unlodge, EP26 kick, EP7 cloud | ☁ `sounds/whoosh_cloud/whoosh_cloud_r1_audioldm2_ep7.wav` | sao · 2.0 ·  | 18 |

## ยังไม่มีคำอธิบาย (เพิ่มใน usage.json)

| เสียง | ใช้ตอนไหน | เคยใช้ | take ที่ดีที่สุด | engine · วิ · score | takes |
|---|---|---|---|---|---|
| **hd1** |  |  | ☁ `sounds/house_door/house_door_r1_sao.wav` | sao · 3.0 ·  | 1 |
| **hd2** |  |  | ☁ `sounds/house_door/house_door_r2_sao.wav` | sao · 3.0 ·  | 1 |
| **hd3** |  |  | ☁ `sounds/house_door/house_door_r3_sao.wav` | sao · 3.0 ·  | 1 |
| **hd4** |  |  | ☁ `sounds/house_door/house_door_r4_sao.wav` | sao · 3.0 ·  | 1 |

## เสียงสังเคราะห์ (ไม่ต้องเจน — ฟังก์ชันใน `tools/premix_absurd_ep8b.py`)

ใช้เป็นตัวสำรองตัวที่ 2 ของ `take()` หรือเมื่อ AI take ไม่เข้า

| ฟังก์ชัน | เสียง |
|---|---|
| `clunk` | ปึก/กึก โลหะทุ้ม (สวิตช์ใหญ่ ไฟเปิด ประตูเหล็กเล็ก) |
| `click` | คลิกสั้น (สวิตช์ ปุ่ม แตะจอ) |
| `whoosh` | วูบ (กล้องพุ่ง ทรานซิชัน ของปลิว) |
| `thud` | ตุ้บทุ้ม (ล้ม ปั๊ม วางของหนัก) |
| `tung` | ตึ๊ง! สปริงทุ้ม ป้ายข้อหาหล่นห้อย |
| `ratchet` | กุญแจมือรูดกริ๊กๆ |
| `metal` | กึ๊ง เหล็ก/ลูกกรงก้อง |
| `door_crash` | ประตูพังล้ม |
| `siren / alarm` | ไซเรนตำรวจ / เตือนภัยช้าๆ |
| `boots` | ฝีเท้าบู๊ตหลายคน |
| `beep / ankle_beep / alert_tone` | ติ๊ด / กำไล EM / เตือนมือถือ |
| `bell` | ระฆังหางยาว |
| `flap / fwip / peel / squash` | แปะ / ฟึ่บ / แคว๊ก / บี้ — ชุดเสียงยางย้วย |
| `slip_squeak / slide_long / scrub / fizz / pop_bubble / blub` | ชุดสบู่ลื่น ฟอง น้ำ |
| `electric / zip_ / spinup` | ไฟช็อตซ่า / ไฟวิ่ง / มอเตอร์ไต่รอบ |
| `traffic / engine / rotor / saw_whine` | ถนน / เครื่องยนต์ / ใบพัด ฮ. / เลื่อยหวีด |
| `rain / wind / wind_whistle / thunder` | ฝน / ลม / ลมหวีด / ฟ้าร้อง |
| `creak / knee_crack / swarm_buzz / trombone` | เอี๊ยด / เข่าลั่น / ฝูงแมลง / ทรอมโบนไหลลง |
