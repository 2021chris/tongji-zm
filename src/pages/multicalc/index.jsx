
import React, { Component } from 'react';
import styles from './multicalc.module.css';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCalculator, faListOl } from "@fortawesome/free-solid-svg-icons";
import { toast } from 'react-toastify';
import { advert_multicalc } from '../../config/index.js';

import { getBallColor } from '../../utils/lotteryUtils';

import { getAdvertBySeatApi } from '../../api/advertisement/index.js';


export default class MultiCalc extends Component {
    constructor(props) {
        super(props);
        this.state = {
            inputQuantity: null, // Default input quantity
            groupSize: 2, // Default group size
            generatedCount: 0, // Result of top calculation
            selectedBalls: new Set(), // Set of selected ball numbers (1-49)
            resultText: '', // Text for the right panel
            activeTab: 'numbers', // 'numbers' or 'zodiac' (for visual only as per request)
            adertisement: null,
        };
    }

    async componentDidMount() {
        const adertisement = await getAdvertBySeatApi({ seat: 5 });

        if (adertisement != null) {
            this.setState({ adertisement: adertisement });
        }
    }

    // Calculate Combinations C(n, k)
    calculateCombinations = (n, k) => {
        if (k < 0 || k > n) {
            return 0;
        }
        if (k === 0 || k === n) {
            return 1;
        }
        if (k > n / 2) {
            k = n - k;
        }
        let res = 1;
        for (let i = 1; i <= k; i++) {
            res = res * (n - i + 1) / i;
        }
        return Math.round(res);
    }

    // Generate actual combinations array
    getCombinations = (arr, k) => {
        const result = [];
        const f = (prefix, arr) => {
            for (let i = 0; i < arr.length; i++) {
                const newPrefix = prefix.concat(arr[i]);
                if (newPrefix.length === k) {
                    result.push(newPrefix);
                } else {
                    f(newPrefix, arr.slice(i + 1));
                }
            }
        }
        f([], arr);
        return result;
    }

    handleBallClick = (num) => {
        this.setState(prevState => {
            const newSelected = new Set(prevState.selectedBalls);
            if (newSelected.has(num)) {
                newSelected.delete(num);
            } else {
                newSelected.add(num);
            }
            return { selectedBalls: newSelected };
        });
    }

    handleCalculate = () => {
        const { inputQuantity, groupSize, selectedBalls } = this.state;

        let n = parseInt(inputQuantity);
        let topResult = 0;
        // 判断输入框是否有值且合法
        let isInputValid = !isNaN(n) && n >= 2 && n <= 49;

        // 1. Calculate top result if input is valid
        if (isInputValid) {
            topResult = this.calculateCombinations(n, parseInt(groupSize));
        }

        // 2. Calculate bottom result (based on selected balls)
        const selectedArr = Array.from(selectedBalls).sort((a, b) => a - b);
        const k = parseInt(groupSize);
        let resultString = '';
        let hasSelectedBalls = selectedArr.length > 0;

        // 如果输入框无效且没有选择球，则提示
        if (!isInputValid && !hasSelectedBalls) {
            if (inputQuantity && (isNaN(n) || n < 2 || n > 49)) {
                toast.error("请输入有效的号码数量 (2-49)");
            } else {
                toast.error("请输入号码数量或选择号码球");
            }
            return;
        }

        if (hasSelectedBalls) {
            if (selectedArr.length < k) {
                resultString = `选择号码 ${selectedArr.length} 个，少于每组所需 ${k} 个，无法生成复式。`;
            } else {
                const combinations = this.getCombinations(selectedArr, k);
                resultString = `选择号码 ${selectedArr.length} 个，每组包含 ${k} 个号码，共生成 ${combinations.length} 组复式\n\n`;

                // Format as grid/table in text
                // Let's put 4 combinations per line roughly
                let line = [];
                combinations.forEach((combo, index) => {
                    const comboStr = combo.map(num => num.toString().padStart(2, '0')).join('-');
                    line.push(comboStr);
                    if (line.length === 4 || index === combinations.length - 1) {
                        resultString += line.join('    ') + '\n';
                        line = [];
                    }
                });
            }
        }

        this.setState({
            generatedCount: topResult,
            resultText: resultString
        });
    }

