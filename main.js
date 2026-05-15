const { app, BrowserWindow, ipcMain, screen } = require('electron');
const { uIOhook } = require('uiohook-napi');

function createWindow() {
    const win = new BrowserWindow({
        width: 1400,
        height: 480,
        transparent: true,
        frame: false,
        alwaysOnTop: true,
        resizable: true,
        focusable: true,
        skipTaskbar: true,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false,
        }
    });

    win.setIgnoreMouseEvents(true, { forward: true });
    win.showInactive(); 
    win.loadFile('index.html');

    const DRAG_HANDLE_HEIGHT = 110;

    setInterval(() => {
        const cursor = screen.getCursorScreenPoint();
        const bounds = win.getBounds();
        const relX = cursor.x - bounds.x;
        const relY = cursor.y - bounds.y;
        const overHandle = relX >= 0 && relX <= bounds.width
                        && relY >= 0 && relY <= DRAG_HANDLE_HEIGHT;
        
        // console.log('cursor:', relX, relY, 'overHandle:', overHandle);

        if (overHandle) {
            win.setIgnoreMouseEvents(false);
        } else {
            win.setIgnoreMouseEvents(true, { forward: true });
        }
    }, 50);

    ipcMain.handle('get-win-pos', () => {
        const { x, y } = win.getBounds();
        return [x, y];
    });

    ipcMain.on('move-win', (_, x, y) => {
        win.setPosition(Math.round(x), Math.round(y));
    });

    const scanCodeMap = {
        16: 'KeyQ', 17: 'KeyW', 18: 'KeyE', 19: 'KeyR', 20: 'KeyT', 21: 'KeyY', 22: 'KeyU', 23: 'KeyI', 24: 'KeyO', 25: 'KeyP',
        30: 'KeyA', 31: 'KeyS', 32: 'KeyD', 33: 'KeyF', 34: 'KeyG', 35: 'KeyH', 36: 'KeyJ', 37: 'KeyK', 38: 'KeyL',
        44: 'KeyZ', 45: 'KeyX', 46: 'KeyC', 47: 'KeyV', 48: 'KeyB', 49: 'KeyN', 50: 'KeyM',
        57: 'Space'
    };

    uIOhook.on('keydown', (e) => {
        const code = scanCodeMap[e.keycode];
        if (code && !win.isDestroyed()) {
            win.webContents.send('key-down', code);
        }
    });

    uIOhook.on('keyup', (e) => {
        const code = scanCodeMap[e.keycode];
        if (code && !win.isDestroyed()) {
            win.webContents.send('key-up', code);
        }
    });

    win.webContents.on('did-finish-load', () => {
        win.webContents.openDevTools({ mode: 'detach' });
        uIOhook.start();
    });
}

app.whenReady().then(() => {
    createWindow();
});

app.on('will-quit', () => {
    uIOhook.stop();
});