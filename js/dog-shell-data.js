// One entry per dog: where each painted part sits on its sheet, and where the shared
// skeleton's joints fall inside that part. Adding a dog means adding a part sheet and an
// entry here, and its build in js/dog-body.js; the motion rules stay the same for every dog.
//
// All points are pixels on the part sheet. `joints` run from the body outward:
//   body  hip, middle of the back, base of the neck, top of the neck
//   hind  hip, stifle, hock, paw, toe          fore  top of shoulder blade, shoulder,
//   ears  root, tip                                  elbow, wrist, paw, toe
//   tail  root to tip
// `bend` is how gradually the coat folds at each inner joint. `fade` melts a part
// into the one beneath it: gone at the first point, whole from the second, softness
// (a list: every entry applies).
// `girth` slims a part across its bones: one number, or several spread evenly from the
// first joint to the last. `chest` is where the body stops following the neck,
// measured down from the neck joint: from the first distance, wholly past the second.
// `tint` corrects a part painted a shade off the coat it grows from. `farTint` darkens the
// far-side legs. `scale` turns sheet pixels into skeleton units.
// `cut` takes a part from a painting of the whole standing dog instead of the sheet: `at` is
// the point of the painting that lands on the box's corner, `zoom` its scale, and `keep` the
// outline (points on the painting) of what belongs to a leg, softened by `soft`.
// `skin` joins a leg to the body: held by the ribs up to the first point, by the leg's own
// bones from the second. `follow` is how the trunk under it gives way: fully at the first x,
// not at all from the second, and by what share. `coat` brings such a part to the head's coat.
// An ear's `base` is the edge that stays on the head, front to back, and `tip` its far end.
// `tail.points` is how much of the skeleton's tail the painted one follows, `tail.bones` how
// many tail bones the dog has: none for a dog with only a stub.
// `ears.size` scales both ears about their roots. `coat` is how far long hair streams at a
// run, and a part's `fur` is how far from the bone that starts and is complete (sheet px).
// `hair` is loose hair along the tail: `boxes` on the sheet hold drawn locks (coloured from
// `root` to `tip`, the last one to `over` for hair lying on top), which grow `from` that far along the tail, a share of them `above` it,
// `length` long at the base and at the tip, `width` wide (sheet px), standing off it by
// `lay` degrees.
// `faces` are the same head repainted (eye shut, mouth open), each moved to `at` on the
// texture; `eye` is centre and radius of what a blink changes, `iris` those of the iris,
// which is painted lighter. `jaw` opens the panting mouth.
// The block between the markers is strict JSON: scripts/build-dog-shells.py reads it.
const DOG_SHELL_DATA = /* data */{
  "neet": {
    "id": "neet", "name": "Neet", "source": "neet-parts.png",
    "sheetSize": [1536, 1024], "scale": 0.47, "farTint": [0.83, 0.75, 0.68],
    "parts": {
      "body": {"box": [20, 40, 546, 356], "joints": [[112, 203], [270, 185], [453, 188], [521, 87]], "bend": [90, 62], "chest": [-120, 60], "cut": {"source": "neet-trunk.png", "at": [392, 164], "zoom": 0.7361}},
      "head": { "box": [704, 116, 304, 250], "joints": [[800, 262], [980, 262]], "bend": [], "fade": [[[782, 322], [822, 236], 8], [[858, 326], [848, 276], 6]] },
      "earNear": { "box": [1106, 98, 144, 240], "joints": [[1172, 304], [1182, 112]], "bend": [], "base": [[1124, 290], [1212, 284]], "tip": [1182, 110] },
      "earFar": { "box": [1320, 128, 138, 190], "joints": [[1372, 292], [1440, 142]], "bend": [], "base": [[1336, 282], [1396, 298]], "tip": [1440, 140] },
      "hind": {"box": [196, 464, 256, 520], "joints": [[326, 563], [359, 708], [242, 819], [250, 940], [288, 959]], "bend": [90, 30, 22], "skin": [[328, 574], [351, 677]], "follow": [292, 424, 0.92], "cut": {"source": "neet-standing.png", "at": [340, 250], "zoom": 0.7361, "soft": 5, "keep": [[200, 150], [540, 150], [580, 330], [588, 430], [588, 500], [590, 542], [600, 560], [640, 574], [800, 600], [800, 1100], [200, 1100]]}},
      "fore": {"box": [692, 464, 262, 474], "joints": [[799, 476], [872, 585], [790, 658], [816, 827], [820, 889], [858, 908]], "bend": [46, 42, 38, 22], "skin": [[839, 523], [802, 707]], "follow": [847, 751, 0.55], "cut": {"source": "neet-standing.png", "at": [800, 320], "zoom": 0.7361, "soft": 5, "keep": [[870, 200], [1300, 200], [1300, 1100], [700, 1100], [700, 650], [878, 634], [896, 622], [901, 610], [890, 540], [870, 450]]}},
      "tail": { "box": [1116, 632, 84, 76], "joints": [[1154, 668], [1132, 646]], "bend": [] }
    },
    "head": { "joint": [800, 262], "earNear": [784, 184], "earFar": [866, 160] },
    "textureSize": [1536, 1304], "eye": [896, 212, 46], "iris": [895, 212, 12.3],
    "faces": { "blink": { "source": "neet-head-blink.png", "at": [16, 1034] } },
    "ears": { "near": -6, "far": 8, "size": 0.8 },
    "tail": { "points": 3, "bones": 0 },
    "material": { "ear": { "hang": -87, "weight": 90, "stiff": [1700, 430, 150, 60], "soft": 0.5, "inner": 0.025, "drag": 8, "air": 8, "back": 8, "flutter": 56, "beat": 3.4, "most": 1.5, "ease": 0.03, "at": [[-7.5, -36.7], [31, -47.9]] },
      "tail": { "rest": [46, 0, 0, 0, 0, 0, 0, 0], "run": [74, 4, 4, 0, 0, 0, 0, 0], "stiffness": 200, "damping": 11, "weight": 34, "air": 3, "wag": 0.3, "runSway": 0.06 } }
  },
  "buddy": {
    "id": "buddy", "name": "Buddy", "source": "buddy-parts.png",
    "sheetSize": [1536, 1024], "scale": 0.47, "farTint": [0.76, 0.71, 0.68],
    "parts": {
      "body": {"box": [16, 40, 684, 390], "joints": [[111, 226], [336, 209], [587, 212], [656, 111]], "bend": [90, 66], "chest": [-120, 60], "fur": [84, 158], "coat": {"dark": [1.13, 0.97, 0.9], "hold": 0.75, "light": [0.965, 1.0, 0.98]}, "cut": {"source": "buddy-trunk.png", "at": [296, 132], "zoom": 0.7361}},
      "head": { "box": [748, 92, 334, 268], "joints": [[838, 262], [1040, 262]], "bend": [], "fade": [[[820, 312], [862, 232], 8]] },
      "earNear": { "box": [1134, 130, 158, 224], "joints": [[1244, 156], [1240, 246], [1236, 336]], "bend": [44], "girth": [0.8, 0.8, 0.94], "base": [[1266, 160], [1184, 198]], "tip": [1238, 340], "fur": [30, 80] },
      "earFar": { "box": [1364, 132, 116, 194], "joints": [[1396, 156], [1417, 232], [1438, 308]], "bend": [40], "girth": [0.8, 0.8, 0.94], "base": [[1385, 158], [1440, 178]], "tip": [1436, 312], "fur": [24, 60] },
      "hind": {"box": [178, 464, 256, 520], "joints": [[314, 563], [347, 708], [230, 819], [238, 940], [276, 959]], "bend": [90, 32, 24], "skin": [[316, 574], [338, 677]], "follow": [281, 421, 0.92], "coat": {"dark": [1.13, 0.97, 0.9], "hold": 0.75, "light": [0.965, 1.0, 0.98]}, "cut": {"source": "buddy-standing.png", "at": [240, 250], "zoom": 0.7361, "soft": 5, "keep": [[100, 150], [450, 150], [500, 330], [526, 415], [532, 480], [540, 565], [560, 590], [620, 602], [800, 620], [800, 1100], [100, 1100]]}},
      "fore": {"box": [704, 464, 270, 474], "joints": [[820, 476], [893, 585], [811, 658], [836, 827], [841, 889], [879, 908]], "bend": [48, 44, 40, 24], "skin": [[862, 523], [822, 707]], "follow": [873, 763, 0.55], "girth": [1, 1, 1, 0.84, 0.9, 1], "coat": {"dark": [1.13, 0.97, 0.9], "hold": 0.75, "light": [0.965, 1.0, 0.98]}, "cut": {"source": "buddy-standing.png", "at": [880, 320], "zoom": 0.7361, "soft": 5, "keep": [[925, 200], [1400, 200], [1400, 1100], [700, 1100], [700, 700], [896, 670], [936, 652], [944, 622], [935, 560], [920, 450]]}},
      "tail": { "box": [1032, 606, 346, 186], "joints": [[1330, 664], [1296, 706], [1212, 752], [1124, 740], [1050, 696]], "bend": [40, 40, 40], "girth": [1.06, 0.97, 0.92, 0.89, 0.85, 0.83, 0.81, 0.77, 0.72, 0.69, 0.67, 0.66, 0.66, 0.65, 0.67, 0.67, 0.56], "tint": [1.14, 1.29, 1.26] }
    },
    "head": { "joint": [838, 262], "earNear": [846, 150], "earFar": [902, 132] },
    "textureSize": [1536, 1304], "eye": [940, 192, 38], "iris": [939.5, 193, 10.4],
    "faces": { "blink": { "source": "buddy-head-blink.png", "at": [16, 1034] }, "pant": { "source": "buddy-head-pant.png", "at": [376, 1034] },
      "pantBlink": { "at": [736, 1034] } },
    "jaw": { "hinge": [925, 281], "shut": 11, "breath": 6 },
    "ears": { "near": 4, "far": -10, "size": 1 },
    "coat": 2.6,
    "hair": { "boxes": [[1168, 1040, 352, 52], [1168, 1104, 352, 52], [1168, 1168, 352, 52], [1168, 1232, 352, 52]], "strands": 9, "root": [60, 51, 45], "tip": [190, 168, 150], "over": [106, 89, 78],
      "locks": 120, "steps": 6, "from": 0.03, "above": 0.3, "length": [128, 50], "width": 46, "lay": 32, "wave": 0.55, "beat": 7 },
    "tail": { "points": 9, "bones": 8 },
    "material": { "ear": { "hang": 92, "weight": 170, "stiff": [150, 90, 53, 26], "soft": 0.85, "inner": 0.062, "drag": 5.5, "air": 104, "back": 6, "flutter": 88, "beat": 3, "most": 1.6, "ease": 0.03, "at": [[3.8, -52.6], [30.1, -61.1]] },
      "tail": { "rest": [-10, -7, -4, 0, 4, 6, 6, 5], "run": [6, 2, 3, 6, 9, 12, 13, 13], "stiffness": 150, "damping": 9, "weight": 15, "air": 1.1, "wag": 0.24, "runSway": 0.05 } }
  }
}/* end */;

if (typeof module !== 'undefined') module.exports = { DOG_SHELL_DATA };
