# Orial PDF System Architecture PRD

---

## Executive Summary

Orial PDF is a premier offline-first desktop PDF editor for Windows, targeting users who demand speed, privacy, and modern design. Its system architecture is built on the Tauri framework, leveraging a React-based frontend, TypeScript, Tailwind CSS, and shadcn/ui for UI components. The backend utilizes the embedded Stirling PDF engine for all file operations, ensuring that 100% of processing takes place locally—users’ data never leaves their devices. The architecture guarantees high performance, extensibility, security, and a seamless cross-boundary communication experience.

---

## Technical Vision

The core vision is to deliver a robust, modular system architecture:

* **Maximum privacy:** All PDF operations are local. No network, telemetry, or cloud is ever required.
* **Performance:** Engineered for speed via efficient IPC (Inter-Process Communication), RAM-optimized file handling, and parallel processing of batch operations.
* **Stability:** Clean error handling, crash recovery, and deterministic processing pipelines.
* **Extensibility:** Componentized approach enables future plugin or tool additions with minimal rewrite.
* **Native user experience:** Offline operation with deep Windows integration (file associations, context menu, system theme, notifications).

---

## Complete Architecture

Orial PDF comprises two main layers:

* **Frontend (UI):** Runs as a single-page React application, instrumented with TypeScript, Tailwind CSS, and shadcn/ui. Responsible for all user interaction, state management, and rendering.
* **Backend (Core processing):** Stirling PDF engine embedded within Tauri’s Rust-based backend. Handles all PDF, image, and file operations.
* **IPC bridge:** Secure channel for asynchronous, bidirectional messages between UI and backend, including command invocation and event notification.

### High-Level Architecture Diagram (Mermaid)

```mermaid
graph LR
    A\[React UI (Tauri Frontend)\] -- IPC Commands --> D\[Tauri Command Handler\]
    D -- Native API Calls --> E\[Stirling PDF Engine\]
    E -- Operation Complete/Result --> D
    D -- IPC Message --> A
    A -- File System Access --> D
    D -- Secure FS APIs --> G\[Local File System\]
    F\[Windows OS\] -- File Association/Event --> D

```

---

## Tauri Architecture

* **Frontend:** Bundled via Tauri and runs in a native window (WebView2).
* **Backend:** Rust context, with well-defined `#[tauri::command]` endpoints for:
  * File open/save
  * PDF operations (callable via Stirling PDF)
  * Batch processing orchestration
  * Settings read/write
  * Update checks
* **IPC Security:** All commands strictly typed and whitelisted in manifest.
* **Process Isolation:** User files, temp storage, and configuration segregated per platform security.

---

## React Architecture

* **Component Model:** Function components with hooks, context, and Suspense for async data
* **UI State:** UI state managed locally, global app state by Zustand or Context
* **Data Fetching:** All async flow managed by React Query (TanStack Query) for local and IPC
* **Routing:** Internal, file-based/live route definitions with React Router
* **Theming:** CSS variables, Tailwind and shadcn tokens, theme stored locally and obeys system settings

---

## State Management

* **Global App State:** Zustand or comparable atomic context/store; all open files, settings, selected tool, dialogs
* **Session State:** Ephemeral batch, success/error, undo/redo stack, notification queue
* **Persistence:** All non-sensitive user prefs, recent files, history written to local config via backend bridge
* **Schema:** Strict types defined via TypeScript interfaces and Rust structs; versioned for migration

---

## Folder Structure

```
/ (root)
├── src/
│   ├── main/         # Tauri backend (Rust)
│   ├── renderer/     # React UI/UX (TypeScript, shadcn, TailwindCSS)
│   ├── shared/       # Common types, constants, messages
│   ├── assets/       # Icons, Figma exports, SVGs
│   ├── commands/     # Tauri command bindings
│   ├── utils/        # Pure utility functions
│   └── hooks/        # Custom React hooks
├── public/           # Static files
├── dist/             # Production bundles
├── tauri.conf.json   # Tauri config and security ctx
├── package.json      # UI deps, scripts
├── Cargo.toml        # Backend deps, Rust config

```

---

## Project Organization

* **Main source folders:** Well-separated by domain (UI, backend, shared)
* **Naming:** Consistent, descriptive, singular for components/tools; plural for collections
* **Config:** All app config stored locally (no cloud/sync)
* **Code splitting:** Features/tools independently lazy loaded for fast startup
* **Build scripts:** Automated builds for both main and renderer via npm/cargo

---

## Embedded Stirling PDF Integration

* **Linkage:** Stirling PDF bundled as a Rust/C library and statically linked; called via backend commands
* **Invocation:** Exposed via command endpoints (merge, split, ocr, etc.)
* **File Handling:** Files passed as secure temp file handles, outputs streamed back to renderer for immediate feedback
* **Concurrency:** Batch operations run on separate native threads; completion signals to UI
* **Error Handling:** All errors propagated as rich, typed error messages

---

## Communication between UI and backend

