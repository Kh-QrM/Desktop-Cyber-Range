const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { exec, spawn } = require('child_process');



const COMPOSE_FILE = path.join(__dirname, '..', 'sandbox-engine', 'docker-compose.yml');

function createWindow() {
    const win = new BrowserWindow({
        width: 1000,
        height: 700,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true, 
            nodeIntegration: false, 
            sandbox: true           
        }
    });

    win.loadFile('index.html');

    

    
    ipcMain.handle('docker-start', async () => {
        return new Promise((resolve) => {
            
            const cmd = `docker compose -f "${COMPOSE_FILE}" up -d --build`;
            
            exec(cmd, (error, stdout, stderr) => {
                if (error) {
                    win.webContents.send('log-update', `ERROR: ${stderr}`);
                    resolve({ success: false, msg: stderr });
                } else {
                    win.webContents.send('log-update', `SYSTEM: Sandbox Started.\n${stdout}`);
                    startLogStream(win);
                    resolve({ success: true });
                }
            });
        });
    });

    
    ipcMain.handle('docker-stop', async () => {
        return new Promise((resolve) => {
            const cmd = `docker compose -f "${COMPOSE_FILE}" down`;
            
            exec(cmd, (error, stdout, stderr) => {
                win.webContents.send('log-update', `SYSTEM: Sandbox Stopped & Reset.`);
                resolve({ success: true });
            });
        });
    });

    
    ipcMain.handle('run-test-script', async (_event, targetUrl) => {
        return new Promise((resolve) => {
            const safeUrl = targetUrl || 'http://example.com';
            win.webContents.send('log-update', `USER: Running simulation on ${safeUrl}...`);
            
            
            
            const pyScript = `from selenium import webdriver; from selenium.webdriver.chrome.options import Options; o = Options(); o.add_argument('--proxy-server=electron-proxy:8080'); o.add_argument('--ignore-certificate-errors'); driver = webdriver.Remote(command_executor='http://electron-browser:4444/wd/hub', options=o); driver.get('${safeUrl}'); print(f'Page Title: {driver.title}'); driver.quit()`;
            
            const cmd = `docker compose -f "${COMPOSE_FILE}" exec scripts python -c "${pyScript}"`;

            exec(cmd, (error, stdout, stderr) => {
                if (error) {
                    win.webContents.send('log-update', `SCRIPT ERROR: ${stderr}`);
                } else {
                    win.webContents.send('log-update', `SCRIPT SUCCESS: ${stdout}`);
                }
                resolve();
            });
        });
    });
}


function startLogStream(win) {
    
    const logProcess = spawn('docker', ['compose', '-f', COMPOSE_FILE, 'logs', '-f', 'logger']);

    logProcess.stdout.on('data', (data) => {
        win.webContents.send('log-update', data.toString());
    });

    logProcess.stderr.on('data', (data) => {
        win.webContents.send('log-update', `LOG_ERR: ${data.toString()}`);
    });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});