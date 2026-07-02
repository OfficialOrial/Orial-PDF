use std::path::Path;
use std::process::Command;
use crate::models::ToolResult;

pub fn find_tesseract() -> Option<String> {
    let candidates = vec![
        Path::new("src-tauri/libreoffice/tesseract/tesseract.exe").to_path_buf(),
        Path::new("libreoffice/tesseract/tesseract.exe").to_path_buf(),
        std::env::current_exe().ok()
            .and_then(|p| p.parent().map(|d| d.join("libreoffice").join("tesseract").join("tesseract.exe")))
            .unwrap_or_default(),
        std::env::current_exe().ok()
            .and_then(|p| p.parent().and_then(|d| d.parent()).map(|d| d.join("libreoffice").join("tesseract").join("tesseract.exe")))
            .unwrap_or_default(),
        Path::new("C:\\Program Files\\Tesseract-OCR\\tesseract.exe").to_path_buf(),
    ];
    for c in &candidates {
        if c.exists() {
            return Some(c.to_string_lossy().to_string());
        }
    }
    None
}

pub fn find_tessdata_dir() -> Option<String> {
    let candidates = vec![
        Path::new("src-tauri/libreoffice/tesseract/tessdata").to_path_buf(),
        Path::new("libreoffice/tesseract/tessdata").to_path_buf(),
        std::env::current_exe().ok()
            .and_then(|p| p.parent().map(|d| d.join("libreoffice").join("tesseract").join("tessdata")))
            .unwrap_or_default(),
    ];
    for c in &candidates {
        if c.is_dir() {
            return Some(c.to_string_lossy().to_string());
        }
    }
    None
}

/// Run Tesseract OCR directly on a PDF, producing a searchable PDF output.
/// Uses Tesseract 5+'s built-in PDF input/output support.
pub fn ocr_pdf(
    tesseract_path: &str,
    input: &str,
    output: &str,
    language: &str,
    psm: &str,
) -> ToolResult {
    if !Path::new(input).exists() {
        return ToolResult::err(format!("Input file not found: {}", input));
    }

    let stem = Path::new(output)
        .file_stem()
        .and_then(|s| s.to_str())
        .unwrap_or("output");

    let out_dir = Path::new(output)
        .parent()
        .map(|p| p.to_string_lossy().to_string())
        .unwrap_or_else(|| ".".to_string());

    let temp_output = format!("{}/{}", out_dir, stem);

    let mut cmd = Command::new(tesseract_path);
    cmd.arg(input)
        .arg(&temp_output)
        .arg("pdf")
        .arg("-l")
        .arg(language);

    if !psm.is_empty() {
        cmd.arg("--psm").arg(psm);
    }

    if let Some(tessdata) = find_tessdata_dir() {
        cmd.env("TESSDATA_PREFIX", &tessdata);
    }

    let output_cmd = cmd.output();
    match output_cmd {
        Ok(out) => {
            let stderr_str = String::from_utf8_lossy(&out.stderr);
            let stdout_str = String::from_utf8_lossy(&out.stdout);

            if out.status.success() {
                let expected = format!("{}.pdf", temp_output);
                if Path::new(&expected).exists() {
                    if let Err(e) = std::fs::rename(&expected, output) {
                        return ToolResult::err(format!("Failed to move output: {}", e));
                    }
                    return ToolResult::ok(
                        output.to_string(),
                        format!("OCR complete via Tesseract (language: {})", language),
                    );
                }
                ToolResult::err(format!("Tesseract finished but no output PDF found.\nStdout: {}\nStderr: {}", stdout_str.trim(), stderr_str.trim()))
            } else {
                let code = out.status.code().unwrap_or(-1);
                ToolResult::err(format!("Tesseract failed (exit {})\nStderr: {}", code, stderr_str.trim()))
            }
        }
        Err(e) => ToolResult::err(format!("Failed to launch Tesseract: {}", e)),
    }
}
