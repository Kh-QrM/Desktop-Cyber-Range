const btnStart = document.getElementById('btn-start');
const btnStop = document.getElementById('btn-stop');
const logBox = document.getElementById('log-container');


function appendLog(text) {
    logBox.textContent += text + "\n";
    logBox.scrollTop = logBox.scrollHeight; 
}


btnStart.addEventListener('click', async () => {
    appendLog("--- INITIALIZING SANDBOX ---");
    const result = await window.sandboxAPI.startSandbox();
});


btnStop.addEventListener('click', async () => {
    appendLog("--- STOPPING SANDBOX ---");
    await window.sandboxAPI.stopSandbox();
});


window.sandboxAPI.onLogUpdate((text) => {
    appendLog(text);
});

const btnRun = document.getElementById('btn-run');
const urlInput = document.getElementById('url-input');


btnRun.addEventListener('click', async () => {
    const url = urlInput.value;
    if (!url) return;
    
    appendLog(`--- STARTING VISITOR BOT [Target: ${url}] ---`);
    await window.sandboxAPI.runTest(url);
});