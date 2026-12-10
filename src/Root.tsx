import React from 'react';
import {Composition} from 'remotion';
import {PovScene} from './pov/PovScene';
import {LowPolySheet} from './pov/sheets/LowPolySheet';
import {FpvSheet} from './pov/sheets/FpvSheet';
import {CastSheet, UniformSheet, GarmentSheet, GestureSheet} from './pov/sheets/CastSheet';
import {PhoneTest, NpcPhoneTest} from './pov/sheets/PhoneTest';
import {WindowTest} from './pov/sheets/WindowTest';
import {MrtLookdev, MrtCast, MrtPov, MrtHairSheet, CASES as MRT_CASES} from './pov/sheets/MetroLookdev';
import {SetTour, TOUR} from './pov/sheets/SetTour';
import './pov/ui/fonts';
import {AbsurdEp1, TOTAL as ABSURD1_TOTAL} from './episodes/AbsurdEp1/Episode';
import {AbsurdEp2, TOTAL as ABSURD2_TOTAL} from './episodes/AbsurdEp2/Episode';
import {AbsurdEp3, TOTAL as ABSURD3_TOTAL} from './episodes/AbsurdEp3/Episode';
import {AbsurdEp4, TOTAL as ABSURD4_TOTAL} from './episodes/AbsurdEp4/Episode';
import {AbsurdEp5, TOTAL as ABSURD5_TOTAL} from './episodes/AbsurdEp5/Episode';
import {AbsurdEp6, TOTAL as ABSURD6_TOTAL} from './episodes/AbsurdEp6/Episode';
import {AbsurdEp7, TOTAL as ABSURD7_TOTAL} from './episodes/AbsurdEp7/Episode';
import {AbsurdEp8, TOTAL as ABSURD8_TOTAL} from './episodes/AbsurdEp8/Episode';
import {AbsurdEp8B} from './episodes/AbsurdEp8B/Episode';
import {AbsurdEp9, TOTAL as ABSURD9_TOTAL} from './episodes/AbsurdEp9/Episode';
import {AbsurdEp9Look, LOOK_TOTAL as ABSURD9_LOOK} from './episodes/AbsurdEp9/Look';
import {AbsurdEp10, TOTAL as ABSURD10_TOTAL} from './episodes/AbsurdEp10/Episode';
import {AbsurdEp11, TOTAL as ABSURD11_TOTAL} from './episodes/AbsurdEp11/Episode';
import {AbsurdEp12, TOTAL as ABSURD12_TOTAL} from './episodes/AbsurdEp12/Episode';
import {AbsurdEp10Look, LOOK_TOTAL as ABSURD10_LOOK} from './episodes/AbsurdEp10/Look';
import {LifeKitProps, PROPS_TOTAL} from './episodes/lifekit/PropsLook';
import {AbsurdEp13Look, LOOK13_TOTAL} from './episodes/AbsurdEp13/Look';
import {AbsurdEp13, TOTAL as ABSURD13_TOTAL} from './episodes/AbsurdEp13/Episode';
import {AbsurdEp14, TOTAL as ABSURD14_TOTAL} from './episodes/AbsurdEp14/Episode';
import {AbsurdEp15, TOTAL as ABSURD15_TOTAL, BLUR_SUB as ABSURD15_SUB} from './episodes/AbsurdEp15/Episode';
import {AbsurdEp16, TOTAL as ABSURD16_TOTAL, BLUR_SUB as ABSURD16_SUB} from './episodes/AbsurdEp16/Episode';
import {AbsurdEp17, TOTAL as ABSURD17_TOTAL, BLUR_SUB as ABSURD17_SUB} from './episodes/AbsurdEp17/Episode';
import {AbsurdEp18, TOTAL as ABSURD18_TOTAL, BLUR_SUB as ABSURD18_SUB} from './episodes/AbsurdEp18/Episode';
import {AbsurdEp19, TOTAL as ABSURD19_TOTAL, BLUR_SUB as ABSURD19_SUB} from './episodes/AbsurdEp19/Episode';
import {AbsurdEp28, TOTAL as ABSURD28_TOTAL, BLUR_SUB as ABSURD28_SUB} from './episodes/AbsurdEp28/Episode';
import {AbsurdEp29, TOTAL as ABSURD29_TOTAL, BLUR_SUB as ABSURD29_SUB} from './episodes/AbsurdEp29/Episode';
import {AbsurdEp30, TOTAL as ABSURD30_TOTAL, BLUR_SUB as ABSURD30_SUB} from './episodes/AbsurdEp30/Episode';
import {AbsurdEp31, TOTAL as ABSURD31_TOTAL, BLUR_SUB as ABSURD31_SUB} from './episodes/AbsurdEp31/Episode';
import {AbsurdEp32, TOTAL as ABSURD32_TOTAL, BLUR_SUB as ABSURD32_SUB} from './episodes/AbsurdEp32/Episode';
import {AbsurdEp33, TOTAL as ABSURD33_TOTAL, BLUR_SUB as ABSURD33_SUB} from './episodes/AbsurdEp33/Episode';
import {AbsurdEp34, TOTAL as ABSURD34_TOTAL, BLUR_SUB as ABSURD34_SUB} from './episodes/AbsurdEp34/Episode';
import {AbsurdEp35, TOTAL as ABSURD35_TOTAL, BLUR_SUB as ABSURD35_SUB} from './episodes/AbsurdEp35/Episode';
import {AbsurdEp36, TOTAL as ABSURD36_TOTAL, BLUR_SUB as ABSURD36_SUB} from './episodes/AbsurdEp36/Episode';
import {AbsurdEp37, TOTAL as ABSURD37_TOTAL, BLUR_SUB as ABSURD37_SUB} from './episodes/AbsurdEp37/Episode';
import {AbsurdEp38, TOTAL as ABSURD38_TOTAL, BLUR_SUB as ABSURD38_SUB} from './episodes/AbsurdEp38/Episode';
import {AffEp1, TOTAL as AFF1_TOTAL, BLUR_SUB as AFF1_SUB} from './episodes/AffEp1/Episode';
import {AffEp2, TOTAL as AFF2_TOTAL, BLUR_SUB as AFF2_SUB} from './episodes/AffEp2/Episode';
import {AffEp3, TOTAL as AFF3_TOTAL, BLUR_SUB as AFF3_SUB} from './episodes/AffEp3/Episode';
import {AffEp4, TOTAL as AFF4_TOTAL, BLUR_SUB as AFF4_SUB} from './episodes/AffEp4/Episode';
import {AffEp5, TOTAL as AFF5_TOTAL, BLUR_SUB as AFF5_SUB} from './episodes/AffEp5/Episode';
import {AffEp6, TOTAL as AFF6_TOTAL, BLUR_SUB as AFF6_SUB} from './episodes/AffEp6/Episode';
import {AbsurdEp39, TOTAL as ABSURD39_TOTAL, BLUR_SUB as ABSURD39_SUB} from './episodes/AbsurdEp39/Episode';
import {AbsurdEp40, TOTAL as ABSURD40_TOTAL, BLUR_SUB as ABSURD40_SUB} from './episodes/AbsurdEp40/Episode';
import {AbsurdEp41, TOTAL as ABSURD41_TOTAL, BLUR_SUB as ABSURD41_SUB} from './episodes/AbsurdEp41/Episode';
import {AbsurdEp42, TOTAL as ABSURD42_TOTAL, BLUR_SUB as ABSURD42_SUB} from './episodes/AbsurdEp42/Episode';
import {AbsurdEp20, TOTAL as ABSURD20_TOTAL, BLUR_SUB as ABSURD20_SUB} from './episodes/AbsurdEp20/Episode';
import {AbsurdEp21, TOTAL as ABSURD21_TOTAL, BLUR_SUB as ABSURD21_SUB} from './episodes/AbsurdEp21/Episode';
import {AbsurdEp22, TOTAL as ABSURD22_TOTAL, BLUR_SUB as ABSURD22_SUB} from './episodes/AbsurdEp22/Episode';
import {AbsurdEp23, TOTAL as ABSURD23_TOTAL, BLUR_SUB as ABSURD23_SUB} from './episodes/AbsurdEp23/Episode';
import {AbsurdEp24, TOTAL as ABSURD24_TOTAL, BLUR_SUB as ABSURD24_SUB} from './episodes/AbsurdEp24/Episode';
import {AbsurdEp25, TOTAL as ABSURD25_TOTAL, BLUR_SUB as ABSURD25_SUB} from './episodes/AbsurdEp25/Episode';
import {AbsurdEp26, TOTAL as ABSURD26_TOTAL, BLUR_SUB as ABSURD26_SUB} from './episodes/AbsurdEp26/Episode';
import {AbsurdEp27, TOTAL as ABSURD27_TOTAL, BLUR_SUB as ABSURD27_SUB} from './episodes/AbsurdEp27/Episode';
import {TownEp1, TOTAL as TOWN1_TOTAL, BLUR_SUB as TOWN1_SUB} from './episodes/TownEp1/Episode';
import {LifeKitDemo, DEMO_TOTAL} from './episodes/lifekit/Demo';
import {qualitySchema} from './pov/ui/quality';

