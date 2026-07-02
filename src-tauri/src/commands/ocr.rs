use tokio::sync::Mutex;
use crate::services::stirling::StirlingServer;
use crate::services::stirling::operations;
use crate::services::tesseract;
use crate::models::ToolResult;
use crate::commands::OutputDirState;
use crate::utils::paths;

#[tauri::command]
pub async fn ocr_pdf(
    server: tauri::State<'_, Mutex<StirlingServer>>,
    out_dir: tauri::State<'_, OutputDirState>,
    input: String, language: String, ocr_type: String, deskew: bool, clean: bool,
) -> Result<ToolResult, String> {
    let dir = out_dir.read().map(|d| d.clone()).unwrap_or_else(|_| paths::app_documents_dir().to_string_lossy().to_string());
    let _ = std::fs::create_dir_all(&dir);

    let tess_path = tesseract::find_tesseract();
    if let Some(ref path) = tess_path {
        let psm = if ocr_type == "force-ocr" { "3" } else { "1" };
        let name = format!("ocr_{}", uuid::Uuid::new_v4());
        let output = std::path::PathBuf::from(&dir).join(format!("{}.pdf", name)).to_string_lossy().to_string();
        let input_clone = input.clone();
        let lang_clone = language.clone();
        let out_clone = output.clone();
        let path_clone = path.clone();

        let result = tokio::task::spawn_blocking(move || {
            tesseract::ocr_pdf(&path_clone, &input_clone, &out_clone, &lang_clone, psm)
        }).await.map_err(|e| e.to_string())?;

        if result.success {
            return Ok(result);
        }
        eprintln!("Tesseract OCR failed, falling back to Stirling: {}", result.message);
    } else {
        eprintln!("Tesseract not found, using Stirling OCR");
    }

    let name2 = format!("ocr_{}", uuid::Uuid::new_v4());
    let output2 = std::path::PathBuf::from(&dir).join(format!("{}.pdf", name2)).to_string_lossy().to_string();
    Ok(operations::ocr_pdf(&server, &input, &output2, &language, &ocr_type, deskew, clean).await)
}

/// Direct Tesseract OCR - same as ocr_pdf, kept as alias for explicit direct use.
#[tauri::command]
pub async fn ocr_pdf_direct(
    server: tauri::State<'_, Mutex<StirlingServer>>,
    out_dir: tauri::State<'_, OutputDirState>,
    input: String, language: String, ocr_type: String, deskew: bool, clean: bool,
) -> Result<ToolResult, String> {
    ocr_pdf(server, out_dir, input, language, ocr_type, deskew, clean).await
}
