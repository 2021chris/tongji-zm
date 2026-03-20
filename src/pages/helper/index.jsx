import React, { Component } from 'react';
import styles from './helper.module.css';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDesktop, faMobile } from "@fortawesome/free-solid-svg-icons";

export default class Helper extends Component {
    render() {
        return (
            <div className={styles.container}>
                <h1 className={styles.title}><span>民间</span>挑码助手</h1>
                
                <div className={styles.content}>
                    <div className={styles.paragraph}>
                        【民间挑码助手】是一款功能强大、方便快捷的装家收单挑码辅助助手，能随时随地快速把用户报过来复杂的单子进行汇总统计，人工需要几个小时才能完成统计的单子，挑码助手只需1秒即可完成，省时省力，准确无误！
                    </div>

                    <div className={styles.sectionTitle}>主要功能：</div>
                    <ol className={styles.list}>
                        <li className={styles.listItem}>1. 支持直接复制粘贴单子进行一键统计；</li>
                        <li className={styles.listItem}>2. 支持自动保存用户数据；</li>
                        <li className={styles.listItem}>3. 支持过滤括号内容、自定义格式一。</li>
                    </ol>

                    <div className={styles.sectionTitle}>两种格式具体说明：</div>
                    
                    <div className={styles.highlight}>★格式一：“各**”。</div>
                    <div className={styles.paragraph}>
                        支持自定义为：各80、各号100、各数150……。关键字之间使用小数点“.”隔开，如“号.数.码.买.下.压”，默认支持这些关键字。如“01，02。03a04+05各80，08.18k龙马各100，25 26.红单各200”。金额后面不用带单位。
                    </div>
                    <div className={styles.paragraph}>
                        支持识别：号码（必须为半角两位数，如：01、08）、生肖、五行（号码）、大小尾、尾数、合单双、合大小、合数、合尾、大小、单双、半单双、波色、半波、头数、半头等项目。
                    </div>
                    
                    <div className={styles.sectionTitle}>例如：</div>
                    <ol className={styles.list}>
                        <li className={styles.listItem}>1. 龙、单各100；即表示龙、单的每个号码各100元。</li>
                        <li className={styles.listItem}>2. “06.08.龙马.金.大尾.6尾.8尾.合单.合大.8合.9合.8合尾.9合尾.大.双.大单.红波.红双.2头.1头单各100”，像这样非常复杂的单子，均能一键统计！</li>
                    </ol>
                    
                    <div className={styles.note}>注意：</div>
                    <ol className={styles.list}>
                        <li className={styles.listItem}>1. 下注金额前面必须含有“各”或“各号、各数”等关键字；</li>
                        <li className={styles.listItem}>2. 金额必须为半角数字（如“各80”，不支持“各十五块”）；如果金额是负数（如：各-90），则表示各减90。</li>
                    </ol>

                    <div className={styles.highlight} style={{marginTop: '10px'}}>★格式二：“号码=金额”。</div>
                    <div className={styles.paragraph}>
                        如“01=58 中间 02=68 可以 03=88 有 18=90 其他文字 20=100 ”。
                    </div>
                    
                    <div className={styles.note}>注意：</div>
                    <ol className={styles.list}>
                        <li className={styles.listItem}>1. “=”左右两边不能含有其它字符（如“01 = 50”将不能识别）；</li>
                        <li className={styles.listItem}>2. 金额后面必须有其它字符隔开，如“01=58/02=68#”。</li>
                    </ol>

                    <div className={styles.paragraph} style={{marginTop: '10px'}}>
                        支持两种格式混合统计。如“龙马各88，18=99”。
                    </div>

                    <div className={styles.paragraph} style={{fontWeight: 'bold', fontSize: '16px', marginTop: '7px'}}>
                        注意：必须符合这两种格式才能正确统计，否则会导致出错或统计错误。
                    </div>

                    <div className={styles.paragraph} style={{fontWeight: 'bold', fontSize: '18px', marginTop: '10px'}}>
                        功能强大！！！再复杂的单子，也能一键统计！！！
                    </div>
                </div>

                <div className={styles.footer}>
                    <a href="#" className={`${styles.downloadBtn} ${styles.winBtn}`} onClick={(e) => e.preventDefault()}>
                        <FontAwesomeIcon icon={faDesktop} className={styles.icon} />
                        进入官网下载【民间挑码助手 windows版】
                    </a>
                    <a href="#" className={`${styles.downloadBtn} ${styles.androidBtn}`} onClick={(e) => e.preventDefault()}>
                        <FontAwesomeIcon icon={faMobile} className={styles.icon} />
                        进入官网下载【民间挑码助手 安卓版】
                    </a>
                </div>
            </div>
        );
    }
}
