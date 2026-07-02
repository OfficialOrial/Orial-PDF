use tokio::sync::Mutex;
use crate::services::stirling::StirlingServer;
use crate::services::stirling::operations;
use crate::models::ToolResult;
use crate::commands::OutputDirState;
use crate::utils::paths;

#[tauri::command]
pub async fn split_pdf(
    server: tauri::State<'_, Mutex<StirlingServer>>,
    out_dir: tauri::State<'_, OutputDirState>,
    input: String, mode: String, ranges: String, page_count: i32,
) -> Result<ToolResult, String> {
    let dir = out_dir.read().map(|d| d.clone()).unwrap_or_else(|_| paths::app_documents_dir().to_string_lossy().to_string());
    let name = format!("split_{}", uuid::Uuid::new_v4());
    let output = std::path::PathBuf::from(&dir).join(format!("{}.zip", name)).to_string_lossy().to_string();
    let _ = std::fs::create_dir_all(&dir);
    Ok(operations::split_pdf(&server, &input, &output, &mode, &ranges, page_count).await)
}
