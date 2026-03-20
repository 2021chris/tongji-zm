const { app, BrowserWindow, Menu, ipcMain } = require('electron')
const path = require('path')
const fs = require('fs')

// ✅ 按你的要求区分环境
function getWorkDir() {
  // 检查是否为 Portable 应用，如果是，优先使用 Portable Exe 所在目录
  if (process.env.PORTABLE_EXECUTABLE_DIR) {
    return process.env.PORTABLE_EXECUTABLE_DIR;
  }
  return app.isPackaged
    ? path.dirname(process.execPath)
    : process.cwd()
}

function registerIpcHandlers() {
  if (registerIpcHandlers._registered) return
  registerIpcHandlers._registered = true

  ipcMain.handle('get-txt-files', async () => {
    try {
      const workDir = getWorkDir()
      const files = await fs.promises.readdir(workDir)
      const txtFiles = files.filter(f => f.toLowerCase().endsWith('.txt'))
      return { success: true, files: txtFiles, workDir }
    } catch (e) {
      return { success: false, error: e.message }
    }
  })

  ipcMain.handle('read-file', async (_, fileName) => {
    try {
      const filePath = path.join(getWorkDir(), fileName)
      const buffer = await fs.promises.readFile(filePath)
      let content = ''

      // 智能识别编码：优先尝试 UTF-8，如果无效则回退到 GBK (Windows ANSI)
      try {
        // fatal: true 会在遇到无效字节序列时抛出错误
        const decoder = new TextDecoder('utf-8', { fatal: true })
        content = decoder.decode(buffer)
      } catch (e) {
        // UTF-8 解码失败，尝试 GBK
        try {
          const decoder = new TextDecoder('gbk')
          content = decoder.decode(buffer)
        } catch (e2) {
          // 如果都失败了，降级为默认的 utf-8 (忽略错误)
          content = buffer.toString('utf-8')
        }
      }

      return { success: true, content, filePath }
    } catch (e) {
      return { success: false, error: e.message }
    }
  })

  ipcMain.handle('save-file', async (_, { fileName, content }) => {
    try {
      const filePath = path.join(getWorkDir(), fileName)
      await fs.promises.writeFile(filePath, content, 'utf-8')
      return { success: true }
    } catch (e) {
      return { success: false, error: e.message }
    }
  })

  ipcMain.handle('append-memo', async (_, { content }) => {
    try {
      const fileName = '备忘录.txt'
      const filePath = path.join(getWorkDir(), fileName)
      await fs.promises.appendFile(filePath, content + '\r\n', 'utf-8')
      return { success: true }
    } catch (e) {
      return { success: false, error: e.message }
    }
  })
}

function createWindow() {
  Menu.setApplicationMenu(null)
  registerIpcHandlers()

  const win = new BrowserWindow({
    width: 1035,
    height: 773,
    icon: path.join(__dirname, '../public/logo256.png'), // 在打包配置中包含了public目录，所以路径保持一致
    resizable: false, // 禁止缩放大小
    maximizable: false, // 禁止最大化
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      // 新增：确保渲染进程可以正常加载资源
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false
    }
  })

  const url = app.isPackaged
    ? `file://${path.join(__dirname, '../build/index.html')}`
    : 'http://localhost:3000'

  win.loadURL(url)

  // win.webContents.openDevTools()

  // 禁用默认右键菜单
  win.webContents.on('context-menu', (event, params) => {
    // if (!params.isEditable) {
    //   event.preventDefault()
    //   return
    // }
    if (!params.isEditable) {
      return
    }

    const menu = Menu.buildFromTemplate([
      { role: 'undo', label: '撤销', enabled: params.editFlags.canUndo },
      { role: 'redo', label: '重做', enabled: params.editFlags.canRedo },
      { type: 'separator' },
      { role: 'cut', label: '剪切', enabled: params.editFlags.canCut },
      { role: 'copy', label: '复制', enabled: params.editFlags.canCopy },
      { role: 'paste', label: '粘贴', enabled: params.editFlags.canPaste },
      { role: 'delete', label: '删除', enabled: params.editFlags.canDelete },
      { type: 'separator' },
      { role: 'selectAll', label: '全选', enabled: params.editFlags.canSelectAll },
    ])

    menu.popup({ window: win })
  })
}

app.whenReady().then(createWindow)

// app.whenReady().then(() => {
//   // 1️⃣ 劫持请求头（修复 Origin = null）
//   session.defaultSession.webRequest.onBeforeSendHeaders((details, callback) => {
//     details.requestHeaders['Origin'] = 'http://127.0.0.1:3000'
//     details.requestHeaders['Referer'] = 'http://127.0.0.1:3000'
//     callback({ requestHeaders: details.requestHeaders })
//   })

//   // 2️⃣ 创建窗口（原逻辑保留）
//   createWindow()
// })

// 新增：处理所有窗口关闭的逻辑（Electron 最佳实践）
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});