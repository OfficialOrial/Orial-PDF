use crate::models::ToolResult;

#[tauri::command]
pub async fn compare_pdf(
    server: tauri::State<'_, tokio::sync::Mutex<crate::services::stirling::StirlingServer>>,
    out_dir: tauri::State<'_, crate::commands::OutputDirState>,
    left: String,
    right: String,
) -> Result<ToolResult, String> {
    use crate::services::stirling::operations;
    use std::path::Path;

    let output_dir = out_dir.read().map_err(|e| e.to_string())?.clone();

    let stem = Path::new(&left)
        .file_stem()
        .and_then(|s| s.to_str())
        .unwrap_or("compare");
    let output = format!("{}/{}_diff_{}.txt", output_dir, stem, uuid::Uuid::new_v4());

    let left_out = format!("{}/left_{}.txt", output_dir, uuid::Uuid::new_v4());
    let right_out = format!("{}/right_{}.txt", output_dir, uuid::Uuid::new_v4());

    let left_result = operations::extract_text(&server, &left, &left_out).await;
    let right_result = operations::extract_text(&server, &right, &right_out).await;

    if !left_result.success {
        let _ = std::fs::remove_file(&left_out);
        let _ = std::fs::remove_file(&right_out);
        return Ok(ToolResult::err(format!("Failed to extract text from left file: {}", left_result.message)));
    }
    if !right_result.success {
        let _ = std::fs::remove_file(&left_out);
        let _ = std::fs::remove_file(&right_out);
        return Ok(ToolResult::err(format!("Failed to extract text from right file: {}", right_result.message)));
    }

    let left_content = std::fs::read_to_string(&left_out).unwrap_or_default();
    let right_content = std::fs::read_to_string(&right_out).unwrap_or_default();

    let _ = std::fs::remove_file(&left_out);
    let _ = std::fs::remove_file(&right_out);

    let left_lines: Vec<&str> = left_content.lines().collect();
    let right_lines: Vec<&str> = right_content.lines().collect();

    let max_lines = left_lines.len().max(right_lines.len());
    let mut diff_count = 0;
    let mut diff_output = String::new();

    for i in 0..max_lines {
        let l = left_lines.get(i).unwrap_or(&"");
        let r = right_lines.get(i).unwrap_or(&"");
        if l != r {
            diff_count += 1;
            if diff_count <= 50 {
                let line_num = i + 1;
                diff_output.push_str(&format!("--- Line {} ---\n", line_num));
                diff_output.push_str(&format!("- {}\n", l));
                diff_output.push_str(&format!("+ {}\n", r));
                diff_output.push('\n');
            }
        }
    }

    if diff_count == 0 {
        diff_output = "No differences found. The two PDFs are text-identical.".to_string();
    } else {
        let preview = format!("Found {} difference(s):\n\n{}", diff_count, diff_output);
        if diff_count > 50 {
            diff_output = format!("{}\n... and {} more difference(s) (truncated)", preview, diff_count - 50);
        } else {
            diff_output = preview;
        }
    }

    if let Err(e) = std::fs::write(&output, &diff_output) {
        return Ok(ToolResult::err(format!("Failed to write comparison result: {}", e)));
    }

    Ok(ToolResult::ok(
        output,
        format!("Comparison complete: {} difference(s) found", diff_count),
    ))
}
