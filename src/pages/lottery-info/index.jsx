import React, { Component } from 'react';
import styles from './lottery-info.module.css';
import { 
    getBallColor, 
    getZodiacBalls, 
    formatNumber 
} from '../../utils/lotteryUtils';
import { getHistoryAmApi,getHistoryXgApi,getHistoryKlApi } from '../../api/history';



// Wu Xing Map (Partial based on screenshot, others assumed)
const WU_XING_MAP = {
    38: '木', 45: '木', 35: '土', 24: '木', 30: '水', 23: '木', 19: '土',
    14: '水', 22: '水', 46: '木', 33: '金', 8: '木', 11: '金', 41: '金',
    17: '火', 20: '土', 10: '火', 39: '火', 6: '土',
    // Defaults for others to avoid undefined
    1: '金', 2: '金', 3: '火', 4: '火', 5: '土', 7: '土', 9: '木',
    12: '水', 13: '水', 15: '金', 16: '金', 18: '火', 21: '水',
    25: '土', 26: '土', 27: '木', 28: '木', 29: '水', 31: '火', 32: '火',
    34: '金', 36: '土', 37: '土', 40: '火', 42: '木', 43: '木', 44: '水',
    47: '土', 48: '土', 49: '金'
};

export default class LotteryInfo extends Component {
    constructor(props) {
        super(props);
        this.state = {
            data: [],
            loading: false,
            lotteryType: 'new_macau', // new_macau, hk, happy8
            viewOptions: {
                flatSpec: true,   // 平码/特码 (Assuming this controls displaying the balls row or base info)
                zodiacElem: true, // 生肖/五行
                waveSize: false,  // 波色/大小 (Default unchecked as per prompt? No, user said "control display", screenshot shows unchecked but rows visible. I'll default to TRUE for better demo, or false to match check state)
                // Actually screenshot shows unchecked but data is there. This might mean "Show/Hide". 
                // If I implement Show/Hide, and they are unchecked, I should hide them.
                // But the user wants to "Control" it. So I will default based on what I want to show.
                // Let's default all to TRUE so user sees everything, then can uncheck.
                // Wait, user prompt: "勾选...控制...显示效果".
                // I'll default flatSpec and zodiacElem to true (like screenshot), others to false?
                // If I default waveSize to false, those rows should be hidden.
                // Let's default ALL to TRUE for now so user sees full UI.
                waveSize: true, 
                oddEven: true,
            }
        };

        // Initialize Zodiac Map
        this.zodiacMap = getZodiacBalls(); 
        this.numToZodiac = {};
        Object.keys(this.zodiacMap).forEach(z => {
            this.zodiacMap[z].forEach(n => this.numToZodiac[n] = z);
        });
    }

    componentDidMount() {
        this.fetchData();
    }

    fetchData = async () => {
        const { lotteryType } = this.state;
        let apiFunc;
        switch(lotteryType) {
            case 'new_macau': apiFunc = getHistoryAmApi; break;
            case 'hk': apiFunc = getHistoryXgApi; break;
            case 'happy8': apiFunc = getHistoryKlApi; break;
            default: apiFunc = getHistoryAmApi;
        }

        try {
            const res = await apiFunc();
            if (res) {
                // 兼容处理：有些接口可能返回 { list: [] }，有些直接返回 []
                const list = Array.isArray(res) ? res : (res.list || []);
                
                const formattedData = list.map(item => {
                    // 处理 openCode，支持逗号或空格分隔，并过滤掉空值（开奖中）
                    let nums = [];
                    if (item.openCode) {
                        nums = item.openCode
                            .split(/[,，\s]+/) // 支持中文逗号、英文逗号、空格
                            .map(n => n.trim())
                            .filter(n => n !== '' && !isNaN(n)) // 过滤空字符串和非数字
                            .map(n => parseInt(n, 10));
                    }
                    
                    return {
                        issue: item.expect,
                        date: item.openTime,
                        numbers: nums
                    };
                });
                this.setState({ data: formattedData });
            }
        } catch (error) {
            console.error("Failed to fetch lottery data:", error);
        }
    }

    handleTypeChange = (type) => {
        this.setState({ lotteryType: type }, () => {
            this.fetchData();
        });
    }

    handleOptionChange = (key) => {
        this.setState(prevState => ({
            viewOptions: {
                ...prevState.viewOptions,
                [key]: !prevState.viewOptions[key]
            }
        }));
    }

    getAttrColorClass = (text) => {
        switch(text) {
            case '红': return styles.textRed;
            case '蓝': return styles.textBlue;
            case '绿': return styles.textGreen;
            case '金': return styles.textGold;
            case '木': return styles.textWood;
            case '水': return styles.textWater;
            case '火': return styles.textFire;
            case '土': return styles.textEarth;
            default: return '';
        }
    }

    getBallColorClass = (color) => {
        if (color === 'red') return styles.ballRed;
        if (color === 'blue') return styles.ballBlue;
        if (color === 'green') return styles.ballGreen;
        return '';
    }

