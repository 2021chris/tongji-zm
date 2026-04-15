import React, { Component } from 'react';
import styles from './calculator.module.css';
import store from 'store';
import { toast } from 'react-toastify';
import { ATTR_CONTENT_KEY } from '../../config';

// 波色定义
const RED_BO = [1, 2, 7, 8, 12, 13, 18, 19, 23, 24, 29, 30, 34, 35, 40, 45, 46];
const BLUE_BO = [3, 4, 9, 10, 14, 15, 20, 25, 26, 31, 36, 37, 41, 42, 47, 48];
const GREEN_BO = [5, 6, 11, 16, 17, 21, 22, 27, 28, 32, 33, 38, 39, 43, 44, 49];

const ZODIACS = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪'];

// 属性按钮列表
// 第一部分：前三排（5列）
const ATTR_PART_1 = [
    '红', '绿', '蓝', '单', '大',
    '红单', '绿单', '蓝单', '双', '小',
    '红双', '绿双', '蓝双', '大单', '小单',
];

// 第二部分：第四排（6列）
const ATTR_PART_2 = [
    '合单', '合双', '大尾', '小尾', '大双', '小双'
];

// 第三部分：剩余按钮（5列）
const ATTR_PART_3 = [
    '合大', '合小', '01合', '02合', '03合',
    '04合', '05合', '06合', '07合', '08合',
    '09合', '10合', '11合', '12合', '13合',
    '0头', '1头', '2头', '3头', '4头',
    '0头单', '1头单', '2头单', '3头单', '4头单',
    '0头双', '1头双', '2头双', '3头双', '4头双',
    '0合尾', '1合尾', '2合尾', '3合尾', '4合尾',
    '5合尾', '6合尾', '7合尾', '8合尾', '9合尾',
    '3余0', '3余1', '3余2', '4余0', '4余1',
    '4余2', '4余3', '6余0', '6余1', '6余2',
    '6余3', '6余4', '6余5', '7余0', '7余1',
    '7余2', '7余3', '7余4', '7余5', '7余6',
    '0尾', '1尾', '2尾', '3尾', '4尾',
];

// 修正属性按钮布局，尽可能匹配截图
// 截图：
// 1: 红 绿 蓝 单 大
// 2: 红单 绿单 蓝单 双 小
// 3: 红双 绿双 蓝双 大单 小单
// 4: 合单 合双 大尾 小尾 大双 小双 (这里有6个？截图看起来是5列，最后一个可能是被挤下去了或者特例)
// 实际上图里的"大双 小双"是在第四行最后两个。
// 让我们仔细看图。
// Row 4: 合单 合双 大尾 小尾 大双 小双 -> 好像是6个，或者"大双/小双"是两个按钮。
// 假设是网格，我们尽量按5列排。

const CALCULATOR_INPUT_DATA = 'calculator_input_data';
const CALCULATOR_RESULT_DATA = 'calculator_result_data';

export default class Calculator extends Component {
    constructor(props) {
        super(props);
        this.state = {
            inputData: store.get(CALCULATOR_INPUT_DATA) || '',
            resultData: store.get(CALCULATOR_RESULT_DATA) || '',
            selectedBalls: [], // 选中的球
            rangeStart: '',
            rangeEnd: '',
            filterParentheses: true, // 默认勾选过滤括号内容
        };
    }

    componentWillUnmount() {
        const { inputData, resultData } = this.state;
        store.set(CALCULATOR_INPUT_DATA, inputData);
        store.set(CALCULATOR_RESULT_DATA, resultData);
    }

    getBallColorClass = (num) => {
        if (RED_BO.includes(num)) return styles.ballRed;
        if (BLUE_BO.includes(num)) return styles.ballBlue;
        if (GREEN_BO.includes(num)) return styles.ballGreen;
        return '';
    }

    handleBallClick = (num) => {
        // 选中或取消选中球的逻辑
        console.log("Clicked ball:", num);
        
        // 格式化数字，补0
        const formattedNum = num < 10 ? `0${num}` : `${num}`;
        
        // 获取当前的inputData
        const { inputData } = this.state;
        
        let newData;
        if (!inputData) {
            // 如果textArea中无内容，则放最前面
            newData = formattedNum;
        } else {
            // 如果里面有内容则先添加一个空格后再写入
            newData = `${inputData} ${formattedNum}`;
        }
        
        this.setState({ inputData: newData });
    }

