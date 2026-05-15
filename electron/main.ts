import { app, BrowserWindow, ipcMain, dialog } from 'electron'
import path from 'node:path'
import fs from 'node:fs'
// @ts-ignore
import imaps from 'imap-simple'

process.env.DIST = path.join(__dirname, '../dist')
let win: BrowserWindow | null

const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']

function createWindow() {
  win = new BrowserWindow({
    webPreferences: {
      preload: path.join(__dirname, 'preload.mjs'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    width: 1200,
    height: 800,
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#0a0a0c', // app-dark tailwind color
  })

  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL)
  } else {
    win.loadFile(path.join(process.env.DIST, 'index.html'))
  }
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
    win = null
  }
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

// === BACKEND IPC HANDLERS ===

// Save to PDF Handler
ipcMain.handle('save-pdf', async (event, { title }) => {
  try {
    const focusedWindow = BrowserWindow.getFocusedWindow();
    if (!focusedWindow) throw new Error("No window focused");

    const defaultPath = path.join(app.getPath('documents'), `${title.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`);
    
    const { canceled, filePath } = await dialog.showSaveDialog(focusedWindow, {
      title: 'Save Email as PDF',
      defaultPath,
      filters: [{ name: 'PDF Documents', extensions: ['pdf'] }]
    });

    if (canceled || !filePath) return { success: false, canceled: true };

    // Native Electron printToPDF
    const pdfData = await focusedWindow.webContents.printToPDF({
      printBackground: true,
      margins: { marginType: 'default'}
    });

    fs.writeFileSync(filePath, pdfData);
    return { success: true, filePath };

  } catch (error: any) {
    console.error("PDF Save Error:", error);
    return { success: false, error: error.message };
  }
});

// IMAP Fetch Handler (Generic IMAP Configuration)
ipcMain.handle('fetch-emails', async (event, config) => {
  try {
    const imapConfig = {
      imap: {
        user: config.user,
        password: config.password,
        host: config.host || 'imap.gmail.com',
        port: config.port || 993,
        tls: config.tls !== false,
        authTimeout: 10000,
        tlsOptions: { rejectUnauthorized: false }
      }
    };

    const connection = await imaps.connect(imapConfig);
    await connection.openBox('INBOX');

    // Fetch the last 20 messages, requesting their bodies & headers
    const searchCriteria = ['ALL'];
    const fetchOptions = {
      bodies: ['HEADER.FIELDS (FROM TO SUBJECT DATE)', 'TEXT'],
      struct: true,
      markSeen: false
    };

    const messages = await connection.search(searchCriteria, fetchOptions);
    
    // Map to a simpler generic format for the frontend
    const parsedEmails = messages.slice(-20).map(res => {
      const headerChunk = res.parts.find((p: any) => p.which === 'HEADER.FIELDS (FROM TO SUBJECT DATE)');
      const textChunk = res.parts.find((p: any) => p.which === 'TEXT');
      
      return {
        uid: res.attributes.uid,
        headers: headerChunk ? headerChunk.body : {},
        text: textChunk ? (typeof textChunk.body === 'string' ? textChunk.body : '[Binary/HTML content]') : '',
      };
    });

    connection.end();
    return { success: true, emails: parsedEmails };
  } catch (error: any) {
    console.error("IMAP Error:", error);
    return { success: false, error: error.message };
  }
});

app.whenReady().then(createWindow)
