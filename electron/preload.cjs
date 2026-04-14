const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('desktop', {
  getVersion: () => ipcRenderer.invoke('app:getVersion'),
  // 数据存储接口
  db: {
    get: () => ipcRenderer.invoke('db:get'),
    set: (data) => ipcRenderer.invoke('db:set', data),
    update: (key, value) => ipcRenderer.invoke('db:update', key, value),
  },
})