    handleBtnClick = (text) => {
        // 获取当前的inputData
        const { inputData } = this.state;
        
        // 特殊处理"段"按钮
        if (text === '段') {
            const { rangeStart, rangeEnd } = this.state;
            const start = parseInt(rangeStart);
            const end = parseInt(rangeEnd);

            if (!isNaN(start) && !isNaN(end) && start >= 1 && end <= 49 && start < end) {
                let rangeNums = [];
                for (let i = start; i <= end; i++) {
                    rangeNums.push(i < 10 ? `0${i}` : `${i}`);
                }
                const rangeStr = rangeNums.join(' ');
                
                let newData;
                if (!inputData) {
                    newData = rangeStr;
                } else {
                    newData = `${inputData} ${rangeStr}`;
                }
                this.setState({ inputData: newData });
            } else {
                // 可以添加错误提示，或者不做任何操作
                console.log('Invalid range');
            }
            return;
        }

        let newData;
        if (!inputData) {
            // 如果textArea中无内容，则放最前面
            newData = text;
        } else {
            // 如果里面有内容则先添加一个空格后再写入
            newData = `${inputData} ${text}`;
        }
        
        this.setState({ inputData: newData });
    }

    handleStatClick = () => {
        const { inputData, filterParentheses } = this.state;
        if (!inputData) return;

        let processedData = inputData;
        if (filterParentheses) {
            // 过滤括号及其内容 (中文括号和英文括号)
            processedData = processedData.replace(/（[^）]*）/g, '').replace(/\([^)]*\)/g, '');
        } else {
            // 仅仅将括号本身替换为空格，保留内容
            processedData = processedData.replace(/[（）()]/g, ' ');
        }

        // 第一步：获取store中ATTR_CONTENT_KEY对应的值，用于构建属性词映射
        // 必须先解析属性映射，以便在遍历时能识别属性词
        const attrContent = store.get(ATTR_CONTENT_KEY);
        const attrMap = {};
        const categoryMap = {}; 
        let currentCategory = '';

        if (attrContent) {
            const lines = attrContent.split('\n');
            lines.forEach(line => {
                const trimmedLine = line.trim();
                if (trimmedLine) {
                    if (trimmedLine.startsWith('〓〓【') && trimmedLine.endsWith('】〓〓')) {
                        currentCategory = trimmedLine.replace(/〓/g, '').replace(/【|】/g, ''); 
                        if (currentCategory.endsWith('类')) {
                            currentCategory = currentCategory.slice(0, -1) + '统计';
                        } else {
                            currentCategory += '统计';
                        }
                    } else {
                        const parts = trimmedLine.split('：'); 
                        if (parts.length === 2) {
                            const key = parts[0].trim();
                            const value = parts[1].trim();
                            attrMap[key] = value;
                            if (currentCategory) {
                                categoryMap[key] = currentCategory;
                            }
                        }
                    }
                }
            });
        }

        const tokenize = (s) => (s || '').split(/[\s,，]+/).map(t => t.trim()).filter(Boolean);
        const isValidNumToken = (t) => /^\d{1,2}$/.test(t) && (() => {
            const n = parseInt(t, 10);
            return n >= 1 && n <= 49;
        })();
        const toTwoDigit = (n) => (n < 10 ? `0${n}` : `${n}`);

        const resolveAttr = (key, visiting) => {
            if (!attrMap[key]) return null;
            if (visiting.has(key)) return [];
            visiting.add(key);

            const raw = attrMap[key];
            const tokens = tokenize(raw);

            const explicitNums = new Set();
            const conditionSets = [];

            tokens.forEach(t => {
                if (isValidNumToken(t)) {
                    explicitNums.add(toTwoDigit(parseInt(t, 10)));
                    return;
                }
                if (attrMap[t]) {
                    const resolved = resolveAttr(t, visiting) || [];
                    conditionSets.push(new Set(resolved));
                }
            });

            let outSet;
            if (conditionSets.length === 0) {
                outSet = new Set(explicitNums);
            } else if (conditionSets.length === 1 && explicitNums.size === 0) {
                outSet = conditionSets[0];
            } else {
                outSet = new Set(conditionSets[0]);
                for (let i = 1; i < conditionSets.length; i++) {
                    const s = conditionSets[i];
                    outSet = new Set(Array.from(outSet).filter(x => s.has(x)));
                }
                if (explicitNums.size > 0) {
                    outSet = new Set(Array.from(outSet).filter(x => explicitNums.has(x)));
                }
            }

            visiting.delete(key);
            return Array.from(outSet).sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
        };

