
import React, { Component } from 'react';
import styles from './home.module.css';
import localStore from 'store';
import { 
    getBallColor, 
    getZodiacBalls, 
    formatNumber, 
    ZODIAC_SKY_EARTH, 
    ZODIAC_FRONT_BACK, 
    ZODIAC_DOMESTIC_WILD 
} from '../../utils/lotteryUtils';
import { toast } from 'react-toastify';
import { getAdvertBySeatApi } from '../../api/advertisement/index.js';
import { ATTR_CONTENT_KEY } from '../../config';

export default class Home extends Component {
    constructor(props) {
        super(props);
        this.state = {
            activeNumbers: new Set(Array.from({length: 49}, (_, i) => i + 1)),
            filters: {}, // map of filterKey -> boolean
            manualInput: '',
            manualMode: 'kill', // 'kill', 'pick', 'accumulate'
            adertisement:null,
        };
        
        // Pre-calculate mapping for performance
        this.zodiacMap = getZodiacBalls(); // Zodiac -> [numbers]
        this.numberToZodiac = {}; // Number -> Zodiac
        Object.keys(this.zodiacMap).forEach(z => {
            this.zodiacMap[z].forEach(n => this.numberToZodiac[n] = z);
        });
        
        // Determine column headers based on mapping
        // We need 12 columns. We find which Zodiac contains '1'.
        // Wait, Image has specific order: Dragon, Rabbit...
        // If we want to be dynamic:
        // Column 1 is the Zodiac of Number 1.
        // Column 2 is the Zodiac of Number 2.
        // ...
        // Column 12 is the Zodiac of Number 12.
        this.headers = [];
        for(let i=1; i<=12; i++) {
            this.headers.push(this.numberToZodiac[i]);
        }

        this.elementNumberMap = this.buildElementNumberMap(localStore.get(ATTR_CONTENT_KEY));
    }

    buildElementNumberMap = (attrContent) => {
        const map = {};
        if (!attrContent) return map;
        const lines = attrContent.split('\n').map(l => l.trim()).filter(Boolean);
        let inSection = false;
        for (const line of lines) {
            if (line.startsWith('〓〓【') && line.endsWith('】〓〓')) {
                const sectionName = line.replace(/〓/g, '').replace(/【|】/g, '');
                inSection = sectionName === '五行类';
                continue;
            }
            if (!inSection) continue;
            const parts = line.split('：');
            if (parts.length !== 2) continue;
            const key = parts[0].trim();
            const tokens = parts[1].trim().split(/[\s,，]+/).map(t => t.trim()).filter(Boolean);
            const set = new Set();
            tokens.forEach(t => {
                if (/^\d{1,2}$/.test(t)) {
                    const n = parseInt(t, 10);
                    if (!isNaN(n) && n >= 1 && n <= 49) set.add(n);
                }
            });
            if (key) map[key] = set;
        }
        return map;
    }

    async componentDidMount() {
        const adertisement = await getAdvertBySeatApi({ seat:4 });
        
        if(adertisement != null) {
            this.setState({ adertisement: adertisement });
        }
    }

    toggleFilter = (key) => {
        this.setState(prevState => {
            const newFilters = { ...prevState.filters };
            if (newFilters[key]) {
                delete newFilters[key];
            } else {
                newFilters[key] = true;
            }
            return { filters: newFilters };
        }, this.recalculateActiveNumbers);
    }

    recalculateActiveNumbers = () => {
        const { filters } = this.state;
        const newActive = new Set();
        
        for (let i = 1; i <= 49; i++) {
            let killed = false;
            
            // Iterate all active filters
            for (const key in filters) {
                if (this.checkFilter(i, key)) {
                    killed = true;
                    break;
                }
            }
            
            if (!killed) {
                newActive.add(i);
            }
        }
        
        this.setState({ activeNumbers: newActive });
    }

