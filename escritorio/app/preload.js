// Lo único que la página puede pedirle a la app: abrir una dirección en Chrome o en el navegador de siempre.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('PCN', { version: '1.0.0', chrome: u => ipcRenderer.invoke('chrome', String(u)), fuera: u => ipcRenderer.invoke('fuera', String(u)) });
