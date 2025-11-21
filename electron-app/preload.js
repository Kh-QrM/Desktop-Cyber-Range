const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('sandboxAPI', {
    startSandbox: () => ipcRenderer.invoke('docker-start'),
    stopSandbox: () => ipcRenderer.invoke('docker-stop'),
    
    
    runTest: (url) => ipcRenderer.invoke('run-test-script', url),

    onLogUpdate: (callback) => ipcRenderer.on('log-update', (_event, value) => callback(value))
});