* **IPC:** Tauri’s secure window backend bridge
* **Message Patterns:**
  * Command invocation (UI→backend)
  * Progress streaming (backend→UI)
  * Event notification (backend→UI: errors, complete, status)
  * Data serialization: all payloads are JSON, strict schemas
  * File transfer uses temp handles, never raw file bytes in memory when avoidable

---

## Local API architecture

* **API schema:** Strict function signatures for every tool, command, and file operation
* **Endpoint registry:** Each PDF tool maps to a named backend command (e.g., `merge_pdf`, `ocr_page`)
* **Eventing:** Real-time completion/progress events for batch and long operations
* **Validation:** UI validates before invocation, backend re-validates to prevent malformed inputs

---

## File Processing Pipeline

1. **User Action**: Select tool/operation
2. **UI Validation**: File types, presence, limits
3. **IPC Command**: Send operation+params to backend
4. **Backend Validation**: Double-check supported ops, input sanitation
5. **Stirling PDF Processing**: Process file(s)
6. **Progress/Feedback**: Streamed to UI in real time
7. **Output Handling**: Output saved to temp or user-specified path
8. **Result Notification**: UI receives full context (success/error, undo, retry info)
9. **Cleanup**: Backend removes temp files, errors logged locally

### File Processing Sequence Diagram (Mermaid)

```mermaid
sequenceDiagram
    participant User
    participant UI as React Frontend
    participant TAURI as Tauri Backend
    participant PDF as Stirling PDF Engine

    User->>UI: Select PDF Tool/Files
    UI->>TAURI: Invoke command with parameters
    TAURI->>PDF: Execute operation
    PDF-->>TAURI: Stream progress, results
    TAURI-->>UI: Forward progress, results
    UI-->>User: Show progress, feedback
    TAURI->>Local Disk: Save temp/output file
    TAURI-->>UI: Confirm save, output path

```

---

## Temporary File Handling

* **Location:** OS-specific temp directories via Tauri APIs
* **Lifecycle:** Always cleaned after success, error, or exit (guard jobs on quit/crash)
* **Size limits:** Monitor disk space and warn UI preemptively
* **Security:** All temp files have restricted OS-level permissions and are in non-indexed dirs

---

## Memory Management

* **Streaming:** Where possible, files are streamed rather than loaded fully in memory
* **Limits:** Hard RAM limits for batch/large file ops with errors early if exceeded
* **Cleanup:** Forced garbage collection after large/batch operations, progress bar for very large jobs

---

## Performance Optimization

* **Async & Parallel:** Batch ops multithreaded in backend, UI kept responsive at all times
* **Lazy loading:** Feature/code split; UI only loads what’s needed
* **Rendering:** Virtualized list/grid for pages, history, and batch status
* **Minimal DOM:** Minimal component tree re-renders via memoization
* **Native Image/PDF Preview:** Uses hardware acceleration when available

---

## Security Architecture

* **Backend isolation:** UI/Renderer cannot invoke arbitrary OS APIs, all must go via whitelisted backend commands
* **File sandboxing:** No untrusted/persistent JS eval, no network fetch, no plugin DLLs unless cryptographically signed and validated
* **Package integrity:** All cargo/npm deps verified with hash checks and SBOM
* **Elevation:** Only local privileged operations, asking permission explicitly
* **No telemetry/analytics:** Harddisabled at build time

---

## Privacy Architecture

* **Zero cloud dependency:** No accounts, sync, upload, or device fingerprinting
* **On-disk encryption:** Optionally encrypt temp files, never keep files beyond needed sessions
* **Configuration:** All preferences local, plain or system-encrypted config
* **No remote calls:** All integrations bundled or stubbed

---

## Offline Architecture

* **Self-contained:** All tools, documentation, icons, locale packs included in installer
* **Updates:** Opt-in, manually triggered, checks only with explicit user action
* **Background services:** Only those needed for update checks (and only when enabled in settings)

---

## Dependency Management

* **Pinned versions:** All deps (npm, cargo, Tauri, Stirling PDF) pinned for reproducible builds
* **Security updates:** Monthly review cadence, all security/path updates tracked
* **Update mechanism:** Hash/checksum validation pre-install

---

## Plugin Architecture

* **Design:** All tools/modules loaded via registry; new tools can be registered
* **Isolation:** (Planned) Future plugins run in separate process space
* **Extensibility:** Tools registered with manifest: name, description, capabilities, UI definition

---

## Logging

* **Local:** Ring buffer logs, max 50MB, purged on exit or by manual user action
* **No remote logging:** All logs local only
* **Levels:** INFO (default), WARN, ERROR, DEBUG (user opt-in)
* **User visibility:** Errors/summaries available in settings/debug info section

---

## Crash Recovery

* **Session cache:** Restore on unexpected quit; prompt recovery
* **File safety:** All outputs written atomically; partials rolled back on error
* **Error dialogs:** Show crash summary/suggestions on next launch

---

## Error Recovery

* **UI/Backend errors:** Fully localized error codes, descriptions, recovery steps
* **Retries:** User may retry, undo, or rollback failed steps if supported
* **Automated reports:** User may export local error log for support (optional)

