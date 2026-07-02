use std::path::{Path, PathBuf};
use uuid::Uuid;
use crate::models::ToolResult;
use crate::config;

#[allow(dead_code)]
pub struct OutputManager {
    base_dir: String,
}

#[allow(dead_code)]
impl OutputManager {
    pub fn new(base_dir: String) -> Self {
        Self { base_dir }
    }

    pub fn base_dir(&self) -> &str {
        &self.base_dir
    }

    pub fn update_base_dir(&mut self, dir: String) {
        self.base_dir = dir;
    }

    pub fn resolve_path(&self, prefix: &str, ext: &str) -> String {
        let name = format!("{}_{}.{}", prefix, Uuid::new_v4(), ext);
        let dir = PathBuf::from(&self.base_dir);
        let _ = std::fs::create_dir_all(&dir);
        dir.join(&name).to_string_lossy().to_string()
    }

    pub fn resolve_path_with_stem(&self, input_path: &str, prefix: &str, ext: &str) -> String {
        let stem = Path::new(input_path)
            .file_stem()
            .and_then(|s| s.to_str())
            .unwrap_or("output");
        let name_prefix = format!("{}_{}", stem, prefix);
        self.resolve_path(&name_prefix, ext)
    }

    pub fn write_result(&self, src: &str, dst: &str) -> Result<ToolResult, String> {
        let parent = Path::new(dst).parent().ok_or_else(|| format!("Invalid output path: {}", dst))?;
        std::fs::create_dir_all(parent).map_err(|e| format!("Cannot create output directory {}: {}", parent.display(), e))?;
        std::fs::copy(src, dst).map_err(|e| format!("Cannot copy from {} to {}: {}", src, dst, e))?;
        Ok(ToolResult::ok(dst.to_string(), "Operation completed successfully".into()))
    }

    pub fn ensure_default_dir() -> String {
        let dir = dirs::document_dir()
            .unwrap_or_else(|| std::env::temp_dir())
            .join(config::DEFAULT_OUTPUT_DIR_NAME);
        let _ = std::fs::create_dir_all(&dir);
        dir.to_string_lossy().to_string()
    }

    pub fn ensure_dir_exists(dir: &str) -> Result<(), String> {
        let p = Path::new(dir);
        if !p.exists() {
            std::fs::create_dir_all(p).map_err(|e| format!("Cannot create directory: {}", e))?;
        }
        Ok(())
    }
}