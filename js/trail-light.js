// The light on a trail's second, third and fourth day (js/trail-days.js). The first day is
// written out in js/background.js. Here each moment starts from one of the first day's
// (`from`, 0 at the gate to 1 at home) and says only what is different about it.
//
//   stars, moon   as on Ember          aurora    ribbons of light over the Alps
//   lanterns      let go over the sea  fireflies, leaves   what they say
const NIGHT = Object.freeze({ sun: [.66, 700, 60], ray: '#FFFFFF00' });
const TRAIL_LIGHT = Object.freeze({
    texas: [null,
        // Sunrise to a clean bright morning.
        [[0, { from: .95 }], [.28, { from: .76 }], [.5, { from: .62 }], [.74, { from: .45 }], [1, { from: .12 }]],
        // Wind over yellow grass, under a sky washed green and blue.
        [[0, { from: .1, sky: ['#0F9BA8', '#7ADDCB', '#FFF4C4'], cloud: ['#FFFFFF', '#CFF0E6'], far: '#EFA878', band: '#E2916A', mid: '#DD8448', near: '#B4803A', rim: ['#FBCB8C', '#E0AC54'], plant: '#7E6428',
            ground: ['#EBCB6A', '#BE9040'], edge: '#FBE694', fleck: ['#F8E08A', '#C99C48'], bank: ['#E2BC5E', '#C89A48', '#FDEB9C', '#B4863C', '#8E6630'] }],
        [.6, { from: .5, sky: ['#1583B4', '#8FD8D8', '#FFE9A4'], far: '#EE9C6C', band: '#E08460', mid: '#DB7840', near: '#B27434', rim: ['#FCC07A', '#E09E4A'], plant: '#7C5826',
            ground: ['#ECC25E', '#BC8438'], edge: '#FBDC80', fleck: ['#F8D478', '#C89040'], bank: ['#E2B252', '#C68E40', '#FDE088', '#B27A36', '#8A5C2C'] }],
        [1, { from: .84, sky: ['#6A5CD0', '#FF9E8C', '#FFDC6E'], mid: '#D2603C', near: '#A85A38', rim: ['#FFB868', '#DC8446'], plant: '#6E3E30',
            ground: ['#EEB252', '#B8703A'], edge: '#FFD070', fleck: ['#FAC468', '#C47E40'], bank: ['#E4A24A', '#C27C40', '#FFD678', '#AE6A38', '#844A30'] }]],
        // The sun goes down at the gate, and the stars come out over the ledges.
        [[0, { from: 1 }],
        [.24, { from: 1, ...NIGHT, sun: [.66, 520, 150], sky: ['#3B2A8E', '#C4549A', '#FF9C5E'], cloud: ['#C8689E', '#8E4C94'], stars: .4, moon: [.42, 380, 34], far: '#A2446E', band: '#8E3C68', mid: '#863866', near: '#6C2F62', rim: ['#E8786E', '#A24A72'], plant: '#4C2452',
            ground: ['#C87858', '#7E4660'], edge: '#FFB478', fleck: ['#DC8E66', '#96566A'], bank: ['#B06456', '#844A60', '#FFBA82', '#74405A', '#502C4A'] }],
        [.6, { from: 1, ...NIGHT, sky: ['#17206E', '#5444A6', '#F0709A'], cloud: ['#7A4C9C', '#573E8C'], stars: .9, moon: [.54, 190, 42], far: '#6E4494', band: '#5E3C88', mid: '#573A86', near: '#463076', rim: ['#B478C0', '#6E4E9C'], plant: '#33245E',
            ground: ['#A0687C', '#5A3E6E'], edge: '#EFA890', fleck: ['#B67E88', '#6E4E78'], bank: ['#8C5A76', '#623F6A', '#F4B098', '#543662', '#3A2650'] }],
        [1, { from: 1, ...NIGHT, sky: ['#0C1450', '#3238A0', '#C860A8'], cloud: ['#4C4498', '#3A3884'], stars: 1, moon: [.64, 112, 46], far: '#57439A', band: '#4A3A8C', mid: '#46388A', near: '#382E78', rim: ['#9474CC', '#5C4CA4'], plant: '#29225E',
            ground: ['#8C6088', '#4A3870'], edge: '#E09E9C', fleck: ['#A07494', '#5C467C'], bank: ['#785482', '#523C72', '#E8A6A2', '#46336A', '#302554'] }]]
    ],
    alpine: [null,
        // A pink morning that turns to blue, with the grass coming through.
        [[0, { from: .96 }], [.3, { from: .74 }], [.6, { from: .5, ground: ['#F2FBE8', '#B9DDB0'], edge: '#FFFFFF', fleck: ['#FFFFFF', '#A8D49A'] }],
        [1, { from: .1, plant: '#2C7A5C', ground: ['#E6F7C8', '#93C77E'], edge: '#FFFFFF', fleck: ['#FFFFFF', '#86BE70'], bank: ['#E8F6E0', '#BFE0BC', '#FFFFFF', '#A2CCA2', '#6FA488'] }]],
        // A hard bright day, and the larches gone gold.
        [[0, { from: .05, sky: ['#0E8FC4', '#6CDCE8', '#EEFFF0'], far: '#8CCBD8', farLit: '#BCE8EA', mid: '#5AA8BE', midLit: '#86CCD6', near: '#4694AE', plant: '#E09A2A', rim: ['#FFFFFF', '#E2FAF8'], bank: ['#F0FCFC', '#CDE9EE', '#FFFFFF', '#B4DBE4', '#7CB6C6'], ground: ['#FFFFFF', '#C8E8EE'], fleck: ['#FFFFFF', '#CFEAEE'] }],
        [.6, { from: .45, sky: ['#1478C8', '#74CCF0', '#FFF6D8'], far: '#84B8D8', farLit: '#BCDDEA', mid: '#5898C4', midLit: '#84BCDA', near: '#4686B4', plant: '#E08E26' }],
        [1, { from: .8, plant: '#C8762E' }]],
        // Night comes early. Ribbons of green light over blue snow.
        [[0, { from: 1 }],
        [.22, { from: 1, ...NIGHT, sky: ['#2A2C8C', '#8458B8', '#FF9CB0'], cloud: ['#9C6CB4', '#6C54A4'], stars: .4, moon: [.36, 360, 30], aurora: .15, far: '#6A62B4', farLit: '#A070B8', snow: '#E0B8DC', snowShade: '#9C88D4', mid: '#5452A4', midLit: '#805EAC', near: '#484A98', rim: ['#E4C0E4', '#B49CDC'], plant: '#2E3478',
            ground: ['#E4D8F8', '#9C94DC'], edge: '#F4E8FF', fleck: ['#F2EAFF', '#AEA4E2'], bank: ['#D4C8F0', '#A098DC', '#F2E8FF', '#8C86CE', '#6462B0'] }],
        [.55, { from: 1, ...NIGHT, sky: ['#0E1A60', '#235C9C', '#6CD0BC'], cloud: ['#3C5CA4', '#2E4890'], stars: .9, moon: [.24, 190, 36], aurora: 1, far: '#3C68A8', farLit: '#5C98C0', snow: '#BCE4EC', snowShade: '#7CA8D8', mid: '#325298', midLit: '#4A7CB0', near: '#2C468A', rim: ['#C4ECEE', '#8CBCDC'], plant: '#1C2E6C',
            ground: ['#CDE4FA', '#7C98DC'], edge: '#E4F8FF', fleck: ['#E4F4FF', '#90AAE4'], bank: ['#B8D0F0', '#849EDC', '#E2F6FF', '#7088CC', '#4A62AC'] }],
        [1, { from: 1, ...NIGHT, sky: ['#0A1248', '#263C94', '#7C78D0'], cloud: ['#34449C', '#283886'], stars: 1, moon: [.16, 118, 40], aurora: 1, far: '#44549C', farLit: '#6A84C4', snow: '#C8D4F8', snowShade: '#8896DC', mid: '#36438E', midLit: '#4E62A8', near: '#2E3A80', rim: ['#CCDAFA', '#98A6E4'], plant: '#1C2664',
            ground: ['#C8D4FA', '#7484D4'], edge: '#E4ECFF', fleck: ['#E2EAFF', '#8896DE'], bank: ['#B2C0F0', '#7C8CD8', '#E0E8FF', '#6878C8', '#4654A6'] }]]
    ],
    coast: [null,
        [[0, { from: .96 }], [.28, { from: .78 }], [.5, { from: .62 }], [.74, { from: .45 }], [1, { from: .1 }]],
        // Pink sand and a green sea, at the hottest hour.
        [[0, { from: .1, sky: ['#12AEEA', '#84E4F6', '#FFF6E0'], far: '#92B8F2', near: '#46B878', rim: ['#C4D8FA', '#92DC9C'], sea: ['#0CA0B4', '#22C2B2'], wave: '#A4F4E2', glint: '#F0FFF4',
            ground: ['#FFDCCA', '#F2AC96'], edge: '#FFF4EC', fleck: ['#FFF0E8', '#F0B4A0'], bank: ['#FBCDB8', '#ECA894', '#FFF2EA', '#DE9684', '#BC7470'] }],
        [.6, { from: .5, sky: ['#1C94E4', '#A0DCF8', '#FFF0C8'], far: '#92AEEA', near: '#3EA87C', rim: ['#CAD0F4', '#8CD0A0'], sea: ['#0C92B0', '#26BCB0'], wave: '#98ECDE',
            ground: ['#FFD4BE', '#EEA088'], edge: '#FFEEE0', fleck: ['#FFE8DC', '#ECAA94'], bank: ['#F9C4AC', '#E89E88', '#FFECDE', '#DA8E7A', '#B66C68'] }],
        [1, { from: .8, ground: ['#FFC8A8', '#E08E7C'], edge: '#FFE0C4', fleck: ['#FFDCC0', '#DE9A86'], bank: ['#F4B496', '#DC8E7E', '#FFDEC4', '#CC7E72', '#A05E62'] }]],
        // Dark water, a bright moon in it, and lanterns going up.
        [[0, { from: 1 }],
        [.22, { from: 1, ...NIGHT, sun: [.64, 560, 100], sky: ['#3A2C92', '#C45CA6', '#FF9E72'], cloud: ['#C46CA6', '#8A5098'], stars: .4, moon: [.64, 340, 32], lanterns: .3, far: '#74489C', near: '#4E3488', rim: ['#C070B0', '#8052A8'], sea: ['#C46096', '#54409C'], wave: '#A274C4', glint: '#FFDCA0', shine: .9,
            ground: ['#D8946C', '#905E74'], edge: '#FFC48C', fleck: ['#E8A87C', '#A6707C'], bank: ['#C07E68', '#90606E', '#FFCA96', '#7E5268', '#583A58'] }],
        [.55, { from: 1, ...NIGHT, sun: [.66, 700, 78], sky: ['#141E70', '#4A4AB0', '#D87CC0'], cloud: ['#6C58AC', '#4C4698'], stars: .9, moon: [.66, 176, 42], lanterns: 1, far: '#4C4A9C', near: '#32388A', rim: ['#8478CC', '#5A5CB4'], sea: ['#5A5CC0', '#2C3490'], wave: '#6E7CD4', glint: '#FFF2CC', shine: .8,
            ground: ['#B48A94', '#6A5486'], edge: '#F0C0A8', fleck: ['#C8A0A4', '#7E6694'], bank: ['#9C7488', '#6E5682', '#F4C8B0', '#5E4A78', '#423660'] }],
        [1, { from: 1, ...NIGHT, sun: [.66, 700, 84], sky: ['#0C1450', '#323CA4', '#9C70CC'], cloud: ['#4C4CA4', '#3A3E90'], stars: 1, moon: [.66, 108, 46], lanterns: 1, far: '#3E469C', near: '#28327E', rim: ['#7078CC', '#4A54AC'], sea: ['#4450B8', '#202A80'], wave: '#5C6ACC', glint: '#FFF6DC', shine: .85,
            ground: ['#A07E98', '#5A4A84'], edge: '#E2B4B0', fleck: ['#B694A8', '#6E5C92'], bank: ['#8A6A8C', '#604E80', '#E8BCB6', '#524474', '#38305C'] }]]
    ],
    forest: [null,
        // Low gold through wet leaves, then everything green again.
        [[0, { from: .98 }], [.3, { from: .78 }], [.62, { from: .45, sky: ['#1F9CB4', '#8CE0C8', '#ECFAC0'] }], [1, { from: .1, sky: ['#1C94D0', '#84DCDC', '#E8FCCC'], cloud: ['#FFFFFF', '#CDEEE4'] }]],
        // Red, orange and gold, and the leaves coming down.
        [[0, { from: .3, leaves: 1, sky: ['#2C9CC4', '#A4E0DC', '#FFF4C8'], cloud: ['#FFFFFF', '#DCEFE4'], ray: '#FFF6C82E', far: '#EFC25A', mid: '#E09640', near: '#BE6C34', rim: ['#FBE08A', '#EFA654'], trunk: '#5E3E34', leaf: ['#BC4A2C', '#E87C30', '#F8B042'], plant: '#8E4C2C',
            ground: ['#DDAA5C', '#9C683A'], edge: '#F0C454', fleck: ['#F2BE62', '#C47C3A'], bank: ['#A87044', '#845438', '#F2C858', '#724834', '#563628'] }],
        [.6, { from: .6, leaves: 1, sky: ['#5AA8B4', '#E4DC9C', '#FFEFB0'], ray: '#FFEFA03C', far: '#EEB44C', mid: '#DC8438', near: '#B45C32', rim: ['#FCD070', '#EC964A'], trunk: '#643C32', leaf: ['#B0402C', '#E06C2C', '#F6A038'], plant: '#84422C',
            ground: ['#DE9E50', '#985C36'], edge: '#F0B64A', fleck: ['#F2B256', '#C06E36'], bank: ['#A8663E', '#824C34', '#F2BA50', '#704032', '#542F28'] }],
        [1, { from: 1, leaves: 1, far: '#F0A83E', mid: '#D87034', near: '#A84C34', rim: ['#FFC45E', '#E88444'], leaf: ['#A2382E', '#DA5C2E', '#FFA03C'], plant: '#783830', ground: ['#E08E46', '#925034'], edge: '#F2A844', fleck: ['#F4A44E', '#BA6034'], bank: ['#A85C3A', '#804432', '#F4AC4A', '#6C3A30', '#502B28'] }]],
        // Blue-green dark, and lights that come and go between the trees.
        [[0, { from: .92 }],
        [.22, { from: .92, ...NIGHT, sun: [.7, 420, 110], sky: ['#1F6C80', '#8CB878', '#FFD26A'], cloud: ['#C8C87C', '#86A070'], ray: '#FFE08A24', stars: .3, moon: [.34, 360, 28], fireflies: .4, far: '#7CA45C', mid: '#4C8258', near: '#326654', rim: ['#B4CC74', '#6CA468'], trunk: '#3E4440', leaf: ['#36694C', '#4C8654', '#74A65C'], plant: '#22524A',
            ground: ['#9A9A5C', '#5A6A4A'], edge: '#AECC62', fleck: ['#B4B46C', '#728250'], bank: ['#746048', '#544E40', '#B4D268', '#48423A', '#343230'] }],
        [.55, { from: 1, ...NIGHT, sky: ['#0E2C5C', '#1F6A7C', '#8CCC94'], cloud: ['#3C7888', '#2A5C78'], stars: .85, moon: [.4, 176, 38], fireflies: 1, far: '#388070', mid: '#26625E', near: '#1B4C54', rim: ['#74B890', '#3C8272'], trunk: '#22343E', leaf: ['#1C4E50', '#28685C', '#3C8A6C'], plant: '#143C48',
            ground: ['#5E8062', '#304E52'], edge: '#8CCC82', fleck: ['#789A70', '#426258'], bank: ['#665A6C', '#484462', '#98D88E', '#3E3A54', '#2C2A42'] }],
        [1, { from: 1, ...NIGHT, sky: ['#0A2050', '#1C5478', '#6CC0A4'], cloud: ['#2E6484', '#244E74'], stars: 1, moon: [.46, 112, 42], fireflies: 1, far: '#2E7270', mid: '#20565C', near: '#174252', rim: ['#64AC94', '#347672'], trunk: '#1C2E3C', leaf: ['#17444C', '#215C5A', '#327C6A'], plant: '#103444',
            ground: ['#527460', '#28444E'], edge: '#7CC484', fleck: ['#6A8E6E', '#385858'], bank: ['#5C5268', '#40405E', '#8ED294', '#363650', '#26263E'] }]]
    ],
    ember: [null,
        // From the last of the night to sunrise.
        [[0, { from: 1 }], [.4, { from: .62 }], [.7, { from: .3 }], [1, { from: 0, sky: ['#5A6CD8', '#F49AB4', '#FFCB74'], sun: [.66, 330, 84], cloud: ['#FFC4B8', '#E49AC0'], moon: [.2, 560, 20], stars: 0, ground: ['#C482A0', '#7A5090'], edge: '#FFC09A' }]],
        // The only one by day: lilac rock under a wide blue sky.
        [[0, { from: 0, sky: ['#2C8CDC', '#9CD4F4', '#FFE6CC'], sun: [.62, 180, 48], disc: '#FFF6C8', ring: ['#FFF4BC5C', '#FFF4BC2E'], cloud: ['#FFFFFF', '#E0DCF4'], moon: [.42, 700, 0], stars: 0, far: '#C48CC4', mid: '#A87CC8', near: '#9480D4', rim: ['#F4B8C4', '#C89CDC'], plant: '#7A60B8', glow: '#FFD27A', lava: '#FF8C50',
            ground: ['#E2A0B0', '#A070A8'], edge: '#FFD4B8', fleck: ['#F0B8BE', '#B282AE'], bank: ['#C88AA8', '#9A6CA4', '#FFD8C0', '#885C98', '#654680'] }],
        [.6, { from: 0, sky: ['#4478DC', '#C8B4EC', '#FFD8A8'], sun: [.64, 260, 62], disc: '#FFF0B4', cloud: ['#FFF0EC', '#E8C4E0'], moon: [.42, 700, 0], stars: 0, far: '#C07CB4', mid: '#9C6CBC', near: '#8A74CC', rim: ['#F8A8A8', '#BC88CC'], plant: '#7054AC',
            ground: ['#D88EA4', '#8E609E'], edge: '#FFC4A0', fleck: ['#E8A6B0', '#A272A4'], bank: ['#BC7C9C', '#8C609A', '#FFC8A8', '#7A5290', '#5A3E78'] }],
        [1, { from: .1 }]],
        // Deepest night, a green glow at its edge, and stars that will not stay up.
        [[0, { from: .7 }], [.35, { from: 1, sky: ['#0A1450', '#2C3C98', '#58A8C0'], falls: .6 }],
        [1, { from: 1, sky: ['#060E3C', '#1E3288', '#48B8B0'], cloud: ['#34489C', '#28388A'], falls: 1, far: '#4C489C', mid: '#40449C', near: '#4854B4', rim: ['#74A4C8', '#5C70C0'], plant: '#363C94', ground: ['#6C68BC', '#343684'], edge: '#A8B4E0', fleck: ['#8884C4', '#505098'], bank: ['#5C5AA4', '#3C3E88', '#A8B8E4', '#32347A', '#24265C'] }]]
    ],
    // The hour each day is shown at on its card and behind the title.
    poster: { texas: [.8, .34, .3, .72], alpine: [.12, .3, .2, .62], coast: [.2, .3, .15, .62], forest: [.72, .5, .4, .6], ember: [.5, .75, .2, .85] }
});
if (typeof module !== 'undefined') module.exports = { TRAIL_LIGHT };