        // 第二步：使用滑动窗口逻辑解析输入
        // 规则：从左到右逐位遍历，按连续两位为一个检测单元，筛选出符合01-49（含首尾）的两位数字
        // 遍历规则为每次检测后向右移动 1 位
        
        const inputArr = [];
        const rawStr = processedData;
        const maxAttrKeyLen = Object.keys(attrMap).reduce((m, k) => Math.max(m, k.length), 0);

        for (let i = 0; i < rawStr.length; i++) {
            // 1. 检查数字 (01-49)
            if (i + 1 < rawStr.length) {
                const twoChars = rawStr.substring(i, i + 2);
                // 仅识别两位有效数字（小于 10 的数需以 0 开头补为两位，如 05、09）
                // 单独 1 位数字不参与检测
                if (/^\d{2}$/.test(twoChars)) {
                    const num = parseInt(twoChars, 10);
                    if (num >= 1 && num <= 49) {
                        inputArr.push(twoChars);
                    }
                }
            }

            // 2. 检查属性词 (优先匹配最长的)
            if (attrContent && maxAttrKeyLen > 0) {
                for (let len = maxAttrKeyLen; len >= 1; len--) {
                    if (i + len <= rawStr.length) {
                        const sub = rawStr.substring(i, i + len);
                        if (attrMap[sub]) {
                            inputArr.push(sub);
                            i += len - 1;
                            break;
                        }
                    }
                }
            }
        }

        // 收集输入的属性词，用于分类统计
        const inputCategories = {}; // categoryName -> { key -> count }

        // 替换逻辑 & 收集分类信息
        const resultArr = inputArr.map(item => {
            // 检查item是否在映射表中（即是否为属性词）
            if (attrMap[item]) {
                // 这是一个属性词，进行分类统计
                const category = categoryMap[item];
                if (category) {
                    if (!inputCategories[category]) {
                        inputCategories[category] = {};
                    }
                    if (!inputCategories[category][item]) {
                        inputCategories[category][item] = 0;
                    }
                    inputCategories[category][item]++;
                }
                const resolved = resolveAttr(item, new Set());
                if (resolved && resolved.length > 0) {
                    return resolved.join(' ');
                }
                return attrMap[item];
            }
            return item;
        });

        // 展平数组，处理可能包含多个数字的字符串
        const flattenedStr = resultArr.join(' ');
        const allNumbers = flattenedStr.split(/\s+/).filter(s => s);
        
        // 统计 01-49 出现的次数
        const counts = {};
        // 初始化 01-49
        for (let i = 1; i <= 49; i++) {
            const key = i < 10 ? `0${i}` : `${i}`;
            counts[key] = 0;
        }
        
        // 计数
        allNumbers.forEach(num => {
            // 确保只统计 01-49 范围内的数字
            if (counts.hasOwnProperty(num)) {
                counts[num]++;
            }
        });
        
        // 按次数分组
        const frequencyMap = {}; 
        Object.keys(counts).forEach(num => {
            const count = counts[num];
            if (!frequencyMap[count]) {
                frequencyMap[count] = [];
            }
            frequencyMap[count].push(num);
        });
        
        // 构建结果字符串
        let resultString = `【号码数据】（共${allNumbers.length}码）\n\n`;
        
        // 1. 输出号码统计
        const distinctCounts = Object.keys(frequencyMap).map(Number).sort((a, b) => a - b);
        distinctCounts.forEach(count => {
            const nums = frequencyMap[count].sort(); // 号码排序
            // 格式化次数
            const countStr = (count < 10 ? `0${count}` : `${count}`)
                .split('')
                .map(char => String.fromCharCode(char.charCodeAt(0) + 65248))
                .join('');
            resultString += `〖${countStr}次〗${nums.join(' ')}  (共${nums.length}码)\n`;
        });

