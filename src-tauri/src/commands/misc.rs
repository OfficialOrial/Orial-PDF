use tokio::sync::Mutex;
use crate::services::stirling::StirlingServer;
use crate::services::stirling::operations;
use crate::models::ToolResult;
use crate::commands::OutputDirState;
use crate::utils::paths;

macro_rules! output_path {
    ($dir:expr, $prefix:expr, $ext:expr) => {{
        let d = $dir.read().map(|d| d.clone()).unwrap_or_else(|_| paths::app_documents_dir().to_string_lossy().to_string());
        let name = format!("{}_{}", $prefix, uuid::Uuid::new_v4());
        let _ = std::fs::create_dir_all(&d);
        std::path::PathBuf::from(&d).join(format!("{}.{}", name, $ext)).to_string_lossy().to_string()
    }};
}

#[tauri::command]
pub async fn crop_pdf(
    server: tauri::State<'_, Mutex<StirlingServer>>,
    out_dir: tauri::State<'_, OutputDirState>,
    input: String, x: i32, y: i32, width: i32, height: i32,
) -> Result<ToolResult, String> {
    let output = output_path!(out_dir, "cropped", "pdf");
    Ok(operations::crop_pdf(&server, &input, &output, x, y, width, height).await)
}

#[tauri::command]
pub async fn scale_pages(
    server: tauri::State<'_, Mutex<StirlingServer>>,
    out_dir: tauri::State<'_, OutputDirState>,
    input: String, scale_factor: f64,
) -> Result<ToolResult, String> {
    let output = output_path!(out_dir, "scaled", "pdf");
    Ok(operations::scale_pages(&server, &input, &output, scale_factor).await)
}

#[tauri::command]
pub async fn multi_page_layout(
    server: tauri::State<'_, Mutex<StirlingServer>>,
    out_dir: tauri::State<'_, OutputDirState>,
    input: String, pages_per_sheet: i32,
) -> Result<ToolResult, String> {
    let output = output_path!(out_dir, "layout", "pdf");
    Ok(operations::multi_page_layout(&server, &input, &output, pages_per_sheet).await)
}

#[tauri::command]
pub async fn split_by_size(
    server: tauri::State<'_, Mutex<StirlingServer>>,
    out_dir: tauri::State<'_, OutputDirState>,
    input: String, split_type: String, value: i32,
) -> Result<ToolResult, String> {
    let output = output_path!(out_dir, "split", "pdf");
    Ok(operations::split_by_size(&server, &input, &output, &split_type, value).await)
}

#[tauri::command]
pub async fn remove_blanks(
    server: tauri::State<'_, Mutex<StirlingServer>>,
    out_dir: tauri::State<'_, OutputDirState>,
    input: String, threshold: f64,
) -> Result<ToolResult, String> {
    let output = output_path!(out_dir, "noblanks", "pdf");
    Ok(operations::remove_blanks(&server, &input, &output, threshold).await)
}

#[tauri::command]
pub async fn add_page_numbers(
    server: tauri::State<'_, Mutex<StirlingServer>>,
    out_dir: tauri::State<'_, OutputDirState>,
    input: String, position: String, margin: i32,
) -> Result<ToolResult, String> {
    let output = output_path!(out_dir, "numbered", "pdf");
    Ok(operations::add_page_numbers(&server, &input, &output, &position, margin).await)
}

#[tauri::command]
pub async fn add_stamp(
    server: tauri::State<'_, Mutex<StirlingServer>>,
    out_dir: tauri::State<'_, OutputDirState>,
    input: String, stamp_text: String, font_size: i32, opacity: f64,
) -> Result<ToolResult, String> {
    let output = output_path!(out_dir, "stamped", "pdf");
    Ok(operations::add_stamp(&server, &input, &output, &stamp_text, font_size, opacity).await)
}

#[tauri::command]
pub async fn set_metadata(
    server: tauri::State<'_, Mutex<StirlingServer>>,
    out_dir: tauri::State<'_, OutputDirState>,
    input: String, title: String, author: String, subject: String, keywords: String,
) -> Result<ToolResult, String> {
    let output = output_path!(out_dir, "metadata", "pdf");
    Ok(operations::set_metadata_stirling(&server, &input, &output, &title, &author, &subject, &keywords).await)
}

#[tauri::command]
pub async fn remove_metadata_stirling(
    server: tauri::State<'_, Mutex<StirlingServer>>,
    out_dir: tauri::State<'_, OutputDirState>,
    input: String,
) -> Result<ToolResult, String> {
    let output = output_path!(out_dir, "nometa", "pdf");
    Ok(operations::remove_metadata_stirling(&server, &input, &output).await)
}