    // Returns TRUE if the number matches the KILL condition (should be removed)
    checkFilter = (num, key) => {
        const zodiac = this.numberToZodiac[num];
        
        // 1. 杀大小尾、尾数
        if (key === 'tail_big') return num % 10 >= 5; // 5-9
        if (key === 'tail_small') return num % 10 <= 4; // 0-4
        if (key.startsWith('tail_')) { // tail_0, tail_1...
            const t = parseInt(key.split('_')[1]);
            return num % 10 === t;
        }

        // 2. 杀合数 (Sum of digits)
        const sum = Math.floor(num / 10) + (num % 10);
        if (key === 'sum_single') return sum % 2 !== 0;
        if (key === 'sum_double') return sum % 2 === 0;
        if (key === 'sum_big') return sum >= 7; // Assuming >= 7 is Big (1-13 range, 7 is mid? or 1-12? 49 is 13)
        if (key === 'sum_small') return sum <= 6;
        if (key === 'sum_13') return sum === 13;
        if (key.startsWith('sum_num_')) {
            const s = parseInt(key.split('_')[2]);
            return sum === s;
        }

        // 3. 杀大小、半波
        if (key === 'big') return num >= 25;
        if (key === 'small') return num <= 24;
        const color = getBallColor(num);
        if (key === 'red_single') return color === 'red' && num % 2 !== 0;
        if (key === 'red_double') return color === 'red' && num % 2 === 0;
        if (key === 'blue_single') return color === 'blue' && num % 2 !== 0;
        if (key === 'blue_double') return color === 'blue' && num % 2 === 0;
        if (key === 'green_single') return color === 'green' && num % 2 !== 0;
        if (key === 'green_double') return color === 'green' && num % 2 === 0;

        // 4. 杀半头 (Head: 0-4)
        const head = Math.floor(num / 10);
        if (key.startsWith('head_')) {
            const parts = key.split('_');
            const h = parseInt(parts[1]);
            if (parts.length === 2) return head === h; // head_0
            if (parts[2] === 'single') return head === h && num % 2 !== 0; // head_0_single
            if (parts[2] === 'double') return head === h && num % 2 === 0; // head_0_double
        }

        // 5. 杀合尾 (Sum Tail)
        const sumTail = sum % 10;
        if (key.startsWith('sumtail_')) {
            const t = parseInt(key.split('_')[1]);
            return sumTail === t;
        }

        // 6. 杀五行 (Zodiac Element)
        if (key.startsWith('elem_z_')) {
            const elem = key.split('_')[2]; // elem_z_金
            const set = this.elementNumberMap[elem];
            return set ? set.has(num) : false;
        }
        if (key.startsWith('elem_n_')) {
            const elem = key.split('_')[2];
            const set = this.elementNumberMap[elem];
            return set ? set.has(num) : false;
        }

        // 7. 杀单双、家野
        if (key === 'single') return num % 2 !== 0;
        if (key === 'double') return num % 2 === 0;
        if (key === 'domestic') return ZODIAC_DOMESTIC_WILD['家畜'].includes(zodiac);
        if (key === 'wild') return ZODIAC_DOMESTIC_WILD['野兽'].includes(zodiac);
        if (key === 'small_single') return num <= 24 && num % 2 !== 0;
        if (key === 'small_double') return num <= 24 && num % 2 === 0;
        if (key === 'big_single') return num >= 25 && num % 2 !== 0;
        if (key === 'big_double') return num >= 25 && num % 2 === 0;

        // 8. 杀波色、头数
        if (key === 'wave_red') return color === 'red';
        if (key === 'wave_blue') return color === 'blue';
        if (key === 'wave_green') return color === 'green';
        
        // 9. 杀阴阳肖... (Skipping complex ones for now, can be added later)
        if (key === 'sky') return ZODIAC_SKY_EARTH['天肖'].includes(zodiac);
        if (key === 'earth') return ZODIAC_SKY_EARTH['地肖'].includes(zodiac);
        if (key === 'front') return ZODIAC_FRONT_BACK['前肖'].includes(zodiac);
        if (key === 'back') return ZODIAC_FRONT_BACK['后肖'].includes(zodiac);
        if (key === 'yin') return false; // Not implemented
        if (key === 'yang') return false; // Not implemented
        if (key === 'lucky') return false; // Not implemented
        if (key === 'unlucky') return false; // Not implemented
        if (key === 'single_pen') return false; // Not implemented
        if (key === 'double_pen') return false; // Not implemented

        // 10. Modulo
        if (key.startsWith('mod3_')) return num % 3 === parseInt(key.split('_')[1]);
        if (key.startsWith('mod4_')) return num % 4 === parseInt(key.split('_')[1]);
        if (key.startsWith('mod6_')) return num % 6 === parseInt(key.split('_')[1]);
        if (key.startsWith('mod7_')) return num % 7 === parseInt(key.split('_')[1]);

        // 11. Segments (1-7, 8-14...)
        if (key.startsWith('seg_')) {
            const seg = parseInt(key.split('_')[1]);
            const start = (seg - 1) * 7 + 1;
            const end = seg * 7;
            return num >= start && num <= end;
        }

        return false;
    }