        // 2. 输出分类统计
        // 按照输入顺序或预定顺序输出分类？这里简单按分类名排序输出
        Object.keys(inputCategories).forEach(category => {
            const items = inputCategories[category];
            const totalCount = Object.values(items).reduce((sum, c) => sum + c, 0);
            
            // 格式化总次数为全角
            const totalCountStr = `${totalCount}`
                .split('')
                .map(char => String.fromCharCode(char.charCodeAt(0) + 65248))
                .join('');

            resultString += `\n【${category}】(总次数:${totalCountStr}次)\n`;

            // 统计该分类下各属性词出现的次数
            // 反转 items: count -> [keys]
            const catFreqMap = {};
            // 初始化，将所有可能的次数（从0开始）都包括进去，或者至少包括0次
            // 但这里我们只知道出现的，没出现的需要从 attrMap 中找出该分类下所有的 key，然后看哪些没出现
            
            // 找出该分类下所有的key
            const allKeysInCategory = Object.keys(categoryMap).filter(k => categoryMap[k] === category);
            
            // 补全 count为0 的key
            allKeysInCategory.forEach(key => {
                if (!items[key]) {
                    items[key] = 0;
                }
            });

            Object.keys(items).forEach(key => {
                const count = items[key];
                if (!catFreqMap[count]) {
                    catFreqMap[count] = [];
                }
                catFreqMap[count].push(key);
            });

            const catCounts = Object.keys(catFreqMap).map(Number).sort((a, b) => a - b);
            catCounts.forEach(count => {
                 const keys = catFreqMap[count]; // 属性词不排序，或保持原序
                 // 格式化次数
                 const countStr = (count < 10 ? `0${count}` : `${count}`)
                    .split('')
                    .map(char => String.fromCharCode(char.charCodeAt(0) + 65248))
                    .join('');
                 resultString += `〖${countStr}次〗${keys.join(' ')}\n`;
            });
        });

