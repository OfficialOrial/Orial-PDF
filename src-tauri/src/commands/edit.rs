use crate::models::ToolResult;

#[tauri::command]
pub async fn edit_pdf(
    server: tauri::State<'_, tokio::sync::Mutex<crate::services::stirling::StirlingServer>>,
    out_dir: tauri::State<'_, crate::commands::OutputDirState>,
    input: String,
) -> Result<ToolResult, String> {
    let output_dir = out_dir.read().map_err(|e| e.to_string())?.clone();
    let stem = std::path::Path::new(&input)
        .file_stem()
        .and_then(|s| s.to_str())
        .unwrap_or("output");
    let output = format!("{}/{}_edited_{}.pdf", output_dir, stem, uuid::Uuid::new_v4());

    let soffice = server.lock().await.soffice_path();
    match soffice {
        Some(ref p) => {
            let odt_output = format!("{}/{}_temp_{}.odt", output_dir, stem, uuid::Uuid::new_v4());
            let convert_result = crate::services::libreoffice::process::convert_with_libreoffice(&input, &odt_output, p);
            if !convert_result.success {
                return Ok(convert_result);
            }
            let result = crate::services::libreoffice::process::convert_with_libreoffice(&odt_output, &output, p);
            let _ = std::fs::remove_file(&odt_output);
            if result.success {
                Ok(ToolResult::ok(output, "PDF prepared for editing via LibreOffice".into()))
            } else {
                Ok(result)
            }
        }
        None => {
            let result = crate::services::stirling::operations::repair(&server, &input, &output).await;
            if result.success {
                Ok(ToolResult::ok(output, "PDF prepared for editing via Stirling".into()))
            } else {
                Ok(result)
            }
        }
    }
}
