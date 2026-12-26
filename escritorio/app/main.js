// App de escritorio: abre el ensamblador en una ventana propia y deja usar un navegador de verdad dentro del monitor 3D.
const { app, BrowserWindow, Menu, clipboard, dialog, ipcMain, net, protocol, session, shell } = require('electron'), path = require('path'), fs = require('fs'), { spawn, execFile } = require('child_process'), { pathToFileURL } = require('url');
const WEB = path.join(__dirname, 'web'), INICIO = 'app://ensamblador/index.html', NOMBRE = 'Ensamblador de PC'; let win = null;
const esWeb = u => { try { return /^https?:$/.test(new URL(u).protocol) ? new URL(u).href : null; } catch { return null; } };

app.setName(NOMBRE); if (process.platform === 'win32') app.setAppUserModelId('ensamblador.de.pc');
app.commandLine.appendSwitch('force_high_performance_gpu'); app.commandLine.appendSwitch('ignore-gpu-blocklist'); app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required'); // usa la placa de video buena en las notebooks que tienen dos
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, codeCache: true } }]);
if (!app.requestSingleInstanceLock()) app.quit(); app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

// abre una dirección en Chrome; si no está instalado, en el navegador de siempre
const claveChrome = () => new Promise(r => { if (process.platform !== 'win32') return r(null); execFile('reg', ['query', 'HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\chrome.exe', '/ve'], { windowsHide: true, timeout: 3000 }, (e, s) => r(e ? null : (/REG_SZ\s+(.+?\.exe)/i.exec(s) || [])[1] || null)); });
const chrome = async () => { const E = process.env, l = process.platform === 'win32' ? [await claveChrome(), ...[E.ProgramFiles, E['ProgramFiles(x86)'], E.LocalAppData].filter(Boolean).map(d => path.join(d, 'Google', 'Chrome', 'Application', 'chrome.exe'))] : process.platform === 'darwin' ? ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'] : ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/opt/google/chrome/chrome']; return l.find(p => p && fs.existsSync(p)) || null; };
const abreChrome = async u => { const url = esWeb(u); if (!url) return 'mal'; const p = await chrome(); if (p) try { const h = spawn(p, [url], { detached: true, stdio: 'ignore' }); h.on('error', () => shell.openExternal(url)); h.unref(); return 'chrome'; } catch { /* sigue abajo */ } await shell.openExternal(url); return 'otro'; };

// tamaño y lugar de la ventana de la última vez
const guardado = () => path.join(app.getPath('userData'), 'ventana.json'), leeV = () => { try { const v = JSON.parse(fs.readFileSync(guardado(), 'utf8')); return v.width > 500 && v.height > 400 ? v : {}; } catch { return {}; } };

const crea = () => {
  const v = leeV(); win = new BrowserWindow({ width: 1440, height: 900, ...v, minWidth: 420, minHeight: 480, title: NOMBRE, backgroundColor: '#20242a', show: false, autoHideMenuBar: true, icon: path.join(__dirname, 'icono.png'), webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, webviewTag: true, spellcheck: false } });
  if (v.max) win.maximize(); win.once('ready-to-show', () => win.show()); win.on('page-title-updated', e => e.preventDefault()); win.on('close', () => { try { fs.writeFileSync(guardado(), JSON.stringify({ ...win.getNormalBounds(), max: win.isMaximized() })); } catch { /* sin permiso */ } }); win.on('closed', () => { win = null; });
  win.webContents.on('will-navigate', (e, u) => { if (!u.startsWith('app://ensamblador/')) { e.preventDefault(); if (esWeb(u)) shell.openExternal(esWeb(u)); } }); win.webContents.setWindowOpenHandler(({ url }) => { const u = esWeb(url); if (u) shell.openExternal(u); return { action: 'deny' }; });
  // el navegador del monitor corre aislado: sin acceso a los archivos ni a la app
  win.webContents.on('will-attach-webview', (e, p, a) => { delete p.preload; Object.assign(p, { nodeIntegration: false, contextIsolation: true, sandbox: true, webSecurity: true, webviewTag: false }); if (a.partition !== 'persist:navegador' || !esWeb(a.src)) e.preventDefault(); });
  win.loadURL(INICIO);
};