        this.setState({ resultData: resultString });
    }

    handleCopyResult = () => {
        const { resultData } = this.state;
        if (!resultData) {
            toast.error('无统计结果');
            return;
        }
        
        navigator.clipboard.writeText(resultData).then(() => {
            toast.success('复制成功');
        }).catch(err => {
            console.error('Failed to copy: ', err);
            toast.error('复制失败');
        });
    }

    handleCopyToMemo = async () => {
        const { resultData } = this.state;
        if (!resultData) {
            toast.error('无统计结果');
            return;
        }

        const now = new Date();
        const timeStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
        
        // 内容 + 换行 + 时间
        const contentToAppend = `${resultData}\n${timeStr}`;

        try {
            const result = await window.electron.invoke('append-memo', { content: contentToAppend });
            if (result.success) {
                toast.success('操作成功');
            } else {
                toast.error(result.message || '操作失败');
            }
        } catch (error) {
            console.error(error);
            toast.error('操作失败');
        }
    }

    render() {
        return (
            <div className={styles.container}>
                {/* 左侧面板 */}
                <div className={styles.leftPanel}>
                    <div className={styles.inputGroup}>
                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                            <label className={styles.inputLabel}>统计数据：</label>
                            <label style={{fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', color: '#007bff'}}>
                                <input 
                                    type="checkbox" 
                                    checked={this.state.filterParentheses}
                                    onChange={(e) => this.setState({filterParentheses: e.target.checked})}
                                    style={{marginRight: '4px', cursor: 'pointer', width: '16px', height: '16px'}}
                                />
                                过滤括号内容
                            </label>
                        </div>
                        <textarea 
                            className={styles.textArea} 
                            value={this.state.inputData}
                            onChange={(e) => this.setState({inputData: e.target.value})}
                        />
                    </div>
                    <div className={styles.inputGroup}>
                        <label className={`${styles.inputLabel} ${styles.labelResult}`}>统计结果：</label>
                        <textarea 
                            className={styles.textArea}
                            value={this.state.resultData}
                        />
                    </div>
                </div>

                {/* 中间面板：属性按钮 */}
                <div className={styles.middlePanel}>
                    <div className={styles.attrScrollContainer}>
                        {/* 第一部分：5列 */}
                        <div className={styles.attrGrid}>
                            {ATTR_PART_1.map((btn, index) => (
                                <div key={index} className={styles.attrBtn} onClick={() => this.handleBtnClick(btn)}>{btn}</div>
                            ))}
                        </div>
                        
                        {/* 第二部分：6列 */}
                        <div className={styles.attrGrid6}>
                            {ATTR_PART_2.map((btn, index) => (
                                <div key={index} className={styles.attrBtn} onClick={() => this.handleBtnClick(btn)}>{btn}</div>
                            ))}
                        </div>

                        {/* 第三部分：5列 */}
                        <div className={styles.attrGrid}>
                            {ATTR_PART_3.map((btn, index) => (
                                <div key={index} className={styles.attrBtn} onClick={() => this.handleBtnClick(btn)}>{btn}</div>
                            ))}
                        </div>
                    </div>
                    
                    <div className={styles.actionBtnGroup}>
                        <button className={styles.largeBtn} onClick={this.handleCopyResult}>复制统计结果</button>
                        <button className={styles.largeBtn} onClick={this.handleCopyToMemo}>复制到备忘录</button>
                    </div>
                </div>

                {/* 右侧面板 */}
                <div className={styles.rightPanel}>
                    <div className={styles.rightTopScroll}>
                        {/* 生肖 */}
                        <div className={styles.zodiacGrid}>
                            {ZODIACS.map((z, i) => (
                                <div key={i} className={styles.zodiacBtn} onClick={() => this.handleBtnClick(z)}>{z}</div>
                            ))}
                        </div>

                        {/* 号码球 */}
                        <div className={styles.ballGrid}>
                            {Array.from({length: 49}, (_, i) => i + 1).map(num => (
                                <div 
                                    key={num} 
                                    className={`${styles.ball} ${this.getBallColorClass(num)}`}
                                    onClick={() => this.handleBallClick(num)}
                                >
                                    {num}
                                </div>
                            ))}
                        </div>

                        {/* 底部控制 */}
                        <div className={styles.controlGrid}>
                            {/* 这里模拟图中的段位等按钮，简化处理 */}
                            <div className={styles.controlRow} style={{gridColumn: '1 / span 5'}}>
                                <input 
                                    type="text" 
                                    className={styles.rangeInput} 
                                    value={this.state.rangeStart}
                                    onChange={(e) => this.setState({rangeStart: e.target.value})}
                                />
                                <span style={{alignSelf:'center', fontSize: '12px'}}>至</span>
                                <input 
                                    type="text" 
                                    className={styles.rangeInput} 
                                    value={this.state.rangeEnd}
                                    onChange={(e) => this.setState({rangeEnd: e.target.value})}
                                />
                                <div className={styles.controlBtn} onClick={() => this.handleBtnClick('段')}>段</div>
                                <div className={styles.controlBtn} onClick={() => this.handleBtnClick('1段')}>1段</div>
                                <div className={styles.controlBtn} onClick={() => this.handleBtnClick('2段')}>2段</div>
                            </div>
                            
                            <div className={styles.controlBtn} onClick={() => this.handleBtnClick('3段')}>3段</div>
                            <div className={styles.controlBtn} onClick={() => this.handleBtnClick('4段')}>4段</div>
                            <div className={styles.controlBtn} onClick={() => this.handleBtnClick('5段')}>5段</div>
                            <div className={styles.controlBtn} onClick={() => this.handleBtnClick('6段')}>6段</div>
                            <div className={styles.controlBtn} onClick={() => this.handleBtnClick('7段')}>7段</div>

                            <div className={styles.controlBtn} onClick={() => this.handleBtnClick('金')}>金</div>
                            <div className={styles.controlBtn} onClick={() => this.handleBtnClick('木')}>木</div>
                            <div className={styles.controlBtn} onClick={() => this.handleBtnClick('水')}>水</div>
                            <div className={styles.controlBtn} onClick={() => this.handleBtnClick('火')}>火</div>
                            <div className={styles.controlBtn} onClick={() => this.handleBtnClick('土')}>土</div>

                            <div className={styles.controlBtn} onClick={() => this.handleBtnClick('5尾')}>5尾</div>
                            <div className={styles.controlBtn} onClick={() => this.handleBtnClick('6尾')}>6尾</div>
                            <div className={styles.controlBtn} onClick={() => this.handleBtnClick('7尾')}>7尾</div>
                            <div className={styles.controlBtn} onClick={() => this.handleBtnClick('8尾')}>8尾</div>
                            <div className={styles.controlBtn} onClick={() => this.handleBtnClick('9尾')}>9尾</div>
                        </div>
                    </div>

                    <div className={styles.rightBottomArea}>
                        <div className={styles.bottomActions}>
                            <button className={styles.clearBtn} onClick={() => {
                                this.setState({ inputData: '', resultData: '' });
                                store.remove(CALCULATOR_INPUT_DATA);
                                store.remove(CALCULATOR_RESULT_DATA);
                            }}>清 空</button>
                            <button className={styles.scrollBtn}>
                                <span>上</span>
                                <span>下</span>
                            </button>
                        </div>
                        
                        <button className={styles.statBtn} onClick={this.handleStatClick}>统 计</button>
                    </div>

                </div>
            </div>
        );
    }
}
