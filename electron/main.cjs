const { app, BrowserWindow, ipcMain, Menu } = require('electron')
const path = require('path')
const fs = require('fs')

const isDev = !app.isPackaged

// 数据存储目录
const dataDir = path.join(app.getPath('userData'), 'data')
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true })
}

// 数据文件路径
const dataFile = path.join(dataDir, 'database.json')

// 默认数据
const defaultData = {
  cards: [
    {
      id: 1,
      name: '储值卡（通用）',
      phone: '13800138000',
      type: 'stored',
      price: 1000,
      balance: 1000,
      enabled: true,
      note: '可用于所有项目抵扣',
      createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
    },
    {
      id: 2,
      name: '次卡（洗剪吹 10 次）',
      phone: '13900139000',
      type: 'times',
      price: 699,
      times: 10,
      enabled: true,
      note: '适用于洗剪吹项目',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      id: 3,
      name: '体验卡',
      phone: '13700137000',
      type: 'times',
      price: 99,
      times: 1,
      enabled: false,
      note: '新客体验',
      createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    },
  ],
  seq: 3,
  deductRecords: [],
  deductSeq: 0,
}

// 读取数据
function readData() {
  try {
    if (fs.existsSync(dataFile)) {
      const content = fs.readFileSync(dataFile, 'utf-8')
      return { ...defaultData, ...JSON.parse(content) }
    }
  } catch (err) {
    console.error('读取数据失败:', err)
  }
  // 首次使用，创建默认数据文件
  writeData(defaultData)
  return defaultData
}

// 写入数据
function writeData(data) {
  try {
    fs.writeFileSync(dataFile, JSON.stringify(data, null, 2), 'utf-8')
    return true
  } catch (err) {
    console.error('写入数据失败:', err)
    return false
  }
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 1000,
    minHeight: 700,
    // 隐藏默认菜单栏
    autoHideMenuBar: true,
    // 窗口样式优化
    titleBarStyle: 'hiddenInset',
    // 背景色
    backgroundColor: '#f5f7fa',
    // 窗口图标
    icon: path.join(__dirname, '../build/icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  })

  // 完全移除菜单栏（Windows/Linux）
  win.setMenu(null)
  
  // macOS 也需要移除应用菜单
  if (process.platform === 'darwin') {
    Menu.setApplicationMenu(null)
  }

  if (isDev) {
    win.loadURL('http://localhost:5173')
    win.webContents.openDevTools({ mode: 'detach' })
  } else {
    const indexPath = path.join(process.resourcesPath, 'app', 'dist', 'index.html')
    console.log('Loading index.html from:', indexPath)
    
    win.loadFile(indexPath).catch((err) => {
      console.error('Failed to load index.html:', err)
      const fallbackPath = path.join(__dirname, '..', 'dist', 'index.html')
      console.log('Trying fallback path:', fallbackPath)
      return win.loadFile(fallbackPath)
    })
  }
  
  win.webContents.on('did-finish-load', () => {
    console.log('Page loaded successfully')
  })
  
  win.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
    console.error('Page load failed:', errorCode, errorDescription)
  })
}

app.whenReady().then(() => {
  // 移除默认应用菜单
  Menu.setApplicationMenu(null)
  
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

// IPC 接口
ipcMain.handle('app:getVersion', () => app.getVersion())

// 数据存储 IPC 接口
ipcMain.handle('db:get', () => {
  return readData()
})

ipcMain.handle('db:set', (event, data) => {
  return writeData(data)
})

// 单独更新某个字段
ipcMain.handle('db:update', (event, key, value) => {
  const data = readData()
  data[key] = value
  return writeData(data)
})

console.log('数据存储路径:', dataFile)
