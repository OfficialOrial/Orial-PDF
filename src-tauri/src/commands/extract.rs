use tokio::sync::Mutex;
use crate::services::stirling::StirlingServer;
use crate::services::stirling::operations;
use crate::models::ToolResult;
use crate::commands::OutputDirState;
use crate::utils::paths;

#[tauri::command]
pub async fn extract_pages(
    server: tauri::State<'_, Mutex<StirlingServer>>,
    out_dir: tauri::State<'_, OutputDirState>,
    input: String, page_numbers: String,
) -> Result<ToolResult, String> {
    let dir = out_dir.read().map(|d| d.clone()).unwrap_or_else(|_| paths::app_documents_dir().to_string_lossy().to_string());
    let name = format!("extracted_{}", uuid::Uuid::new_v4());
    let output = std::path::PathBuf::from(&dir).join(format!("{}.pdf", name)).to_string_lossy().to_string();
    let _ = std::fs::create_dir_all(&dir);
    Ok(operations::extract_pages(&server, &input, &output, &page_numbers).await)
}

#[tauri::command]
pub async fn get_pdf_metadata(server: tauri::State<'_, Mutex<StirlingServer>>, input: String) -> Result<ToolResult, String> {
    Ok(operations::get_metadata(&server, &input).await)
}

#[tauri::command]
pub async fn extract_text(
    server: tauri::State<'_, Mutex<StirlingServer>>,
    out_dir: tauri::State<'_, OutputDirState>,
    input: String,
) -> Result<ToolResult, String> {
    let dir = out_dir.read().map(|d| d.clone()).unwrap_or_else(|_| paths::app_documents_dir().to_string_lossy().to_string());
    let name = format!("extracted_text_{}", uuid::Uuid::new_v4());
    let output = std::path::PathBuf::from(&dir).join(format!("{}.txt", name)).to_string_lossy().to_string();
    let _ = std::fs::create_dir_all(&dir);
    Ok(operations::extract_text(&server, &input, &output).await)
}
