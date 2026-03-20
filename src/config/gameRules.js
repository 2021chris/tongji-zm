// 定义游戏玩法配置
// 结构：Category -> Games
export const GAME_RULES = [
    {
        id: 'special',
        name: '特码',
        games: [
            { id: 'special_code', name: '特码', desc: '当期开出的最后一位号码为特码。' }
        ]
    },
    {
        id: 'zodiac_one',
        name: '一肖',
        games: [
            { id: 'zodiac_one', name: '一肖', desc: '从十二生肖中选1个生肖组成1注。' }
        ]
    },
    {
        id: 'color_wave',
        name: '色波',
        games: [
            { id: 'color_wave', name: '色波', desc: '以特码色波红单、红双等为一个投注组合。' }
        ]
    },
    {
        id: 'normal',
        name: '正码',
        games: [
            { id: 'normal_code', name: '正码', desc: '当期开出的前6个号码叫正码。' }
        ]
    },
    {
        id: 'link_code',
        name: '连码',
        games: [
            { id: 'three_in_two', name: '三中二', desc: '所投注的每三个号码为一组合，若其中2个是开奖号码中的正码，即为三中二。' },
            { id: 'four_all', name: '四全中', desc: '选4个号码，都是开奖号码的正码。' },
            { id: 'three_all', name: '三全中', desc: '选3个号码，都是开奖号码的正码。' },
            { id: 'two_all', name: '二全中', desc: '选2个号码，都是开奖号码的正码。' },
            { id: 'two_in_special', name: '二中特', desc: '选2个号码，都是开奖号码的正码(二中特之中二)或一正一特(二中特之中特)。' },
            { id: 'special_serial', name: '特串', desc: '选2个号码，一特一正。' }
        ]
    },
    {
        id: 'tail',
        name: '尾数',
        games: [
            { id: 'tail_num', name: '尾数', desc: '开奖正码及特码7个号码中含有所投注尾数。' }
        ]
    },
    {
        id: 'link_zodiac',
        name: '生肖连', // 注意：这里原文表格中也是写的"连码"，但为了区分，这里用"生肖连"或者根据表格内容归类。表格里写的是"连码"，内容是二连肖等。
        // 根据截图，上方导航栏有"连码"和"生肖连"分开。
        // 这里的配置主要用于Order页面的导航。
        // Rules页面表格里把连肖也归为了"连码"组，这可能有点混淆。
        // 我们根据Order页面的需求，将它们分开或合并。
        // Order页面的红圈显示的是"连码"，下面有"二中特"、"三中二"等。
        // 假设"生肖连"是另一个大类。
        games: [
            { id: 'two_link_zodiac', name: '二连肖', desc: '选2个生肖，在当期开出的7个开奖号码对应生肖中。' },
            { id: 'three_link_zodiac', name: '三连肖', desc: '选3个生肖。' },
            { id: 'four_link_zodiac', name: '四连肖', desc: '选4个生肖。' },
            { id: 'five_link_zodiac', name: '五连肖', desc: '选5个生肖。' }
        ]
    }
];
