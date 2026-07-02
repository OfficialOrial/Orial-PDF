use std::io::Read;
use std::path::Path;
use std::process::{Command, Stdio};
use crate::services::libreoffice::config;
use crate::services::libreoffice::discovery;
use crate::services::filesystem::writer::copy_file;
use crate::models::ToolResult;

pub fn convert_with_libreoffice(input: &str, output: &str, soffice_path: &str) -> ToolResult {
    let ext = Path::new(output)
        .extension()
        .and_then(|e| e.to_str())
        .unwrap_or("pdf");
    let out_dir = Path::new(output)
        .parent()
        .map(|p| p.to_string_lossy().to_string())
        .unwrap_or_else(|| ".".to_string());
    let input_abs = match std::fs::canonicalize(input) {
        Ok(p) => p.to_string_lossy().to_string(),
        Err(_) => return ToolResult::err(format!("Input file not found: {}", input)),
    };

    let soffice_path = Path::new(soffice_path);
    let soffice_exe = discovery::find_soffice_executable(soffice_path);

    let mut cmd = Command::new(&soffice_exe);
    cmd.arg("--headless")
        .arg("--norestore")
        .arg("--convert-to")
        .arg(ext)
        .arg("--outdir")
        .arg(&out_dir)
        .arg(&input_abs)
        .stdout(Stdio::null())
        .stderr(Stdio::piped());

    if let Some(dir) = soffice_path.parent() {
        if dir.exists() {
            cmd.current_dir(dir);
        }
    }

    let mut child = match cmd.spawn() {
        Ok(c) => c,
        Err(e) => return ToolResult::err(format!("Failed to start LibreOffice: {}", e)),
    };

    let timeout = config::timeout();
    let start = std::time::Instant::now();
    let stderr = child.stderr.take();

    loop {
        match child.try_wait() {
            Ok(Some(status)) => {
                let mut err_msg = String::new();
                if let Some(mut stderr) = stderr {
                    let _ = stderr.read_to_string(&mut err_msg);
                }
                if status.success() {
                    let stem = Path::new(input).file_stem().and_then(|s| s.to_str()).unwrap_or("output");
                    let expected = Path::new(&out_dir).join(format!("{}.{}", stem, ext));
                    if expected.exists() {
                        if let Err(e) = copy_file(expected.to_string_lossy().as_ref(), output) {
                            return ToolResult::err(e);
                        }
                        return ToolResult::ok(output.to_string(), format!("Converted to .{} via LibreOffice", ext));
                    }
                    let pdf_path = Path::new(&out_dir).join(format!("{}.pdf", stem));
                    if pdf_path.exists() {
                        if let Err(e) = copy_file(pdf_path.to_string_lossy().as_ref(), output) {
                            return ToolResult::err(e);
                        }
                        return ToolResult::ok(output.to_string(), format!("Converted to .{} via LibreOffice", ext));
                    }
                    return ToolResult::err(format!("LibreOffice finished but no output file found for .{}.\nStderr: {}", ext, err_msg.trim()));
                } else {
                    let code = status.code().unwrap_or(-1);
                    return ToolResult::err(format!("LibreOffice failed (exit {})\n{}", code, err_msg.trim()));
                }
            }
            Ok(None) => {
                if start.elapsed() > timeout {
                    let _ = child.kill();
                    return ToolResult::err(format!("LibreOffice timed out after {}s", crate::config::LIBREOFFICE_TIMEOUT_SECS));
                }
                std::thread::sleep(config::poll_interval());
            }
            Err(e) => {
                return ToolResult::err(format!("LibreOffice process error: {}", e));
            }
        }
    }
}