---

## Update System

* **Check:** Manual only, via Settings
* **Verify:** Updates SHA-256 and code signature validation
* **No forced updates:** User-controlled
* **Differential:** Minimize download size by shipping only changed assets if possible

---

## Installer Architecture

* **Windows MSI:** Standard installer with bundled runtime; detection of existing install/upgrade
* **Config migration:** All settings and history migrated on upgrade, revert if failure
* **Minimal prompts:** Install to default location unless user overrides
* **Uninstaller cleans all app data**
* **Code signing:** Windows Authenticode, publisher info visible

---

## Windows Integration

* **File associations:** .pdf, batch open via explorer
* **Context menu:** “Open in Orial PDF”
* **Notifications:** Native toast notifications
* **Theme:** Obeys Windows dark/light/system
* **Registry:** Writes only file associations, installer info
* **Auto-launch:** Only if enabled by user/settings

---

## Configuration System

* **Settings storage:** JSON or system-specific encrypted store via backend
* **Migration:** Incremental migrations handled in backend
* **On-demand backup/restore**
* **User-editable**

---

## Localization Architecture

* **System:** i18next or similar, all strings externalized
* **Bundles:** Included locally at install; no remote fetching
* **LTR/RTL:** Full LTR/RTL support, switchable in settings
* **Pluralization and date formatting**

---

## Theme Architecture

* **Dynamic:** Light/dark/system; all tokens provided
* **Custom:** User can override accent color; stored in config
* **CSS Variables:** Used throughout; instantly themeable
* **High contrast mode**

---

## Build Pipeline

* **Frontend:** Vite/webpack for TypeScript build
* **Backend:** Cargo for Rust build
* **Combined:** Tauri build scripts; checks integrity, runs security linters
* **Assets:** Optimized SVGs, images, fonts bundled in install
* **Output:** Single signed installer MSI

---

## Release Pipeline

* **CI/CD:** Automated build (GitHub Actions or local runner)
* **Release Draft:** Build, sign, verify
* **Manual verification:** Test suite, installer/run checks
* \*\*Hash/certificate posted with each release
* **Rollback:** Previous install always preserved

---

## Scalability

* **Batch jobs:** Runs as many parallel as CPU/memory allow
* **Interface:** Remains responsive regardless of operation size
* **Files:** Handles hundreds of PDFs/images per batch; error on OS limits approached
* **Future:** Clear patterns for hosting new tools as micro-modules

---

## Future Expansion

* **Plugin system:** Third-party tools in isolated sandboxes
* **Cloud extensions:** Optional (never required), strictly opt-in future modules for specialized workflows
* **Scripting:** Safe scripting for automation (Tauri guarded)
* **Network:** Only for updates/help docs, if explicitly enabled

---

## Developer Experience

* **Docs:** Full API, component, and workflow docs inline and in Markdown
* **Live reload:** Supported for UI, real-time update in Tauri/dev mode
* **Error overlays:** Full stack trace in dev
* **Code lints:** Enforced at build
* **Storybook:** All UI components spec’d and showcased
* **Debug tools:** Devtools enabled only in development/“debug” builds

---

## Code Standards

* **Type safety:** All functions/interfaces strictly typed
* **Linting:** ESLint/Prettier for UI; Clippy for Rust
* **Formatting:** Consistent via EditorConfig
* **PR Review:** All features require at least 1 review

---

## Naming Conventions

* **Files/tag:** kebab-case for files, PascalCase for components/classes
* **Variables/fields:** camelCase
* **Functions:** verbNoun for actions, noun for objects
* **Abbreviations avoided**

---

## Architecture Decision Records (ADRs)

Maintain a Markdown ADR for each major architectural, tool, dependency, or workflow decision:

* Problem statement, context, considered alternatives, chosen solution, fallout.
* Example: Why Tauri, why Stirling PDF, how IPC layer is structured

---

## Complete Sequence Diagrams (Text Descriptions)

* **Tool Invocation:** User invokes a PDF operation (merge, compress, etc.), UI collects input, validates, sends to backend via typed IPC command. Backend delegates to Stirling PDF. Result streamed to UI, progress visible, output saved, clean error reporting.
* **Batch Processing:** UI submits job list, each operation handled in parallel threads, aggregated progress and error recovery for each item.
* **Update:** User checks for update → backend fetches manifest, verifies signature, prepares download if valid, updates after user approves.

---

## Complete Processing Pipelines

* **PDF Processing:** As specified, step-by-step pipeline from UI interaction to backend execution and output/result management.
* **Batch Workflow:** Collect user-selected files, validate, process all jobs concurrently, aggregate results, handle partial failures with rollback and progress report.
* **Crash/Error Handling:** Immediate local log, user feedback, safe process exit; all unsaved data preserved to cache directory and offered to user for restoration on restart.

---

## Everything Required for Implementation

All technical, architectural, and best practice details for developing, maintaining, and expanding Orial PDF are covered exhaustively in this document. No additional clarification needed; all specifications here are final and complete.

# END OF SYSTEM ARCHITECTURE PRD