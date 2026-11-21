# WealthOS Desktop (Windows)

Electron wrapper around the live WealthOS site (https://wealthos-3bzhq15eb-harz3.vercel.app).

Build on Windows (or via GitHub Actions, see .github/workflows/build-windows.yml):

```bash
cd desktop
npm install
npm run package-win
```

Output: `dist/WealthOS-win32-x64/WealthOS.exe` — unzip the folder and double-click WealthOS.exe. It needs internet (it opens the live site) and data stays on your device. The app is unsigned, so Windows SmartScreen may warn on first run — choose "More info" > "Run anyway".
