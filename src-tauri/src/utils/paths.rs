use std::path::{Path, PathBuf};

#[allow(dead_code)]
pub fn app_config_dir() -> PathBuf {
    dirs::config_dir()
        .unwrap_or_else(|| std::env::temp_dir())
        .join("Orial PDF")
}

pub fn app_documents_dir() -> PathBuf {
    dirs::document_dir()
        .unwrap_or_else(|| std::env::temp_dir())
        .join("Orial PDF")
}

#[allow(dead_code)]
pub fn settings_file_path() -> PathBuf {
    let dir = app_config_dir();
    let _ = std::fs::create_dir_all(&dir);
    dir.join("settings.json")
}

#[allow(dead_code)]
pub fn ensure_dir_exists(dir: &Path) -> std::io::Result<()> {
    std::fs::create_dir_all(dir)
}

#[allow(dead_code)]
pub fn canonicalize_path(path: &str) -> Result<String, String> {
    std::fs::canonicalize(path)
        .map(|p| p.to_string_lossy().to_string())
        .map_err(|_| format!("Input file not found: {}", path))
}
