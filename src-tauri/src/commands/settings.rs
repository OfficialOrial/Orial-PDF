use std::collections::HashMap;
use std::path::Path;
use std::path::PathBuf;

use std::os::windows::process::CommandExt;
use tokio::sync::Mutex;
use serde::{Deserialize, Serialize};
use crate::services::stirling::StirlingServer;
use crate::models::EngineDiagnostics;
use crate::commands::OutputDirState;

#[derive(Debug, Serialize, Deserialize, Default)]
pub struct AppSettings {
    pub toggles: HashMap<String, bool>,
    pub theme: Option<String>,
    pub compact_mode: bool,
}

#[tauri::command]
pub fn get_output_dir(state: tauri::State<'_, OutputDirState>) -> Result<String, String> {
    state.read().map(|s| s.clone()).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn set_output_dir(state: tauri::State<'_, OutputDirState>, dir: String) -> Result<(), String> {
    let p = Path::new(&dir);
    if !p.exists() {
        std::fs::create_dir_all(p).map_err(|e| format!("Cannot create directory: {}", e))?;
    }
    let mut s = state.write().map_err(|e| e.to_string())?;
    *s = dir;
    Ok(())
}

#[tauri::command]
pub fn open_in_explorer(path: String) -> Result<(), String> {
    let dir = Path::new(&path)
        .parent()
        .map(|p| p.to_string_lossy().to_string())
        .unwrap_or_else(|| path.clone());
    std::process::Command::new("explorer")
        .creation_flags(0x08000000)
        .arg(dir)
        .spawn()
        .map_err(|e| format!("Failed to open explorer: {}", e))?;
    Ok(())
}

#[tauri::command]
pub async fn check_server_status(server: tauri::State<'_, Mutex<StirlingServer>>) -> Result<bool, String> {
    let running = { let mut srv = server.lock().await; srv.is_running() };
    if !running { return Ok(false); }
    Ok(server.lock().await.is_healthy().await)
}

#[tauri::command]
pub async fn get_engine_diagnostics(server: tauri::State<'_, Mutex<StirlingServer>>) -> Result<EngineDiagnostics, String> {
    let mut srv = server.lock().await;
    Ok(srv.diagnostics())
}

#[tauri::command]
pub async fn restart_engine(server: tauri::State<'_, Mutex<StirlingServer>>) -> Result<String, String> {
    let mut srv = server.lock().await;
    srv.try_restart();
    Ok("Engine restart initiated".into())
}

fn settings_path() -> PathBuf {
    let dir = dirs::config_dir()
        .unwrap_or_else(|| std::env::temp_dir())
        .join("Orial PDF");
    let _ = std::fs::create_dir_all(&dir);
    dir.join("settings.json")
}

#[tauri::command]
pub fn load_settings() -> AppSettings {
    let path = settings_path();
    std::fs::read_to_string(&path)
        .ok()
        .and_then(|s| serde_json::from_str(&s).ok())
        .unwrap_or_default()
}

#[tauri::command]
pub fn save_settings(settings: AppSettings) -> Result<(), String> {
    let path = settings_path();
    let json = serde_json::to_string_pretty(&settings).map_err(|e| e.to_string())?;
    std::fs::write(&path, &json).map_err(|e| format!("Failed to save settings: {}", e))?;
    Ok(())
}

#[tauri::command]
pub fn clear_recent_history() -> Result<(), String> {
    Ok(())
}
