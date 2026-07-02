use tokio::sync::Mutex;
use crate::services::stirling::StirlingServer;
use crate::services::stirling::operations;
use crate::models::ToolResult;
use crate::commands::OutputDirState;
use crate::utils::paths;

#[tauri::command]
pub async fn add_watermark(
    server: tauri::State<'_, Mutex<StirlingServer>>,
    out_dir: tauri::State<'_, OutputDirState>,
    input: String, text: String, font_size: i32, opacity: f64, rotation: f64,
) -> Result<ToolResult, String> {
    let dir = out_dir.read().map(|d| d.clone()).unwrap_or_else(|_| paths::app_documents_dir().to_string_lossy().to_string());
    let name = format!("watermarked_{}", uuid::Uuid::new_v4());
    let output = std::path::PathBuf::from(&dir).join(format!("{}.pdf", name)).to_string_lossy().to_string();
    let _ = std::fs::create_dir_all(&dir);
    Ok(operations::add_watermark(&server, &input, &output, &text, font_size, opacity, rotation).await)
}