export const Root: React.FC = () => (
  <>
    {/* absurd-cases EP1 — ยุงทำร้ายร่างกาย (narrator format, third-person cuts) */}
    <Composition id="AbsurdEp1" component={AbsurdEp1} durationInFrames={ABSURD1_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    {/* absurd-cases EP2 — คดีช็อตไม่เลือกหน้า */}
    <Composition id="AbsurdEp2" component={AbsurdEp2} durationInFrames={ABSURD2_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    {/* absurd-cases EP3 — คดีบุกรุกปอด */}
    <Composition id="AbsurdEp3" component={AbsurdEp3} durationInFrames={ABSURD3_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    {/* absurd-cases EP4 — คดีกลิ่นเดือดร้อน */}
    <Composition id="AbsurdEp4" component={AbsurdEp4} durationInFrames={ABSURD4_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp5" component={AbsurdEp5} durationInFrames={ABSURD5_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp6" component={AbsurdEp6} durationInFrames={ABSURD6_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp7" component={AbsurdEp7} durationInFrames={ABSURD7_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp8B" component={AbsurdEp8B} durationInFrames={ABSURD8_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="AbsurdEp9" component={AbsurdEp9} durationInFrames={ABSURD9_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp9Look" component={AbsurdEp9Look} durationInFrames={ABSURD9_LOOK} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp10" component={AbsurdEp10} durationInFrames={ABSURD10_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp11" component={AbsurdEp11} durationInFrames={ABSURD11_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp12" component={AbsurdEp12} durationInFrames={ABSURD12_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    {/* lifekit: living-world props + demo reel (not episodes) */}
    <Composition id="LifeKitProps" component={LifeKitProps} durationInFrames={PROPS_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp13Look" component={AbsurdEp13Look} durationInFrames={LOOK13_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp13" component={AbsurdEp13} durationInFrames={ABSURD13_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp14" component={AbsurdEp14} durationInFrames={ABSURD14_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp15" component={AbsurdEp15} durationInFrames={ABSURD15_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp15Blur" component={AbsurdEp15} durationInFrames={ABSURD15_TOTAL * ABSURD15_SUB} fps={30 * ABSURD15_SUB} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp16" component={AbsurdEp16} durationInFrames={ABSURD16_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp16Blur" component={AbsurdEp16} durationInFrames={ABSURD16_TOTAL * ABSURD16_SUB} fps={30 * ABSURD16_SUB} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp17" component={AbsurdEp17} durationInFrames={ABSURD17_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp17Blur" component={AbsurdEp17} durationInFrames={ABSURD17_TOTAL * ABSURD17_SUB} fps={30 * ABSURD17_SUB} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp18" component={AbsurdEp18} durationInFrames={ABSURD18_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp18Blur" component={AbsurdEp18} durationInFrames={ABSURD18_TOTAL * ABSURD18_SUB} fps={30 * ABSURD18_SUB} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp19" component={AbsurdEp19} durationInFrames={ABSURD19_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp19Blur" component={AbsurdEp19} durationInFrames={ABSURD19_TOTAL * ABSURD19_SUB} fps={30 * ABSURD19_SUB} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp28" component={AbsurdEp28} durationInFrames={ABSURD28_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp28Blur" component={AbsurdEp28} durationInFrames={ABSURD28_TOTAL * ABSURD28_SUB} fps={30 * ABSURD28_SUB} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp29" component={AbsurdEp29} durationInFrames={ABSURD29_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp29Blur" component={AbsurdEp29} durationInFrames={ABSURD29_TOTAL * ABSURD29_SUB} fps={30 * ABSURD29_SUB} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp30" component={AbsurdEp30} durationInFrames={ABSURD30_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp30Blur" component={AbsurdEp30} durationInFrames={ABSURD30_TOTAL * ABSURD30_SUB} fps={30 * ABSURD30_SUB} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp31" component={AbsurdEp31} durationInFrames={ABSURD31_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp31Blur" component={AbsurdEp31} durationInFrames={ABSURD31_TOTAL * ABSURD31_SUB} fps={30 * ABSURD31_SUB} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp32" component={AbsurdEp32} durationInFrames={ABSURD32_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp32Blur" component={AbsurdEp32} durationInFrames={ABSURD32_TOTAL * ABSURD32_SUB} fps={30 * ABSURD32_SUB} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp33" component={AbsurdEp33} durationInFrames={ABSURD33_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp33Blur" component={AbsurdEp33} durationInFrames={ABSURD33_TOTAL * ABSURD33_SUB} fps={30 * ABSURD33_SUB} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp34" component={AbsurdEp34} durationInFrames={ABSURD34_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp34Blur" component={AbsurdEp34} durationInFrames={ABSURD34_TOTAL * ABSURD34_SUB} fps={30 * ABSURD34_SUB} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp35" component={AbsurdEp35} durationInFrames={ABSURD35_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp35Blur" component={AbsurdEp35} durationInFrames={ABSURD35_TOTAL * ABSURD35_SUB} fps={30 * ABSURD35_SUB} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp36" component={AbsurdEp36} durationInFrames={ABSURD36_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp36Blur" component={AbsurdEp36} durationInFrames={ABSURD36_TOTAL * ABSURD36_SUB} fps={30 * ABSURD36_SUB} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp37" component={AbsurdEp37} durationInFrames={ABSURD37_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp37Blur" component={AbsurdEp37} durationInFrames={ABSURD37_TOTAL * ABSURD37_SUB} fps={30 * ABSURD37_SUB} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp38" component={AbsurdEp38} durationInFrames={ABSURD38_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp38Blur" component={AbsurdEp38} durationInFrames={ABSURD38_TOTAL * ABSURD38_SUB} fps={30 * ABSURD38_SUB} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AffEp1" component={AffEp1} durationInFrames={AFF1_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AffEp1Blur" component={AffEp1} durationInFrames={AFF1_TOTAL * AFF1_SUB} fps={30 * AFF1_SUB} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AffEp2" component={AffEp2} durationInFrames={AFF2_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AffEp2Blur" component={AffEp2} durationInFrames={AFF2_TOTAL * AFF2_SUB} fps={30 * AFF2_SUB} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AffEp3" component={AffEp3} durationInFrames={AFF3_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AffEp3Blur" component={AffEp3} durationInFrames={AFF3_TOTAL * AFF3_SUB} fps={30 * AFF3_SUB} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AffEp4" component={AffEp4} durationInFrames={AFF4_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AffEp4Blur" component={AffEp4} durationInFrames={AFF4_TOTAL * AFF4_SUB} fps={30 * AFF4_SUB} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AffEp5" component={AffEp5} durationInFrames={AFF5_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AffEp5Blur" component={AffEp5} durationInFrames={AFF5_TOTAL * AFF5_SUB} fps={30 * AFF5_SUB} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AffEp6" component={AffEp6} durationInFrames={AFF6_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AffEp6Blur" component={AffEp6} durationInFrames={AFF6_TOTAL * AFF6_SUB} fps={30 * AFF6_SUB} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp39" component={AbsurdEp39} durationInFrames={ABSURD39_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp39Blur" component={AbsurdEp39} durationInFrames={ABSURD39_TOTAL * ABSURD39_SUB} fps={30 * ABSURD39_SUB} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp40" component={AbsurdEp40} durationInFrames={ABSURD40_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp40Blur" component={AbsurdEp40} durationInFrames={ABSURD40_TOTAL * ABSURD40_SUB} fps={30 * ABSURD40_SUB} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp41" component={AbsurdEp41} durationInFrames={ABSURD41_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp41Blur" component={AbsurdEp41} durationInFrames={ABSURD41_TOTAL * ABSURD41_SUB} fps={30 * ABSURD41_SUB} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp42" component={AbsurdEp42} durationInFrames={ABSURD42_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp42Blur" component={AbsurdEp42} durationInFrames={ABSURD42_TOTAL * ABSURD42_SUB} fps={30 * ABSURD42_SUB} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp20" component={AbsurdEp20} durationInFrames={ABSURD20_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp20Blur" component={AbsurdEp20} durationInFrames={ABSURD20_TOTAL * ABSURD20_SUB} fps={30 * ABSURD20_SUB} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp21" component={AbsurdEp21} durationInFrames={ABSURD21_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp21Blur" component={AbsurdEp21} durationInFrames={ABSURD21_TOTAL * ABSURD21_SUB} fps={30 * ABSURD21_SUB} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp22" component={AbsurdEp22} durationInFrames={ABSURD22_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp22Blur" component={AbsurdEp22} durationInFrames={ABSURD22_TOTAL * ABSURD22_SUB} fps={30 * ABSURD22_SUB} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp23" component={AbsurdEp23} durationInFrames={ABSURD23_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp23Blur" component={AbsurdEp23} durationInFrames={ABSURD23_TOTAL * ABSURD23_SUB} fps={30 * ABSURD23_SUB} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp24" component={AbsurdEp24} durationInFrames={ABSURD24_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp24Blur" component={AbsurdEp24} durationInFrames={ABSURD24_TOTAL * ABSURD24_SUB} fps={30 * ABSURD24_SUB} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp25" component={AbsurdEp25} durationInFrames={ABSURD25_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp25Blur" component={AbsurdEp25} durationInFrames={ABSURD25_TOTAL * ABSURD25_SUB} fps={30 * ABSURD25_SUB} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp26" component={AbsurdEp26} durationInFrames={ABSURD26_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp26Blur" component={AbsurdEp26} durationInFrames={ABSURD26_TOTAL * ABSURD26_SUB} fps={30 * ABSURD26_SUB} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp27" component={AbsurdEp27} durationInFrames={ABSURD27_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp27Blur" component={AbsurdEp27} durationInFrames={ABSURD27_TOTAL * ABSURD27_SUB} fps={30 * ABSURD27_SUB} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="TownEp1Blur" component={TownEp1} durationInFrames={TOWN1_TOTAL * TOWN1_SUB} fps={30 * TOWN1_SUB} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="TownEp1" component={TownEp1} durationInFrames={TOWN1_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="LifeKitDemo" component={LifeKitDemo} durationInFrames={DEMO_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp10Look" component={AbsurdEp10Look} durationInFrames={ABSURD10_LOOK} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    <Composition id="AbsurdEp8" component={AbsurdEp8} durationInFrames={ABSURD8_TOTAL} fps={30} width={1080} height={1920} schema={qualitySchema} defaultProps={{quality: 'fast' as const}} />
    {/* demo shot: eye-level POV in the living office, toon cast on mocap, viewer's hand with a mug */}
    <Composition id="OfficePOV" component={PovScene} durationInFrames={240} fps={30} width={1080} height={1920} />
    {/* model sheets */}
    <Composition id="ToonSheet" component={LowPolySheet} durationInFrames={60} fps={30} width={1920} height={1080} />
    <Composition id="FpvSheet" component={FpvSheet} durationInFrames={30} fps={30} width={1920} height={1080} />
    {/* cast library (school), garments, five-finger gestures, phone grips */}
    <Composition id="CastSheet" component={CastSheet} durationInFrames={60} fps={30} width={1920} height={1080} />
    <Composition id="UniformSheet" component={UniformSheet} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="GarmentSheet" component={GarmentSheet} durationInFrames={60} fps={30} width={1920} height={1080} />
    <Composition id="GestureSheet" component={GestureSheet} durationInFrames={10} fps={30} width={1920} height={1080} />
    <Composition id="PhoneTest" component={PhoneTest} durationInFrames={3} fps={30} width={1080} height={1920} />
    <Composition id="NpcPhoneTest" component={NpcPhoneTest} durationInFrames={4} fps={30} width={1080} height={1080} />
    {/* sets: one frame per set/state */}
    <Composition id="SetTour" component={SetTour} durationInFrames={TOUR.length} fps={30} width={1080} height={1920} />
    <Composition id="WindowTest" component={WindowTest} durationInFrames={2700} fps={30} width={1080} height={1920} />
    {/* metro set lookdev (train car, tunnel, platform, street) + metro cast */}
    <Composition id="MrtLookdev" component={MrtLookdev} durationInFrames={MRT_CASES.length} fps={30} width={1080} height={1920} />
    <Composition id="MrtCast" component={MrtCast} durationInFrames={60} fps={30} width={1920} height={1080} />
    <Composition id="MrtHair" component={MrtHairSheet} durationInFrames={2} fps={30} width={1920} height={1080} />
    <Composition id="MrtPov" component={MrtPov} durationInFrames={3} fps={30} width={1080} height={1920} />
  </>
);