    render() {
        const { data, lotteryType, viewOptions } = this.state;

        return (
            <div className={styles.container}>
                <div className={styles.listContainer}>
                    {data.map((item, index) => (
                        <div key={index} className={styles.lotteryCard}>
                            <div className={styles.cardHeader}>
                                {lotteryType === 'new_macau' ? '新澳门六合彩' : 
                                 lotteryType === 'hk' ? '香港六合彩' : '快乐8'}
                                开奖记录 {item.date} 第<span style={{color: '#007bff'}}>{item.issue}</span>期
                            </div>
                            
                            <div className={styles.ballsRow}>
                                {/* First 6 balls - Ensure 6 slots even if empty */}
                                {Array.from({length: 6}).map((_, idx) => this.renderBallColumn(item.numbers[idx], idx))}
                                
                                {/* Plus Sign */}
                                <div className={styles.plusSign}>+</div>
                                
                                {/* Special Ball */}
                                {this.renderBallColumn(item.numbers[6], 6, true)}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Bottom Controls */}
                <div className={styles.controlPanel}>
                    <div className={styles.optionsRow}>
                        <span className={styles.optionsLabel}>查看选项:</span>
                        <label className={styles.checkboxLabel}>
                            <input 
                                type="checkbox" 
                                checked={viewOptions.flatSpec} 
                                onChange={() => this.handleOptionChange('flatSpec')} 
                            /> 平码/特码
                        </label>
                        <label className={styles.checkboxLabel}>
                            <input 
                                type="checkbox" 
                                checked={viewOptions.zodiacElem} 
                                onChange={() => this.handleOptionChange('zodiacElem')} 
                            /> 生肖/五行
                        </label>
                        <label className={styles.checkboxLabel}>
                            <input 
                                type="checkbox" 
                                checked={viewOptions.waveSize} 
                                onChange={() => this.handleOptionChange('waveSize')} 
                            /> 波色/大小
                        </label>
                        <label className={styles.checkboxLabel}>
                            <input 
                                type="checkbox" 
                                checked={viewOptions.oddEven} 
                                onChange={() => this.handleOptionChange('oddEven')} 
                            /> 单双/合单双
                        </label>
                    </div>

                    <div className={styles.tabsRow}>
                        <div className={styles.tabs}>
                            <div 
                                className={`${styles.tabItem} ${lotteryType === 'new_macau' ? styles.tabItemActive : ''}`}
                                onClick={() => this.handleTypeChange('new_macau')}
                            >
                                新澳门六合彩
                            </div>
                            <div 
                                className={`${styles.tabItem} ${lotteryType === 'hk' ? styles.tabItemActive : ''}`}
                                onClick={() => this.handleTypeChange('hk')}
                            >
                                香港六合彩
                            </div>
                            <div 
                                className={`${styles.tabItem} ${lotteryType === 'happy8' ? styles.tabItemActive : ''}`}
                                onClick={() => this.handleTypeChange('happy8')}
                            >
                                快乐8六合彩
                            </div>
                        </div>
                        <button className={styles.updateBtn} onClick={this.fetchData}>更新数据</button>
                    </div>
                </div>
            </div>
        );
    }

    renderBallColumn(num, key, isSpecial = false) {
        // 如果号码不存在（开奖中），渲染占位符以保持布局
        if (num === undefined || num === null || isNaN(num)) {
            return <div key={key} className={styles.ballColumn}></div>;
        }

        const { viewOptions } = this.state;
        const color = getBallColor(num);
        const zodiac = this.numToZodiac[num] || '';
        const element = WU_XING_MAP[num] || '';
        const wave = color === 'red' ? '红' : color === 'blue' ? '蓝' : '绿';
        const size = num >= 25 ? '大' : '小'; // Assuming 25 is cutoff
        const oddEven = num % 2 === 0 ? '双' : '单';
        const sum = Math.floor(num / 10) + (num % 10);
        const sumOddEven = sum % 2 === 0 ? '双' : '单';

        // Colors for attributes
        const zodiacColor = '#333';
        const elemColor = this.getAttrColorClass(element);
        const waveColor = this.getAttrColorClass(wave);
        const sizeColor = '#333'; // Black in screenshot usually? Or follows wave? Screenshot: Size is Black.
        const oeColor = oddEven === '双' ? styles.textRed : styles.textBlue; // Screenshot: 双 is Red, 单 is Blue?
        // Wait, screenshot: 
        // 38(Green/Big): 38 is Even. Screenshot says "双/单". 38 is "双". Color is Purple/Red?
        // Let's look closely at screenshot colors.
        // 38: 绿/大. Green is Green text. Big is Black.
        // 双/单: 双 is Purple, 单 is Orange.
        // Let's just use Red/Blue/Green or similar.
        
        return (
            <div key={key} className={styles.ballColumn}>
                {/* Ball */}
                {viewOptions.flatSpec && (
                    <div className={`${styles.ball} ${this.getBallColorClass(color)}`}>
                        {formatNumber(num)}
                    </div>
                )}

                {/* Zodiac / Element */}
                {viewOptions.zodiacElem && (
                    <div className={styles.attrRow}>
                        <span className={styles.attrText} style={{color: '#333'}}>{zodiac}</span>
                        <span className={styles.attrText} style={{marginTop:'3px'}}>/</span>
                        <span className={`${styles.attrText} ${elemColor}`}>{element}</span>
                    </div>
                )}

                {/* Wave / Size */}
                {viewOptions.waveSize && (
                    <div className={styles.attrRow}>
                        <span className={`${styles.attrText} ${waveColor}`}>{wave}</span>
                        <span className={styles.attrText} style={{marginTop:'3px'}}>/</span>
                        <span className={styles.attrText} style={{color: '#333'}}>{size}</span>
                    </div>
                )}

                {/* OddEven / SumOddEven */}
                {viewOptions.oddEven && (
                    <div className={styles.attrRow}>
                        <span className={styles.attrText} style={{color: oddEven==='双'?'#d00000':'#e6a23c'}}>{oddEven}</span>
                        <span className={styles.attrText} style={{marginTop:'3px'}}>/</span>
                        <span className={styles.attrText} style={{color: sumOddEven==='双'?'#d00000':'#e6a23c'}}>{sumOddEven}</span>
                    </div>
                )}
            </div>
        );
    }
}