    handleCopyRemaining = () => {
        const nums = Array.from(this.state.activeNumbers).sort((a,b)=>a-b).map(formatNumber).join(' ');
        if (!nums) return toast.info('没有剩余号码');
        navigator.clipboard.writeText(nums).then(() => toast.success('复制成功'));
    }

    handleReset = () => {
        this.setState({ 
            filters: {}, 
            activeNumbers: new Set(Array.from({length: 49}, (_, i) => i + 1)) 
        });
    }

    handleManualConfirm = () => {
        // Implement manual kill/pick logic
        const { manualInput, manualMode } = this.state;
        if (!manualInput.trim()) return;
        
        const nums = manualInput.split(/[\s,]+/).map(n => parseInt(n)).filter(n => !isNaN(n) && n>=1 && n<=49);
        if (nums.length === 0) return;

        this.setState(prevState => {
            const newActive = new Set(prevState.activeNumbers);
            if (manualMode === 'kill') {
                nums.forEach(n => newActive.delete(n));
            } else if (manualMode === 'pick') {
                // Pick: Only keep these numbers? Or add them back?
                // Usually "Pick" means intersection with current? Or Force Keep?
                // Let's assume "Pick" means "Only show these" (Intersect)
                // Or maybe it acts as a "Keep Only" filter.
                // Let's implement as Intersect for now.
                const pickSet = new Set(nums);
                for (let n of newActive) {
                    if (!pickSet.has(n)) newActive.delete(n);
                }
            } else if (manualMode === 'acc') {
                // Accumulate: Revive/Add these numbers back to active set
                nums.forEach(n => newActive.add(n));
            }
            return { activeNumbers: newActive };
        });
    }

    getBallColorClass = (num) => {
        const color = getBallColor(num);
        if (color === 'red') return styles.ballRed;
        if (color === 'blue') return styles.ballBlue;
        if (color === 'green') return styles.ballGreen;
        return '';
    }

    // Toggle individual ball active state
    handleBallClick = (num) => {
        this.setState(prevState => {
            const newActive = new Set(prevState.activeNumbers);
            if (newActive.has(num)) {
                newActive.delete(num);
            } else {
                newActive.add(num);
            }
            return { activeNumbers: newActive };
        });
    }

    renderCheckbox = (label, key, widthClass = '') => (
        <label className={`${styles.checkboxItem} ${widthClass ? styles[widthClass] : ''}`} key={key}>
            <input 
                type="checkbox" 
                checked={!!this.state.filters[key]} 
                onChange={() => this.toggleFilter(key)}
            />
            {label}
        </label>
    )