#[tauri::command]
pub async fn flatten_pdf(
    server: tauri::State<'_, Mutex<StirlingServer>>,
    out_dir: tauri::State<'_, OutputDirState>,
    input: String,
) -> Result<ToolResult, String> {
    let output = output_path!(out_dir, "flattened", "pdf");
    Ok(operations::flatten(&server, &input, &output).await)
}

#[tauri::command]
pub async fn repair_pdf(
    server: tauri::State<'_, Mutex<StirlingServer>>,
    out_dir: tauri::State<'_, OutputDirState>,
    input: String,
) -> Result<ToolResult, String> {
    let output = output_path!(out_dir, "repaired", "pdf");
    Ok(operations::repair(&server, &input, &output).await)
}

#[tauri::command]
pub async fn extract_images_pdf(
    server: tauri::State<'_, Mutex<StirlingServer>>,
    out_dir: tauri::State<'_, OutputDirState>,
    input: String,
) -> Result<ToolResult, String> {
    let output = output_path!(out_dir, "images", "zip");
    Ok(operations::extract_images(&server, &input, &output).await)
}

#[tauri::command]
pub async fn auto_rename_pdf(
    server: tauri::State<'_, Mutex<StirlingServer>>,
    out_dir: tauri::State<'_, OutputDirState>,
    input: String, pattern: String,
) -> Result<ToolResult, String> {
    let output = output_path!(out_dir, "renamed", "pdf");
    Ok(operations::auto_rename(&server, &input, &output, &pattern).await)
}

#[tauri::command]
pub async fn sanitize_pdf(
    server: tauri::State<'_, Mutex<StirlingServer>>,
    out_dir: tauri::State<'_, OutputDirState>,
    input: String,
) -> Result<ToolResult, String> {
    let output = output_path!(out_dir, "sanitized", "pdf");
    Ok(operations::sanitize(&server, &input, &output).await)
}

#[tauri::command]
pub async fn change_permissions(
    server: tauri::State<'_, Mutex<StirlingServer>>,
    out_dir: tauri::State<'_, OutputDirState>,
    input: String, password: String, owner_password: String, can_print: bool, can_modify: bool, can_extract: bool,
) -> Result<ToolResult, String> {
    let output = output_path!(out_dir, "permissions", "pdf");
    Ok(operations::change_permissions(&server, &input, &output, &password, &owner_password, can_print, can_modify, can_extract).await)
}

#[tauri::command]
pub async fn auto_split_pdf(
    server: tauri::State<'_, Mutex<StirlingServer>>,
    out_dir: tauri::State<'_, OutputDirState>,
    input: String, page_count: i32,
) -> Result<ToolResult, String> {
    let output = output_path!(out_dir, "autosplit", "pdf");
    Ok(operations::auto_split_pdf(&server, &input, &output, page_count).await)
}

#[tauri::command]
pub async fn convert_to_pdfa(
    server: tauri::State<'_, Mutex<StirlingServer>>,
    out_dir: tauri::State<'_, OutputDirState>,
    input: String,
) -> Result<ToolResult, String> {
    let output = output_path!(out_dir, "pdfa", "pdf");
    Ok(operations::convert_to_pdfa(&server, &input, &output).await)
}

#[tauri::command]
pub async fn remove_annotations(
    server: tauri::State<'_, Mutex<StirlingServer>>,
    out_dir: tauri::State<'_, OutputDirState>,
    input: String,
) -> Result<ToolResult, String> {
    let output = output_path!(out_dir, "noannot", "pdf");
    Ok(operations::remove_annotations(&server, &input, &output).await)
}

#[tauri::command]
pub async fn overlay_pdf(
    server: tauri::State<'_, Mutex<StirlingServer>>,
    out_dir: tauri::State<'_, OutputDirState>,
    input: String, overlay: String, position: String,
) -> Result<ToolResult, String> {
    let output = output_path!(out_dir, "overlaid", "pdf");
    Ok(operations::overlay_pdf(&server, &input, &overlay, &output, &position).await)
}

#[tauri::command]
pub async fn cert_sign_pdf(
    server: tauri::State<'_, Mutex<StirlingServer>>,
    out_dir: tauri::State<'_, OutputDirState>,
    input: String, cert_path: String, password: String, sig_type: String,
) -> Result<ToolResult, String> {
    let output = output_path!(out_dir, "signed", "pdf");
    Ok(operations::cert_sign(&server, &input, &output, &cert_path, &password, &sig_type).await)
}
