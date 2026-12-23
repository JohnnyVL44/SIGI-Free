
const { app, BrowserWindow } = require("electron");
const { spawn } = require("child_process");
const path = require("path");
const fs = require("fs");

let djangoProcess = null;
let mainWindow = null;
let quitting = false;
let logFile = null;

const HOST = "127.0.0.1";
const PORT = 8000;
const URL = `http://${HOST}:${PORT}`;

function log(message) {
    const line = `[${new Date().toISOString()}] ${message}`;

    console.log(line);

    if (logFile) {
        try {
            fs.appendFileSync(logFile, line + "\n", "utf8");
        } catch (error) {
            console.error("Error al escribir el registro:", error);
        }
    }
}

function startDjango() {
    const executable = app.isPackaged
        ? path.join(process.resourcesPath, "backend", "SIGIBackend.exe")
        : path.join(
            app.getAppPath(),
            "venv",
            process.platform === "win32"
                ? "Scripts/python.exe"
                : "bin/python"
        );

    const args = app.isPackaged
        ? []
        : [path.join(app.getAppPath(), "run_backend.py")];

    const cwd = app.isPackaged
        ? app.getPath("userData")
        : app.getAppPath();

    if (!fs.existsSync(executable)) {
        log(`ERROR: No existe el ejecutable: ${executable}`);
        return false;
    }

    const env = {
        ...process.env,
        SIGI_TIME_ZONE: Intl.DateTimeFormat().resolvedOptions().timeZone
    };

    if (app.isPackaged) {
        env.SIGI_DATA_DIR = path.join(app.getPath("appData"), "SIGI Free");
    }

    log(`Iniciando backend: ${executable}`);

    djangoProcess = spawn(executable, args, {
        cwd,
        stdio: ["ignore", "pipe", "pipe"],
        windowsHide: true,
        env
    });

    djangoProcess.stdout.on("data", data => {
        log(`BACKEND: ${data.toString().trimEnd()}`);
    });

    djangoProcess.stderr.on("data", data => {
        log(`BACKEND ERROR: ${data.toString().trimEnd()}`);
    });

    djangoProcess.on("error", error => {
        log(`ERROR AL INICIAR BACKEND: ${error.stack || error}`);
    });

    djangoProcess.on("exit", (code, signal) => {
        log(`Backend finalizado. Código: ${code}; señal: ${signal}`);
        djangoProcess = null;
    });

    return true;
}

async function waitForDjango(maxAttempts = 240) {
    log("Esperando respuesta de Django...");

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
        if (quitting) return false;

        try {
            const response = await fetch(URL);

            if (response.ok) {
                log("Django está disponible.");
                return true;
            }
        } catch (error) {
            if (attempt % 10 === 0) {
                log(`Esperando Django... intento ${attempt + 1}`);
            }
        }

        await new Promise(resolve => setTimeout(resolve, 500));
    }

    log("ERROR: Django no respondió a tiempo.");
    return false;
}

async function createWindow() {
    if (!startDjango()) {
        app.quit();
        return;
    }

    if (!await waitForDjango()) {
        app.quit();
        return;
    }

    mainWindow = new BrowserWindow({
        width: 1280,
        height: 800,
        minWidth: 1000,
        minHeight: 650,
        show: false,
        autoHideMenuBar: true,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true
        }
    });

    mainWindow.once("ready-to-show", () => {
        mainWindow.maximize();
        mainWindow.show();
        log("SIGI Free se abrió maximizado.");
    });

    mainWindow.on("closed", () => {
        mainWindow = null;
    });

    try {
        await mainWindow.loadURL(URL);
        log("Aplicación cargada correctamente.");
    } catch (error) {
        log(`ERROR AL CARGAR LA APLICACIÓN: ${error.stack || error}`);
        app.quit();
    }
}

app.whenReady().then(() => {
    logFile = path.join(app.getPath("userData"), "sigi-startup.log");

    log("========================================");
    log("Inicio de SIGI Free");
    log(`Versión: ${app.getVersion()}`);

    return createWindow();
}).catch(error => {
    log(`ERROR GENERAL: ${error.stack || error}`);
    app.quit();
});

app.on("before-quit", () => {
    quitting = true;
    log("Cerrando SIGI Free.");

    if (djangoProcess && !djangoProcess.killed) {
        djangoProcess.kill();
    }
});

app.on("window-all-closed", () => {
    if (process.platform !== "darwin") {
        app.quit();
    }
});

process.on("uncaughtException", error => {
    log(`EXCEPCIÓN NO CONTROLADA: ${error.stack || error}`);
});

process.on("unhandledRejection", error => {
    log(`PROMESA RECHAZADA: ${error?.stack || error}`);
});
