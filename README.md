# Orial PDF

A production-grade offline PDF editor built with **Tauri v2** + **React 19** + **TypeScript**. 100% local processing via the bundled Stirling-PDF engine — no internet required, no data leaves your machine.

## Features

- **Merge, Split, Compress, Rotate** PDFs
- **Reorder & Remove Pages**
- **Add / Remove Password Protection**
- **OCR** (text extraction from scanned documents) — requires Tesseract
- **Convert Images to PDF**
- **View, Print, Search** PDFs with zoom controls
- **Splash screen** with animated loading
- **Dark / Light mode**
- **Real-time engine status** indicator
- **Custom output directory** with Open in Explorer / Download buttons

## Architecture

```
orial-pdf/
├── src/              # React frontend (Vite)
│   ├── components/   # UI components (dashboard, tools, PDF viewer, etc.)
│   ├── lib/          # Types, utilities, file helpers
│   └── hooks/        # React hooks (splash screen)
├── src-tauri/        # Rust backend (Tauri v2)
│   ├── src/
│   │   ├── stirling.rs      # Stirling-PDF API client, engine lifecycle
│   │   ├── pdf_engine.rs     # Async wrappers for PDF operations
│   │   ├── commands.rs       # Tauri IPC commands
│   │   └── lib.rs            # App setup, managed state, event emitter
│   ├── stirling/     # Stirling-PDF JAR (~95 MB, LFS)
│   └── tauri.conf.json
├── jre.zip           # Bundled portable JRE 21 (~49 MB, LFS)
└── stirling/         # Stirling-PDF JAR (project root, LFS)
```

## Prerequisites

- **Node.js 20+** and **npm**
- **Rust toolchain** (stable) — install via [rustup](https://rustup.rs/)
- **Tauri CLI**: `npm install -g @tauri-apps/cli`
- **Windows**: WebView2 (built into Windows 10/11)

## Getting Started

```bash
# Clone the repo (LFS objects download automatically)
git clone https://github.com/devasishpal/Orial-PDF.git
cd Orial-PDF

# Extract bundled JRE
Expand-Archive -Path jre.zip -DestinationPath . -Force
Copy-Item -Path jre -Destination src-tauri/jre -Recurse -Force

# Install frontend dependencies
npm install

# Run in development mode
npx tauri dev
```

## Building for Production

```bash
# Build the MSI installer
npx tauri build
```

The installer will be at `src-tauri/target/release/bundle/msi/`.

## Large Binary Management

Large files are tracked with **Git LFS**:
- `jre.zip` — Portable JRE 21 (~49 MB)
- `stirling/stirling-pdf.jar` — Stirling-PDF v0.45.0 (~95 MB)
- `src-tauri/stirling/stirling-pdf.jar` — Duplicate for Tauri resource bundling (~95 MB)

After cloning, run `git lfs pull` to download them.

## Notes

- **OCR** requires Tesseract installed or bundled separately (not included by default)
- 13 Stirling endpoints are disabled without system tools (LibreOffice, Tesseract, WeasyPrint, qpdf)
- The app auto-selects an available port (8190+) for the Stirling-PDF server
- Output directory defaults to `Documents/Orial PDF`

## License

Apache 2.0