// menú del botón derecho, para la app y para las páginas
const contextual = (c, web) => c.on('context-menu', (_, p) => { const u = esWeb(p.linkURL), l = []; if (u) l.push({ label: 'Abrir el link en Chrome', click: () => abreChrome(u) }, { label: 'Copiar el link', click: () => clipboard.writeText(u) }, { type: 'separator' }); if (p.isEditable) l.push({ role: 'undo', label: 'Deshacer' }, { role: 'cut', label: 'Cortar' }, { role: 'copy', label: 'Copiar' }, { role: 'paste', label: 'Pegar' }, { role: 'selectAll', label: 'Seleccionar todo' }); else if (p.selectionText) l.push({ role: 'copy', label: 'Copiar' }); if (web) l.push(...(l.length ? [{ type: 'separator' }] : []), { label: 'Atrás', enabled: c.navigationHistory.canGoBack(), click: () => c.navigationHistory.goBack() }, { label: 'Adelante', enabled: c.navigationHistory.canGoForward(), click: () => c.navigationHistory.goForward() }, { label: 'Recargar', click: () => c.reload() }, { label: 'Abrir esta página en Chrome', click: () => abreChrome(c.getURL()) }); if (l.length) Menu.buildFromTemplate(l).popup({ window: win }); });
app.on('web-contents-created', (_, c) => {
  const web = c.getType() === 'webview'; contextual(c, web); c.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && i.key === 'F11' && win) { e.preventDefault(); win.setFullScreen(!win.isFullScreen()); } }); if (!web) return;
  // lo que pide otra pestaña se abre en el mismo monitor; las ventanitas para iniciar sesión, aparte
  c.setWindowOpenHandler(({ url, disposition }) => { const u = esWeb(url); if (disposition === 'new-window') return { action: 'allow', overrideBrowserWindowOptions: { parent: win || undefined, autoHideMenuBar: true, webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false } } }; if (u) c.loadURL(u).catch(() => { }); return { action: 'deny' }; });
});

app.whenReady().then(() => {
  protocol.handle('app', r => { const u = new URL(r.url), f = path.normalize(path.join(WEB, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname))); if (u.hostname !== 'ensamblador' || !f.startsWith(WEB + path.sep)) return new Response('No', { status: 403 }); return net.fetch(pathToFileURL(f).href).catch(() => new Response('No está', { status: 404 })); });
  ipcMain.handle('chrome', (e, u) => e.senderFrame === win?.webContents.mainFrame ? abreChrome(u) : 'mal'); ipcMain.handle('fuera', async (e, u) => { const url = esWeb(u); if (e.senderFrame !== win?.webContents.mainFrame || !url) return 'mal'; await shell.openExternal(url); return 'ok'; });
  const NOMP = { media: 'usar la cámara o el micrófono', geolocation: 'ver tu ubicación', notifications: 'mandarte notificaciones', 'clipboard-read': 'leer lo que tenés copiado' }, si = new Set(['fullscreen', 'clipboard-sanitized-write', 'pointerLock', 'mediaKeySystem']), nav = session.fromPartition('persist:navegador');
  nav.setPermissionRequestHandler(async (c, p, cb, d) => { if (si.has(p)) return cb(true); if (!NOMP[p] || !win) return cb(false); let h = ''; try { h = new URL(d.requestingUrl || c.getURL()).hostname; } catch { return cb(false); } const r = await dialog.showMessageBox(win, { type: 'question', buttons: ['No', 'Permitir'], defaultId: 0, cancelId: 0, title: NOMBRE, message: `${h} quiere ${NOMP[p]}.`, detail: '¿Lo permitís esta vez?' }); cb(r.response === 1); }); nav.setPermissionCheckHandler((_, p) => si.has(p));
  session.defaultSession.setPermissionRequestHandler((_, p, cb) => cb(['fullscreen', 'clipboard-sanitized-write', 'clipboard-read'].includes(p)));
  Menu.setApplicationMenu(Menu.buildFromTemplate([...(process.platform === 'darwin' ? [{ role: 'appMenu' }] : []), { label: 'Edición', submenu: [{ role: 'undo', label: 'Deshacer' }, { role: 'cut', label: 'Cortar' }, { role: 'copy', label: 'Copiar' }, { role: 'paste', label: 'Pegar' }] }, { label: 'Ver', submenu: [{ role: 'togglefullscreen', label: 'Pantalla completa', accelerator: 'F11' }, { role: 'zoomIn', label: 'Agrandar los textos' }, { role: 'zoomOut', label: 'Achicar los textos' }, { role: 'resetZoom', label: 'Tamaño normal' }] }, { label: 'Navegador', submenu: [{ label: 'Borrar historial, sesiones y datos', click: async () => { const r = await dialog.showMessageBox(win, { type: 'warning', buttons: ['Cancelar', 'Borrar'], defaultId: 0, cancelId: 0, title: NOMBRE, message: '¿Borrar los datos del navegador del monitor?', detail: 'Se cierran las sesiones que hayas iniciado adentro de la app. Tus armados y tu Chrome no se tocan.' }); if (r.response === 1) { await nav.clearStorageData(); await nav.clearCache(); } } }] }]));
  crea(); app.on('activate', () => { if (!win) crea(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
