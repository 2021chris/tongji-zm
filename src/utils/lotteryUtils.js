// 根据数字获取颜色
export const getBallColor = (num) => {
    const n = parseInt(num);
    const reds = [1, 2, 7, 8, 12, 13, 18, 19, 23, 24, 29, 30, 34, 35, 40, 45, 46];
    const blues = [3, 4, 9, 10, 14, 15, 20, 25, 26, 31, 36, 37, 41, 42, 47, 48];
    const greens = [5, 6, 11, 16, 17, 21, 22, 27, 28, 32, 33, 38, 39, 43, 44, 49];

    if (reds.includes(n)) return 'red';
    if (blues.includes(n)) return 'blue';
    if (greens.includes(n)) return 'green';
    return '';
};

// 格式化数字，补零
export const formatNumber = (num) => {
    return num.toString().padStart(2, '0');
};

// 获取生肖对应的号码
export const getZodiacBalls = (year = 2025) => {
    // 这里简单定义一个映射，实际应用可能需要根据年份动态计算
    // 假设2025年是蛇年 (实际2025是蛇年，但农历转换复杂，这里硬编码一套数据作为示例)
    // 顺序：鼠、牛、虎、兔、龙、蛇、马、羊、猴、鸡、狗、猪
    return {
        '鼠': [7, 19, 31, 43],
        '牛': [6, 18, 30, 42],
        '虎': [5, 17, 29, 41],
        '兔': [4, 16, 28, 40],
        '龙': [3, 15, 27, 39],
        '蛇': [2, 14, 26, 38],
        '马': [1, 13, 25, 37, 49],
        '羊': [12, 24, 36, 48],
        '猴': [11, 23, 35, 47],
        '鸡': [10, 22, 34, 46],
        '狗': [9, 21, 33, 45],
        '猪': [8, 20, 32, 44]
    };
};

// 获取色波数据
export const getColorWaveData = () => {
    // 根据规则生成色波数据
    // 红/蓝/绿
    // 单/双/大/小
    // 大: >= 25, 小: <= 24 (49通常不计入大小，或者规则不同，这里假设49为和局或特殊处理)
    // 根据截图，49出现在绿波中。
    // 我们遍历所有号码，根据颜色和特性分组。
    
    const waves = [
        { name: '红单', color: 'red', balls: [], odds: 5.61 },
        { name: '红双', color: 'red', balls: [], odds: 5.06 },
        { name: '红大', color: 'red', balls: [], odds: 6.51 },
        { name: '红小', color: 'red', balls: [], odds: 4.51 },
        { name: '蓝单', color: 'blue', balls: [], odds: 5.61 },
        { name: '蓝双', color: 'blue', balls: [], odds: 5.61 },
        { name: '蓝大', color: 'blue', balls: [], odds: 5.06 },
        { name: '蓝小', color: 'blue', balls: [], odds: 6.51 },
        { name: '绿单', color: 'green', balls: [], odds: 5.61 },
        { name: '绿双', color: 'green', balls: [], odds: 6.51 },
        { name: '绿大', color: 'green', balls: [], odds: 5.61 },
        { name: '绿小', color: 'green', balls: [], odds: 6.51 }
    ];

    for (let i = 1; i <= 49; i++) {
        const color = getBallColor(i);
        const isOdd = i % 2 !== 0;
        const isBig = i >= 25; // 假设25及以上为大
        
        // 49通常是和局，但在截图里，49出现在绿单、绿大中。
        // 所以我们照常处理。
        
        // 找到对应的波色组
        // 单
        if (isOdd) {
            const wave = waves.find(w => w.color === color && w.name.includes('单'));
            if (wave) wave.balls.push(i);
        } else {
            const wave = waves.find(w => w.color === color && w.name.includes('双'));
            if (wave) wave.balls.push(i);
        }
        
        // 大
        if (isBig) {
            const wave = waves.find(w => w.color === color && w.name.includes('大'));
            if (wave) wave.balls.push(i);
        } else {
            const wave = waves.find(w => w.color === color && w.name.includes('小'));
            if (wave) wave.balls.push(i);
        }
    }
    
    return waves;
};

// 获取尾数数据
export const getTailData = () => {
    // 0-9尾
    // 尾数 = 号码 % 10
    const tails = [];
    
    // 1尾到9尾，再加0尾
    // 截图顺序：1尾, 2尾 ... 9尾, 0尾
    const order = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
    
    order.forEach(t => {
        const item = {
            name: `${t}尾`,
            balls: [],
            odds: t === 0 ? 2.0987 : 1.7872 // 截图显示0尾赔率不同
        };
        
        for (let i = 1; i <= 49; i++) {
            if (i % 10 === t) {
                item.balls.push(i);
            }
        }
        
        tails.push(item);
    });
    
    return tails;
};

// 获取生肖连数据 (其实和一肖数据一样，只是赔率不同)
export const getLinkZodiacData = () => {
    // 赔率: 蛇3.35, 其他4.12
    const zodiacMap = getZodiacBalls();
    const zodiacs = Object.keys(zodiacMap);
    
    return zodiacs.map(zodiac => ({
        name: zodiac,
        balls: zodiacMap[zodiac],
        odds: zodiac === '蛇' ? 3.35 : 4.12
    }));
};

// 五行 (Zodiac Element)
export const ZODIAC_ELEMENTS = {
    '金': ['猴', '鸡'],
    '木': ['虎', '兔'],
    '水': ['鼠', '猪'],
    '火': ['蛇', '马'],
    '土': ['牛', '龙', '羊', '狗']
};

// 天地肖
export const ZODIAC_SKY_EARTH = {
    '天肖': ['牛', '兔', '龙', '马', '猴', '猪'],
    '地肖': ['鼠', '虎', '蛇', '羊', '鸡', '狗']
};

// 前后肖
export const ZODIAC_FRONT_BACK = {
    '前肖': ['鼠', '牛', '虎', '兔', '龙', '蛇'],
    '后肖': ['马', '羊', '猴', '鸡', '狗', '猪']
};

// 家禽野兽
export const ZODIAC_DOMESTIC_WILD = {
    '家畜': ['牛', '马', '羊', '鸡', '狗', '猪'],
    '野兽': ['鼠', '虎', '兔', '龙', '蛇', '猴']
};