    render() {
        const { inputQuantity, groupSize, generatedCount, selectedBalls, resultText, adertisement } = this.state;

        return (
            <div className={styles.container}>
                {/* Left Panel */}
                <div className={styles.leftPanel}>
                    {/* Top Section */}
                    <div className={styles.section}>
                        <div className={styles.headerTitle}>
                            <FontAwesomeIcon icon={faCalculator} className={styles.icon} />
                            按复式投注组数计算
                        </div>
                        <div className={styles.formGroup}>
                            <input
                                type="number"
                                className={styles.input}
                                value={inputQuantity}
                                onChange={(e) => this.setState({ inputQuantity: e.target.value })}
                                placeholder="请输入号码数量 (2-49)"
                                min="2" max="49"
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <select
                                className={styles.select}
                                value={groupSize}
                                placeholder="请选择每注号码个数"
                                onChange={(e) => this.setState({ groupSize: parseInt(e.target.value) })}
                            >
                                {[2, 3, 4, 5, 6, 7].map(n => <option key={n} value={n}>每组{n}个</option>)}
                            </select>
                        </div>
                        <div className={styles.resultBar}>
                            生成全复式 <span className={styles.highlightRed}>{generatedCount}</span> 注
                        </div>
                    </div>

                    {/* Bottom Section */}
                    <div className={styles.section}>
                        <div className={styles.headerRow}>
                            <div className={styles.headerTitle}>
                                <FontAwesomeIcon icon={faListOl} className={styles.icon} />
                                按复式投注组数计算
                            </div>
                            {/* <div className={styles.tabGroup}>
                                <button 
                                    className={`${styles.tabBtn} ${activeTab === 'numbers' ? styles.activeTab : ''}`}
                                    onClick={() => this.setState({activeTab: 'numbers'})}
                                >
                                    选号码
                                </button>
                                <button 
                                    className={`${styles.tabBtn} ${activeTab === 'zodiac' ? styles.activeTab : ''}`}
                                    onClick={() => this.setState({activeTab: 'zodiac'})}
                                >
                                    选生肖
                                </button>
                            </div> */}
                        </div>

                        {/* Ball Grid */}
                        <div className={styles.ballGrid}>
                            {Array.from({ length: 49 }, (_, i) => i + 1).map(num => {
                                const color = getBallColor(num);
                                const isSelected = selectedBalls.has(num);
                                const colorClass = isSelected ? styles[color + 'Selected'] : styles[color];
                                return (
                                    <div
                                        key={num}
                                        className={`${styles.ball} ${colorClass}`}
                                        onClick={() => this.handleBallClick(num)}
                                    >
                                        {num.toString().padStart(2, '0')}
                                    </div>
                                );
                            })}
                        </div>

                        {/* Calculate Button */}
                        <button className={styles.calcButton} onClick={this.handleCalculate}>
                            计 算
                        </button>
                    </div>
                </div>

                {/* Right Panel */}
                <div className={styles.rightPanel}>
                    {/* Top: Result Text */}
                    <div className={styles.resultContainer}>
                        <div className={styles.resultTitle}>计算结果:</div>
                        <textarea
                            className={styles.resultTextarea}
                            value={resultText}
                        />
                    </div>

                    {/* Bottom: Embedded Browser */}
                    <div className={styles.browserContainer}>
                        {adertisement ? (
                            <div 
                                style={{ width: '100%', height: '100%', overflow: 'auto', padding: '10px', background: '#fff' }}
                                dangerouslySetInnerHTML={{ __html: adertisement }} 
                            />
                        ) : (
                            <div style={{
                                width: '100%', 
                                height: '100%', 
                                display: 'flex', 
                                justifyContent: 'center', 
                                alignItems: 'center',
                                color: '#ccc',
                                fontSize: '24px',
                                fontWeight: 'bold'
                            }}>
                                广告位
                            </div>
                        )}

                    </div>
                </div>
            </div>
        );
    }
}
