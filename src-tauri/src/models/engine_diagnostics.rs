use serde::{Deserialize, Serialize};
use crate::models::EngineStatus;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EngineDiagnostics {
    pub status: EngineStatus,
    pub port: u16,
    pub jar_found: bool,
    pub java_found: bool,
    pub soffice_found: bool,
    pub tesseract_found: bool,
    pub jar_path: String,
    pub java_path: String,
    pub soffice_path: String,
    pub tesseract_path: String,
    pub temp_dir: String,
    pub pid: Option<u32>,
    pub healthy: bool,
    pub started_at: Option<String>,
    pub restarts: u32,
    pub last_error: Option<String>,
}
