# Desktop Cyber Range: Electron + Docker Integration

**A professional desktop application for managing secure, isolated web sandboxes.**

This project wraps a powerful Microservices Docker Engine inside a modern Electron GUI. It transforms complex command-line operations into a user-friendly dashboard, allowing security researchers to launch disposable browser environments, monitor network traffic logs in real-time, and execute automated browsing simulations with a single click.

---

## 🚀 Key Features

* **GUI Control Center:** Start, Stop, and Reset the entire Docker environment without touching the terminal.
* **Live Traffic Monitor:** Real-time logs from the proxy are streamed directly into the application window.
* **Interactive Simulation:** Type any URL and dispatch an isolated "Visitor Bot" (Python/Selenium) to test the site safely.
* **Secure Architecture:**
    * **Frontend:** Electron (HTML/JS) with strict Context Isolation.
    * **Backend:** Node.js handling secure IPC bridges to the system shell.
    * **Engine:** Docker containers running in a locked-down private network.

---

## ✅ Feature Verification Matrix

This project was designed to meet strict architectural requirements for security and usability. Below is the audit of how each core feature was implemented.

### 1. Fully Functioning Isolated Browser Container
* **Requirement:** Run the web browser in a disposable environment, separate from the host OS.
* **File:** `sandbox-engine/browser/Dockerfile`
* **Proof:** The Python automation script successfully connects to `http://electron-browser:4444` via the internal network to execute navigation commands.

### 2. Controlled Networking and Filesystem Sandbox
* **Requirement:** The browser must operate in a locked-down network with no direct internet access and ephemeral storage.
* **File:** `sandbox-engine/docker-compose.yml`
* **Proof:** The network is configured with `internal: true`, physically cutting off external access. Traffic is forced through the Proxy container (`electron-proxy`). Filesystem resets completely on "Stop".

### 3. Basic Log Viewer or Request Monitor
* **Requirement:** View real-time network activity and system status directly in the desktop UI.
* **File:** `electron-app/main.js` (Backend streaming), `electron-app/index.html` (Frontend display)
* **Proof:** Clicking "Run Simulation" causes green log lines to scroll in the application window, showing live HTTP requests to the target URL.

### 4. One-Click Start, Stop, Reset Workflow
* **Requirement:** Simple UI controls to manage the complex Docker lifecycle without terminal commands.
* **File:** `electron-app/renderer.js`, `electron-app/main.js`
* **Proof:** The "Start Sandbox" button successfully builds and launches 5 containers. The "Stop & Reset" button executes `docker compose down`, effectively wiping the entire environment.

### 5. Secure Electron Architecture
* **Requirement:** Prevent the UI from executing unsafe Node.js code directly (Security Hardening).
* **File:** `electron-app/main.js` (webPreferences), `electron-app/preload.js` (Context Bridge)
* **Proof:** `contextIsolation: true` and `sandbox: true` are enabled. The renderer process can only access specific allowed functions via `window.sandboxAPI`.

---

## 🏗️ System Architecture



[Image of Electron application architecture diagram]


The application is built on a "Controller-Engine" model:

| Component | Technology | Role |
| :--- | :--- | :--- |
| **The Brain** | Electron & Node.js | Manages the UI and executes system commands via secure IPC channels. |
| **The Bridge** | Docker CLI | The communication layer between the Desktop App and the Container Runtime. |
| **The Engine** | Docker Compose | Orchestrates the 5 isolated microservices (Browser, Proxy, Logger, DNS, Scripts). |

### 🔒 Security Model
The Electron app follows strict security best practices:
1.  **Context Isolation:** Enabled. The UI cannot access Node.js primitives directly.
2.  **Sandbox Mode:** Enabled.
3.  **Preload Scripts:** Only specific, safe functions (`startSandbox`, `runTest`) are exposed to the renderer.

---

## 📂 Project Structure

```text
Electron-Docker_Integration-KH/
├── electron-app/           # The Desktop Application
│   ├── main.js             # Backend System Logic (Node.js)
│   ├── preload.js          # Security Bridge
│   ├── renderer.js         # Frontend UI Logic
│   ├── index.html          # User Interface
│   └── package.json        # Dependencies
│
├── sandbox-engine/         # The Docker Infrastructure
│   ├── docker-compose.yml  # Service Definitions
│   ├── browser/            # Selenium Chrome Container
│   ├── proxy/              # Mitmproxy Gateway
│   ├── logger/             # Log Tailing Service
│   ├── dns/                # Custom Bind9 DNS
│   └── scripts/            # Python Automation Bot

📦 Installation & Setup
1. Prerequisites
Node.js installed.

Docker Desktop installed and running.

2. Setup the Project
Open your terminal in the project root and install the Electron dependencies:

Bash

cd electron-app
npm install
🎮 How to Use
1. Launch the App
Start the desktop interface:

Bash

cd electron-app
npm start
2. Start the Engine
Click the green "Start Sandbox" button.

Wait for the logs to show SYSTEM: Sandbox Started. This builds and launches the 5 Docker containers in the background.

3. Run a Simulation
Enter a website URL (e.g., http://example.com) in the text box.

Click "Run Simulation".

Observe:

The Live Log Panel will scroll with green text showing the network requests captured by the Proxy.

A success message SCRIPT SUCCESS: Page Title: ... will appear when the bot finishes the visit.

4. Emergency Stop
Click the red "Stop & Reset" button.

This executes docker compose down, instantly destroying all containers and wiping the session data to ensure a clean slate for the next test.

🔮 Optional Enhancements & Roadmap
The current architecture supports scaling into a comprehensive cyber range. Future development targets include:

[ ] Traffic Dashboard: Visualize real-time data with charts (HTTP methods, status codes, bandwidth).

[ ] Automated Screenshots: Capture driver.save_screenshot() at set intervals and display them in the Electron gallery.

[ ] YARA Scanning Integration: Integrate a YARA rule scanner to inspect files dropped into the shared volume.

[ ] Snapshot and Restore: Use docker commit to save the state of a compromised container for analysis.

[ ] Browser Automation: Expand the Python bot to interact with page elements (clicks, form fills) to trigger latent malware payloads.

🛠️ Troubleshooting
"Docker command not found": Ensure Docker Desktop is running and added to your system PATH.

"Permission Denied" in logs: The proxy container automatically runs as Root to ensure it can write logs to the shared volume visible to the UI.

App logs are empty: Ensure you click "Start Sandbox" before trying to run a simulation. The Python script cannot run if the containers don't exist.