    render() {
        const { activeNumbers,adertisement } = this.state;

        return (
            <div className={styles.container}>
                {/* Top Area */}
                <div className={styles.topArea}>
                    <div className={styles.ballGridPanel}>
                        <div className={styles.zodiacHeader}>
                            {this.headers.map((z, i) => <div key={i} className={styles.zodiacCol}>{z}</div>)}
                        </div>
                        <div className={styles.ballsContainer}>
                            {/* 12 Columns */}
                            {Array.from({length: 12}).map((_, colIndex) => {
                                // Calculate numbers in this column: colIndex+1, colIndex+1+12, etc.
                                const colNums = [];
                                for (let n = colIndex + 1; n <= 49; n += 12) {
                                    colNums.push(n);
                                }
                                return (
                                    <div key={colIndex} className={styles.ballCol}>
                                        {colNums.map(num => (
                                            <div 
                                                key={num} 
                                                className={`${styles.ball} ${activeNumbers.has(num) ? this.getBallColorClass(num) : styles.ballHidden}`}
                                                onClick={() => this.handleBallClick(num)}
                                            >
                                                {activeNumbers.has(num) ? formatNumber(num) : ''}
                                            </div>
                                        ))}
                                    </div>
                                );
                            })}
                            
                            <div className={styles.infoRow}>
                                <div className={styles.countText}>号码数: {activeNumbers.size}码</div>
                                <div>
                                    <button className={styles.actionBtn} onClick={this.handleCopyRemaining}>复制剩余号码</button>
                                    <button className={styles.actionBtn} onClick={this.handleReset}>复 位</button>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    {/* Right Web View Placeholder */}
                    <div className={styles.webViewPanel}>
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

                {/* Bottom Control Panel */}
                <div className={styles.controlPanel}>
                    {/* Column 1 */}
                    <div className={styles.controlColumn}>
                        {/* 1. 杀大小尾、尾数 */}
                        <fieldset className={styles.filterGroup}>
                            <legend className={styles.groupTitle}>杀大小尾、尾数</legend>
                            <div className={styles.checkboxGrid}>
                                {this.renderCheckbox('大尾', 'tail_big', 'col5')}
                                {this.renderCheckbox('小尾', 'tail_small', 'col5')}
                            </div>
                            <div className={styles.checkboxGrid} style={{marginTop: 5}}>
                                {[0,1,2,3,4,5,6,7,8,9].map(t => this.renderCheckbox(`${t}`, `tail_${t}`, 'col5'))}
                            </div>
                        </fieldset>

                        {/* 2. 杀合数 */}
                        <fieldset className={styles.filterGroup}>
                            <legend className={styles.groupTitle}>杀合数</legend>
                            <div className={styles.checkboxGrid}>
                                {this.renderCheckbox('合单', 'sum_single', 'col5')}
                                {this.renderCheckbox('合双', 'sum_double', 'col5')}
                                {this.renderCheckbox('合大', 'sum_big', 'col5')}
                                {this.renderCheckbox('合小', 'sum_small', 'col5')}
                                {this.renderCheckbox('13', 'sum_13', 'col5')}
                            </div>
                            <div className={styles.checkboxGrid} style={{marginTop: 5}}>
                                {Array.from({length: 12}, (_, i) => i + 1).map(n => this.renderCheckbox(`${n}`, `sum_num_${n}`, 'col6'))}
                            </div>
                        </fieldset>

                        {/* 3. 杀大小、半波 */}
                        <fieldset className={styles.filterGroup}>
                            <legend className={styles.groupTitle}>杀大小、半波</legend>
                            <div className={styles.checkboxGrid}>
                                {this.renderCheckbox('大', 'big', 'col5')}
                                {this.renderCheckbox('小', 'small', 'col5')}
                                {this.renderCheckbox('红单', 'red_single', 'col5')}
                                {this.renderCheckbox('蓝单', 'blue_single', 'col5')}
                                {this.renderCheckbox('绿单', 'green_single', 'col5')}
                                {this.renderCheckbox('红双', 'red_double', 'col5')}
                                {this.renderCheckbox('蓝双', 'blue_double', 'col5')}
                                {this.renderCheckbox('绿双', 'green_double', 'col5')}
                            </div>
                        </fieldset>

                        {/* 4. 杀半头 */}
                        <fieldset className={styles.filterGroup}>
                            <legend className={styles.groupTitle}>杀半头</legend>
                            <div className={styles.checkboxGrid}>
                                {[0,1,2,3,4].map(h => (
                                    <React.Fragment key={h}>
                                        {this.renderCheckbox(`${h}头单`, `head_${h}_single`, 'col4')}
                                        {this.renderCheckbox(`${h}头双`, `head_${h}_double`, 'col4')}
                                    </React.Fragment>
                                ))}
                            </div>
                        </fieldset>
                    </div>

                    {/* Column 2 */}
                    <div className={styles.controlColumn}>
                        {/* 5. 杀合尾 */}
                        <fieldset className={styles.filterGroup}>
                            <legend className={styles.groupTitle}>杀合尾</legend>
                            <div className={styles.checkboxGrid}>
                                {[0,1,2,3,4].map(t => this.renderCheckbox(`${t}`, `sumtail_${t}`, 'col5'))}
                            </div>
                            <div className={styles.checkboxGrid}>
                                {[5,6,7,8,9].map(t => this.renderCheckbox(`${t}`, `sumtail_${t}`, 'col5'))}
                            </div>
                        </fieldset>

                        {/* 6. 杀五行 */}
                        <fieldset className={styles.filterGroup}>
                            <legend className={styles.groupTitle}>杀五行</legend>
                            <div className={styles.checkboxGrid}>
                                {['金','木','水','火','土'].map(e => this.renderCheckbox(`${e}`, `elem_n_${e}`, 'colAuto'))}
                                <span style={{fontSize: 10, color: '#999'}}>(号码)</span>
                            </div>
                            <div className={styles.checkboxGrid}>
                                {['金','木','水','火','土'].map(e => this.renderCheckbox(`${e}`, `elem_z_${e}`, 'colAuto'))}
                                <span style={{fontSize: 10, color: '#999'}}>(生肖)</span>
                            </div>
                        </fieldset>

                        {/* 7. 杀单双、家野... */}
                        <fieldset className={styles.filterGroup}>
                            <legend className={styles.groupTitle}>杀单双、家野、半单双</legend>
                            <div className={styles.checkboxGrid}>
                                {this.renderCheckbox('单', 'single', 'col4')}
                                {this.renderCheckbox('双', 'double', 'col4')}
                                {this.renderCheckbox('家畜', 'domestic', 'col4')}
                                {this.renderCheckbox('野兽', 'wild', 'col4')}
                                {this.renderCheckbox('小单', 'small_single', 'col4')}
                                {this.renderCheckbox('小双', 'small_double', 'col4')}
                                {this.renderCheckbox('大单', 'big_single', 'col4')}
                                {this.renderCheckbox('大双', 'big_double', 'col4')}
                            </div>
                        </fieldset>

                        {/* 8. 杀波色、头数 */}
                        <fieldset className={styles.filterGroup}>
                            <legend className={styles.groupTitle}>杀波色、头数(门数)</legend>
                            <div className={styles.checkboxGrid}>
                                {this.renderCheckbox('红波', 'wave_red', 'col4')}
                                {this.renderCheckbox('蓝波', 'wave_blue', 'col4')}
                                {this.renderCheckbox('绿波', 'wave_green', 'col4')}
                                {this.renderCheckbox('0头', 'head_0', 'col4')}
                                {this.renderCheckbox('1头', 'head_1', 'col4')}
                                {this.renderCheckbox('2头', 'head_2', 'col4')}
                                {this.renderCheckbox('3头', 'head_3', 'col4')}
                                {this.renderCheckbox('4头', 'head_4', 'col4')}
                            </div>
                        </fieldset>

                        {/* 9. 杀阴阳肖... */}
                        <fieldset className={styles.filterGroup}>
                            <legend className={styles.groupTitle}>杀阴阳肖、吉凶肖、单双笔画肖</legend>
                            <div className={styles.checkboxGrid}>
                                {this.renderCheckbox('阴肖', 'yin', 'col4')}
                                {this.renderCheckbox('阳肖', 'yang', 'col4')}
                                {this.renderCheckbox('吉肖', 'lucky', 'col4')}
                                {this.renderCheckbox('凶肖', 'unlucky', 'col4')}
                            </div>
                             <div className={styles.checkboxGrid}>
                                {this.renderCheckbox('单笔画生肖', 'single_pen', 'col2')}
                                {this.renderCheckbox('双笔画生肖', 'double_pen', 'col2')}
                            </div>
                        </fieldset>
                    </div>

                    {/* Column 3 */}
                    <div className={styles.controlColumn}>
                        {/* 10. 杀码、出码 */}
                        <fieldset className={styles.filterGroup}>
                            <legend className={styles.groupTitle}>杀码、出码</legend>
                            <div className={styles.manualInputArea}>
                                <div className={styles.radioGroup}>
                                    <label className={styles.radioLabel}><input type="radio" name="mode" checked={this.state.manualMode==='kill'} onChange={()=>this.setState({manualMode:'kill'})} /> 杀码</label>
                                    <label className={styles.radioLabel}><input type="radio" name="mode" checked={this.state.manualMode==='pick'} onChange={()=>this.setState({manualMode:'pick'})} /> 出码</label>
                                    <label className={styles.radioLabel}><input type="radio" name="mode" checked={this.state.manualMode==='acc'} onChange={()=>this.setState({manualMode:'acc'})} /> 累计</label>
                                </div>
                                <div className={styles.inputRow}>
                                    <textarea className={styles.manualInput} value={this.state.manualInput} onChange={e=>this.setState({manualInput: e.target.value})} rows={2}></textarea>
                                    <button className={styles.confirmBtn} onClick={this.handleManualConfirm}>确定</button>
                                </div>
                            </div>
                        </fieldset>

                        {/* 11. 杀段数 */}
                        <fieldset className={styles.filterGroup}>
                            <legend className={styles.groupTitle}>杀段数、天地肖、前后肖</legend>
                            <div className={styles.checkboxGrid}>
                                {[1,2,3,4,5,6].map(s => this.renderCheckbox(`${s}`, `seg_${s}`, 'col6'))}
                            </div>
                            <div className={styles.checkboxGrid}>
                                {this.renderCheckbox('7', 'seg_7', 'col5')}
                                {this.renderCheckbox('天肖', 'sky', 'col5')}
                                {this.renderCheckbox('地肖', 'earth', 'col5')}
                                {this.renderCheckbox('前肖', 'front', 'col5')}
                                {this.renderCheckbox('后肖', 'back', 'col5')}
                            </div>
                        </fieldset>

                        {/* 12. 杀模三、模四 */}
                        <fieldset className={styles.filterGroup}>
                            <legend className={styles.groupTitle}>杀模三、模四</legend>
                            <div className={styles.checkboxGrid}>
                                {[0,1,2].map(m => this.renderCheckbox(`3余${m}`, `mod3_${m}`, 'col3'))}
                                {this.renderCheckbox('4余0', 'mod4_0', 'col4')}
                                {this.renderCheckbox('4余1', 'mod4_1', 'col4')}
                                {this.renderCheckbox('4余2', 'mod4_2', 'col4')}
                                {this.renderCheckbox('4余3', 'mod4_3', 'col4')}
                            </div>
                        </fieldset>

                        {/* 13. 杀模六 */}
                        <fieldset className={styles.filterGroup}>
                            <legend className={styles.groupTitle}>杀模六</legend>
                            <div className={styles.checkboxGrid}>
                                {[0,1,2,3,4,5].map(m => this.renderCheckbox(`6余${m}`, `mod6_${m}`, 'col3'))}
                            </div>
                        </fieldset>

                        {/* 14. 杀模七 */}
                        <fieldset className={styles.filterGroup}>
                            <legend className={styles.groupTitle}>杀模七</legend>
                            <div className={styles.checkboxGrid}>
                                {[0,1,2,3,4,5,6].map(m => this.renderCheckbox(`7余${m}`, `mod7_${m}`, 'col4'))}
                            </div>
                        </fieldset>
                    </div>
                </div>
            </div>
        );
    }
}
