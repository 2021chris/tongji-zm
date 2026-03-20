import React, { Component } from 'react';
import styles from './memo.module.css';
import { toast } from 'react-toastify';
// import moment from 'moment';

export default class Memo extends Component {
    constructor(props) {
        super(props);
        this.state = {
            files: [],
            selectedFile: null,
            fileContent: '',
            filePath: '',
            loading: false
        };
    }

    componentDidMount() {
        this.loadFiles();
    }

    loadFiles = async () => {
        if (!window.electron) {
            // Mock data for web dev environment or if electron is missing
            console.warn("Electron API not available, using mock data");
            this.setState({
                files: ['mock_note.txt', 'todo.txt', 'ideas.txt'],
                selectedFile: 'mock_note.txt',
                filePath: 'C:\\Mock\\Path\\mock_note.txt',
                fileContent: 'This is a mock note content.\n\nElectron API is not detected.'
            });
            return;
        }

        try {
            const result = await window.electron.invoke('get-txt-files');
            if (result.success) {
                this.setState({ files: result.files });
                if (result.files.length > 0) {
                    this.handleFileSelect(result.files[0]);
                }
            } else {
                toast.error('无法加载文件列表: ' + result.error);
            }
        } catch (error) {
            console.error(error);
            toast.error('加载文件出错');
        }
    };

    handleFileSelect = async (fileName) => {
        if (!window.electron) {
            // Mock selection
            this.setState({
                selectedFile: fileName,
                filePath: `C:\\Mock\\Path\\${fileName}`,
                fileContent: `Content of ${fileName}`
            });
            return;
        }

        try {
            const result = await window.electron.invoke('read-file', fileName);
            if (result.success) {
                this.setState({
                    selectedFile: fileName,
                    fileContent: result.content,
                    filePath: result.filePath
                });
            } else {
                toast.error('无法读取文件: ' + result.error);
            }
        } catch (error) {
            toast.error('读取文件出错');
        }
    };

    handleContentChange = (e) => {
        this.setState({ fileContent: e.target.value });
    };

    handleSave = async () => {
        let fileName = this.state.selectedFile;

        // 如果没有选中文件，且文件列表为空，则新建"备忘录.txt"
        if (!fileName && this.state.files.length === 0) {
            fileName = '备忘录.txt';
        }

        if (!fileName) return;
        
        if (!window.electron) {
            toast.success('模拟保存成功');
            return;
        }

        try {
            const result = await window.electron.invoke('save-file', {
                fileName: fileName,
                content: this.state.fileContent
            });
            if (result.success) {
                toast.success('保存成功');
                // 如果之前列表为空（即新建了文件），则刷新文件列表
                if (this.state.files.length === 0) {
                    this.loadFiles();
                }
            } else {
                toast.error('保存失败: ' + result.error);
            }
        } catch (error) {
            toast.error('保存出错');
        }
    };

    handleInsertDate = () => {
        // const dateStr = moment().format('YYYY-MM-DD HH:mm:ss');
        const now = new Date();
        const dateStr = now.getFullYear() + '-' + 
            String(now.getMonth() + 1).padStart(2, '0') + '-' + 
            String(now.getDate()).padStart(2, '0') + ' ' + 
            String(now.getHours()).padStart(2, '0') + ':' + 
            String(now.getMinutes()).padStart(2, '0') + ':' + 
            String(now.getSeconds()).padStart(2, '0');

        const textarea = document.getElementById('memo-content');
        if (textarea) {
            const start = textarea.selectionStart;
            const end = textarea.selectionEnd;
            const text = this.state.fileContent;
            const newText = text.substring(0, start) + dateStr + text.substring(end);
            
            this.setState({ fileContent: newText }, () => {
                textarea.focus();
                textarea.setSelectionRange(start + dateStr.length, start + dateStr.length);
            });
        }
    };

    handleSetFont = () => {
        toast.info("设置字体功能暂未实现");
    };

    render() {
        const { files, selectedFile, fileContent, filePath } = this.state;

        return (
            <div className={styles.container}>
                <div className={styles.mainContent}>
                    {/* Left Panel: File List */}
                    <div className={styles.leftPanel}>
                        {/* <div style={{background:'#0078d7', color:'white', padding:'5px 10px', fontWeight:'bold'}}>
                            {selectedFile || "文件列表"}
                        </div> */}
                        <div className={styles.fileList}>
                            {files.length === 0 ? (
                                <div style={{padding:'10px', color:'#999'}}>无 txt 文件</div>
                            ) : (
                                files.map((file, index) => (
                                    <div 
                                        key={index} 
                                        className={`${styles.fileItem} ${selectedFile === file ? styles.fileItemActive : ''}`}
                                        onClick={() => this.handleFileSelect(file)}
                                        title={file}
                                    >
                                        {file}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Right Panel: Content */}
                    <div className={styles.rightPanel}>
                        <input 
                            type="text" 
                            className={styles.pathInput} 
                            value={filePath} 
                            readOnly 
                        />
                        <textarea 
                            id="memo-content"
                            className={styles.contentArea} 
                            value={fileContent}
                            onChange={this.handleContentChange}
                        />
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className={styles.bottomBar}>
                    {/* <button className={styles.actionBtn} onClick={this.handleSetFont}>设置字体</button> */}
                    <button className={styles.actionBtn} onClick={this.handleInsertDate}>插入日期时间</button>
                    <button className={styles.actionBtn} onClick={this.handleSave}>保 存</button>
                </div>
            </div>
        );
    }
}
