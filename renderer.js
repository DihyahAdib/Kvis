const { ipcRenderer } = require('electron');

ipcRenderer.on('key-down', (_, code) => {
    const key = document.querySelector(`[data-key="${code}"]`);
    if (key) key.classList.add('active');
});

ipcRenderer.on('key-up', (_, code) => {
    const key = document.querySelector(`[data-key="${code}"]`);
    if (key) key.classList.remove('active');
});

const dragHandle = document.getElementById('dragHandle');

let dragging = false;
let startMouseX = 0;
let startMouseY = 0;
let startWinX = 0;
let startWinY = 0;

dragHandle.addEventListener('mousedown', (e) => {
    console.log('mousedown fired', e.screenX, e.screenY);
    dragging = true;
    startMouseX = e.screenX;
    startMouseY = e.screenY;

    ipcRenderer.invoke('get-win-pos').then(([x, y]) => {
        console.log('got win pos', x, y);
        startWinX = x;
        startWinY = y;
    });
});

window.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    console.log('mousemove while dragging', e.screenX, e.screenY);
    const dx = e.screenX - startMouseX;
    const dy = e.screenY - startMouseY;
    ipcRenderer.send('move-win', startWinX + dx, startWinY + dy);
});

window.addEventListener('mouseup', () => {
    dragging = false;
});