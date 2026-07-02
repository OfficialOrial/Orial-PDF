use std::path::Path;
use tokio::sync::Mutex;
use crate::services::stirling::StirlingServer;
use crate::services::stirling::operations;
use crate::services::libreoffice::process::convert_with_libreoffice;
use crate::models::ToolResult;
use crate::commands::OutputDirState;
use crate::utils::paths;

#[tauri::command]
pub async fn convert_to_pdf(
    server: tauri::State<'_, Mutex<StirlingServer>>,
    out_dir: tauri::State<'_, OutputDirState>,
    input_path: String,
) -> Result<ToolResult, String> {
    let dir = out_dir.read().map(|d| d.clone()).unwrap_or_else(|_| paths::app_documents_dir().to_string_lossy().to_string());
    let stem = Path::new(&input_path).file_stem().and_then(|s| s.to_str()).unwrap_or("output");
    let name = format!("{}_{}", stem, uuid::Uuid::new_v4());
    let output = std::path::PathBuf::from(&dir).join(format!("{}.pdf", name)).to_string_lossy().to_string();
    let _ = std::fs::create_dir_all(&dir);

    let soffice = server.lock().await.soffice_path();
    if let Some(ref p) = soffice {
        let result = convert_with_libreoffice(&input_path, &output, p);
        if result.success {
            return Ok(result);
        }
    }

    Ok(operations::convert_to_pdf(&server, &input_path, &output).await)
}

#[tauri::command]
pub async fn convert_pdf_file(
    server: tauri::State<'_, Mutex<StirlingServer>>,
    out_dir: tauri::State<'_, OutputDirState>,
    input: String,
    format: String,
) -> Result<ToolResult, String> {
    let ext = match format.as_str() {
        "docx" | "pptx" | "xlsx" | "html" | "xml" | "epub" | "text" => format.as_str(),
        "markdown" => "md",
        "tiff" => "tiff",
        "imagezip" => "zip",
        "csv" => "csv",
        _ => return Err(format!("Unsupported format: {}", format)),
    };
    let dir = out_dir.read().map(|d| d.clone()).unwrap_or_else(|_| paths::app_documents_dir().to_string_lossy().to_string());
    let stem = Path::new(&input)
        .file_stem()
        .and_then(|s| s.to_str())
        .unwrap_or("output");
    let prefix = format!("{}_{}_{}", stem, format, uuid::Uuid::new_v4());
    let output = std::path::PathBuf::from(&dir).join(format!("{}.{}", prefix, ext)).to_string_lossy().to_string();
    let _ = std::fs::create_dir_all(&dir);

    let libreoffice_formats = ["docx", "pptx", "xlsx", "html", "xml", "epub", "text", "csv"];
    if libreoffice_formats.contains(&format.as_str()) {
        let soffice = server.lock().await.soffice_path();
        match soffice {
            Some(ref p) => Ok(convert_with_libreoffice(&input, &output, p)),
            None => Err("LibreOffice not found. Please ensure LibreOffice is bundled correctly.".to_string()),
        }
    } else if format.as_str() == "markdown" {
        let soffice = server.lock().await.soffice_path();
        match soffice {
            Some(ref p) => Ok(crate::services::libreoffice::converter::convert_markdown_to_pdf(&input, &output, p)),
            None => Err("LibreOffice not found for Markdown conversion.".to_string()),
        }
    } else {
        let (endpoint, file_param) = match format.as_str() {
            "tiff" => ("convert/pdf/img", "fileInput"),
            "imagezip" => ("convert/pdf/img", "fileInput"),
            _ => return Err(format!("Unsupported format: {}", format)),
        };
        Ok(operations::convert_file(&server, &input, &output, endpoint, file_param).await)
    }
}

#[tauri::command]
pub async fn convert_html_to_pdf(
    server: tauri::State<'_, Mutex<StirlingServer>>,
    out_dir: tauri::State<'_, OutputDirState>,
    input: String,
) -> Result<ToolResult, String> {
    let dir = out_dir.read().map(|d| d.clone()).unwrap_or_else(|_| paths::app_documents_dir().to_string_lossy().to_string());
    let stem = Path::new(&input)
        .file_stem()
        .and_then(|s| s.to_str())
        .unwrap_or("output");
    let name = format!("{}_{}_html", stem, uuid::Uuid::new_v4());
    let output = std::path::PathBuf::from(&dir).join(format!("{}.pdf", name)).to_string_lossy().to_string();
    let _ = std::fs::create_dir_all(&dir);
    let soffice = server.lock().await.soffice_path();
    match soffice {
        Some(ref p) => Ok(crate::services::libreoffice::converter::convert_html_to_pdf(&input, &output, p)),
        None => Err("LibreOffice not found. Please ensure LibreOffice is bundled correctly.".to_string()),
    }
}

#[tauri::command]
pub async fn convert_url_to_pdf(
    server: tauri::State<'_, Mutex<StirlingServer>>,
    out_dir: tauri::State<'_, OutputDirState>,
    url: String,
) -> Result<ToolResult, String> {
    let dir = out_dir.read().map(|d| d.clone()).unwrap_or_else(|_| paths::app_documents_dir().to_string_lossy().to_string());
    let name = format!("url_{}", uuid::Uuid::new_v4());
    let output = std::path::PathBuf::from(&dir).join(format!("{}.pdf", name)).to_string_lossy().to_string();
    let _ = std::fs::create_dir_all(&dir);
    let soffice = server.lock().await.soffice_path();
    match soffice {
        Some(ref p) => Ok(crate::services::libreoffice::converter::convert_url_to_pdf(&url, &output, p)),
        None => Err("LibreOffice not found. Please ensure LibreOffice is bundled correctly.".to_string()),
    }
}

#[tauri::command]
pub async fn convert_markdown_to_pdf(
    server: tauri::State<'_, Mutex<StirlingServer>>,
    out_dir: tauri::State<'_, OutputDirState>,
    input: String,
) -> Result<ToolResult, String> {
    let dir = out_dir.read().map(|d| d.clone()).unwrap_or_else(|_| paths::app_documents_dir().to_string_lossy().to_string());
    let stem = Path::new(&input)
        .file_stem()
        .and_then(|s| s.to_str())
        .unwrap_or("output");
    let name = format!("{}_{}_md", stem, uuid::Uuid::new_v4());
    let output = std::path::PathBuf::from(&dir).join(format!("{}.pdf", name)).to_string_lossy().to_string();
    let _ = std::fs::create_dir_all(&dir);
    let soffice = server.lock().await.soffice_path();
    match soffice {
        Some(ref p) => Ok(crate::services::libreoffice::converter::convert_markdown_to_pdf(&input, &output, p)),
        None => Err("LibreOffice not found. Please ensure LibreOffice is bundled correctly.".to_string()),
    }
}
