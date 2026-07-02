use crate::models::ToolResult;

#[tauri::command]
pub async fn batch_process(
    server: tauri::State<'_, tokio::sync::Mutex<crate::services::stirling::StirlingServer>>,
    out_dir: tauri::State<'_, crate::commands::OutputDirState>,
    inputs: Vec<String>,
    operation: String,
) -> Result<ToolResult, String> {
    use crate::services::stirling::operations;

    let output_dir = out_dir.read().map_err(|e| e.to_string())?.clone();
    let total = inputs.len();
    let mut completed = 0usize;
    let mut failed = 0usize;

    for input in &inputs {
        let ext = std::path::Path::new(input)
            .extension()
            .and_then(|e| e.to_str())
            .unwrap_or("pdf");
        let stem = std::path::Path::new(input)
            .file_stem()
            .and_then(|s| s.to_str())
            .unwrap_or("output");
        let output = format!("{}/{}_batch_{}.{}", output_dir, stem, uuid::Uuid::new_v4(), ext);

        let result = match operation.to_lowercase().as_str() {
            "compress" => operations::compress_pdf(&server, input, &output, "medium").await,
            "ocr" => operations::ocr_pdf(&server, input, &output, "eng", "force-ocr", false, false).await,
            "rotate" => operations::rotate_pdf(&server, input, &output, 90).await,
            "protect" => operations::add_password(&server, input, &output, "password", "", 256, false, true, true).await,
            "convert" => {
                let pdf_output = format!("{}/{}_batch_{}.pdf", output_dir, stem, uuid::Uuid::new_v4());
                operations::convert_to_pdf(&server, input, &pdf_output).await
            }
            _ => {
                let pdf_output = format!("{}/{}_batch_{}.pdf", output_dir, stem, uuid::Uuid::new_v4());
                operations::compress_pdf(&server, input, &pdf_output, "medium").await
            }
        };

        if result.success {
            completed += 1;
        } else {
            failed += 1;
        }
    }

    Ok(ToolResult::ok(
        output_dir,
        format!("Batch processing complete: {} succeeded, {} failed out of {}", completed, failed, total),
    ))
}
