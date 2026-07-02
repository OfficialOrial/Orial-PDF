use tokio::sync::Mutex;
use crate::services::stirling::server::StirlingServer;
use crate::services::filesystem::writer;
use crate::models::ToolResult;

macro_rules! server_lock {
    ($server:expr) => { $server.lock().await };
}

pub async fn merge_pdfs(server: &Mutex<StirlingServer>, inputs: Vec<String>, output: &str) -> ToolResult {
    let srv = server_lock!(server);
    let client = match srv.client() {
        Some(c) => c,
        None => return ToolResult::err("Stirling engine not initialized".into()),
    };
    let result = client.post_multiple_files("general/merge-pdfs", "fileInput", &inputs, vec![]).await;
    if result.success {
        if let Some(ref src) = result.output_path {
            if let Err(e) = writer::copy_file(src, output) {
                return ToolResult::err(e);
            }
            return ToolResult::ok(output.to_string(), format!("Merged {} files successfully", inputs.len()));
        }
    }
    result
}

pub async fn split_pdf(server: &Mutex<StirlingServer>, input: &str, output: &str, mode: &str, ranges: &str, page_count: i32) -> ToolResult {
    let srv = server_lock!(server);
    let client = match srv.client() {
        Some(c) => c,
        None => return ToolResult::err("Stirling engine not initialized".into()),
    };
    let pc = page_count.to_string();
    let fields: Vec<(&str, &str)> = if mode == "every" && page_count > 0 {
        vec![("pageCount", pc.as_str())]
    } else {
        vec![("pageNumbers", ranges)]
    };
    let result = client.post_file("general/split-pages", "fileInput", input, fields).await;
    if result.success { if let Some(ref src) = result.output_path { if let Err(e) = writer::copy_file(src, output) { return ToolResult::err(e); } return ToolResult::ok(output.to_string(), "Split PDF saved".into()); } }
    result
}

pub async fn compress_pdf(server: &Mutex<StirlingServer>, input: &str, output: &str, level: &str) -> ToolResult {
    let optimize = match level { "low" => "1", "high" => "9", _ => "5" };
    let srv = server_lock!(server);
    let client = match srv.client() {
        Some(c) => c,
        None => return ToolResult::err("Stirling engine not initialized".into()),
    };
    let result = client.post_file("misc/compress-pdf", "fileInput", input, vec![("optimizeLevel", optimize)]).await;
    if result.success { if let Some(ref src) = result.output_path { if let Err(e) = writer::copy_file(src, output) { return ToolResult::err(e); } return ToolResult::ok(output.to_string(), "PDF compressed successfully".into()); } }
    result
}

pub async fn rotate_pdf(server: &Mutex<StirlingServer>, input: &str, output: &str, degrees: i16) -> ToolResult {
    let angle = degrees.to_string();
    let srv = server_lock!(server);
    let client = match srv.client() {
        Some(c) => c,
        None => return ToolResult::err("Stirling engine not initialized".into()),
    };
    let result = client.post_file("general/rotate-pdf", "fileInput", input, vec![("angle", &angle)]).await;
    if result.success { if let Some(ref src) = result.output_path { if let Err(e) = writer::copy_file(src, output) { return ToolResult::err(e); } return ToolResult::ok(output.to_string(), format!("Rotated by {}°", degrees)); } }
    result
}

pub async fn extract_pages(server: &Mutex<StirlingServer>, input: &str, output: &str, page_numbers: &str) -> ToolResult {
    let srv = server_lock!(server);
    let client = match srv.client() {
        Some(c) => c,
        None => return ToolResult::err("Stirling engine not initialized".into()),
    };
    let result = client.post_file("general/rearrange-pages", "fileInput", input, vec![("pageNumbers", page_numbers)]).await;
    if result.success { if let Some(ref src) = result.output_path { if let Err(e) = writer::copy_file(src, output) { return ToolResult::err(e); } return ToolResult::ok(output.to_string(), format!("Extracted pages {}", page_numbers)); } }
    result
}

pub async fn remove_pages(server: &Mutex<StirlingServer>, input: &str, output: &str, page_numbers: &str) -> ToolResult {
    let srv = server_lock!(server);
    let client = match srv.client() {
        Some(c) => c,
        None => return ToolResult::err("Stirling engine not initialized".into()),
    };
    let result = client.post_file("general/remove-pages", "fileInput", input, vec![("pageNumbers", page_numbers)]).await;
    if result.success { if let Some(ref src) = result.output_path { if let Err(e) = writer::copy_file(src, output) { return ToolResult::err(e); } return ToolResult::ok(output.to_string(), format!("Removed pages {}", page_numbers)); } }
    result
}

pub async fn reorder_pages(server: &Mutex<StirlingServer>, input: &str, output: &str, order: &str) -> ToolResult {
    let srv = server_lock!(server);
    let client = match srv.client() {
        Some(c) => c,
        None => return ToolResult::err("Stirling engine not initialized".into()),
    };
    let result = client.post_file("general/rearrange-pages", "fileInput", input, vec![("pageNumbers", order)]).await;
    if result.success { if let Some(ref src) = result.output_path { if let Err(e) = writer::copy_file(src, output) { return ToolResult::err(e); } return ToolResult::ok(output.to_string(), "Pages reordered successfully".into()); } }
    result
}

pub async fn add_watermark(server: &Mutex<StirlingServer>, input: &str, output: &str, text: &str, font_size: i32, opacity: f64, rotation: f64) -> ToolResult {
    let srv = server_lock!(server);
    let client = match srv.client() {
        Some(c) => c,
        None => return ToolResult::err("Stirling engine not initialized".into()),
    };
    let fs = font_size.to_string();
    let op = format!("{:.2}", opacity);
    let rot = format!("{:.1}", rotation);
    let result = client.post_file("security/add-watermark", "fileInput", input, vec![
        ("watermarkType", "text"), ("watermarkText", text), ("fontSize", &fs), ("opacity", &op), ("rotation", &rot),
    ]).await;
    if result.success { if let Some(ref src) = result.output_path { if let Err(e) = writer::copy_file(src, output) { return ToolResult::err(e); } return ToolResult::ok(output.to_string(), format!("Watermark '{}' applied", text)); } }
    result
}

pub async fn get_metadata(server: &Mutex<StirlingServer>, input: &str) -> ToolResult {
    let srv = server_lock!(server);
    let client = match srv.client() {
        Some(c) => c,
        None => return ToolResult::err("Stirling engine not initialized".into()),
    };
    let result = client.post_file("analysis/document-properties", "fileInput", input, vec![]).await;
    if result.success {
        if let Some(ref src) = result.output_path {
            if let Ok(data) = std::fs::read(src) {
                let text = String::from_utf8_lossy(&data).to_string();
                return ToolResult::ok(input.to_string(), text);
            }
            return ToolResult::ok(input.to_string(), "Metadata file read".into());
        }
    }
    ToolResult::ok(input.to_string(), "Could not fetch metadata".into())
}

pub async fn add_password(
    server: &Mutex<StirlingServer>, input: &str, output: &str,
    password: &str, owner_password: &str, key_length: i32,
    prevent_printing: bool, prevent_modify: bool, prevent_extract: bool,
) -> ToolResult {
    let srv = server_lock!(server);
    let client = match srv.client() {
        Some(c) => c,
        None => return ToolResult::err("Stirling engine not initialized".into()),
    };
    let kl = key_length.to_string();
    let mut fields = vec![
        ("password", password),
        ("keyLength", &kl),
        ("preventPrinting", if prevent_printing { "true" } else { "false" }),
        ("preventModify", if prevent_modify { "true" } else { "false" }),
        ("preventExtractContent", if prevent_extract { "true" } else { "false" }),
    ];
    if !owner_password.is_empty() {
        fields.push(("ownerPassword", owner_password));
    }
    let result = client.post_file("security/add-password", "fileInput", input, fields).await;
    if result.success { if let Some(ref src) = result.output_path { if let Err(e) = writer::copy_file(src, output) { return ToolResult::err(e); } return ToolResult::ok(output.to_string(), "Password added successfully".into()); } }
    result
}

pub async fn remove_password(server: &Mutex<StirlingServer>, input: &str, output: &str, password: &str) -> ToolResult {
    let srv = server_lock!(server);
    let client = match srv.client() {
        Some(c) => c,
        None => return ToolResult::err("Stirling engine not initialized".into()),
    };
    let result = client.post_file("security/remove-password", "fileInput", input, vec![("password", password)]).await;
    if result.success { if let Some(ref src) = result.output_path { if let Err(e) = writer::copy_file(src, output) { return ToolResult::err(e); } return ToolResult::ok(output.to_string(), "Password removed successfully".into()); } }
    result
}

pub async fn ocr_pdf(
    server: &Mutex<StirlingServer>, input: &str, output: &str,
    language: &str, ocr_type: &str, deskew: bool, clean: bool,
) -> ToolResult {
    let srv = server_lock!(server);
    let client = match srv.client() {
        Some(c) => c,
        None => return ToolResult::err("Stirling engine not initialized".into()),
    };
    let fields = vec![
        ("languages", language),
        ("ocrType", ocr_type),
        ("deskew", if deskew { "true" } else { "false" }),
        ("clean", if clean { "true" } else { "false" }),
    ];
    let result = client.post_file("misc/ocr-pdf", "fileInput", input, fields).await;
    if result.success { if let Some(ref src) = result.output_path { if let Err(e) = writer::copy_file(src, output) { return ToolResult::err(e); } return ToolResult::ok(output.to_string(), "OCR completed successfully".into()); } }
    result
}

pub async fn extract_text(server: &Mutex<StirlingServer>, input: &str, output: &str) -> ToolResult {
    let srv = server_lock!(server);
    let client = match srv.client() {
        Some(c) => c,
        None => return ToolResult::err("Stirling engine not initialized".into()),
    };
    let result = client.post_file("convert/pdf/text", "fileInput", input, vec![]).await;
    if result.success { if let Some(ref src) = result.output_path { if let Err(e) = writer::copy_file(src, output) { return ToolResult::err(e); } return ToolResult::ok(output.to_string(), "Text extracted successfully".into()); } }
    result
}

pub async fn convert_file(server: &Mutex<StirlingServer>, input: &str, output: &str, endpoint: &str, file_param: &str) -> ToolResult {
    let srv = server_lock!(server);
    let client = match srv.client() {
        Some(c) => c,
        None => return ToolResult::err("Stirling engine not initialized".into()),
    };
    let result = client.post_file(endpoint, file_param, input, vec![]).await;
    if result.success {
        if let Some(ref src) = result.output_path {
            if let Err(e) = writer::copy_file(src, output) {
                return ToolResult::err(e);
            }
            return ToolResult::ok(output.to_string(), "Conversion completed successfully".into());
        }
    }
    result
}

pub async fn convert_to_pdf(server: &Mutex<StirlingServer>, input_path: &str, output: &str) -> ToolResult {
    let ext = std::path::PathBuf::from(input_path).extension().and_then(|e| e.to_str()).unwrap_or("").to_lowercase();
    match ext.as_str() {
        "png" | "jpg" | "jpeg" | "bmp" | "tiff" | "webp" | "gif" => {
            let srv = server_lock!(server);
            let client = match srv.client() {
                Some(c) => c,
                None => return ToolResult::err("Stirling engine not initialized".into()),
            };
            let result = client.post_file("general/image-pdf", "imageInput", input_path, vec![]).await;
            if result.success { if let Some(ref src) = result.output_path { if let Err(e) = writer::copy_file(src, output) { return ToolResult::err(e); } return ToolResult::ok(output.to_string(), "Image converted to PDF".into()); } }
            result
        }
        _ => ToolResult::err(format!("Unsupported format: {}", ext)),
    }
}

pub async fn crop_pdf(server: &Mutex<StirlingServer>, input: &str, output: &str, x: i32, y: i32, width: i32, height: i32) -> ToolResult {
    let srv = server_lock!(server);
    let client = match srv.client() { Some(c) => c, None => return ToolResult::err("Stirling engine not initialized".into()) };
    let result = client.post_file("general/crop-pdf", "fileInput", input, vec![
        ("x", &x.to_string()), ("y", &y.to_string()),
        ("width", &width.to_string()), ("height", &height.to_string()),
    ]).await;
    if result.success { if let Some(ref src) = result.output_path { if let Err(e) = writer::copy_file(src, output) { return ToolResult::err(e); } return ToolResult::ok(output.to_string(), "PDF cropped successfully".into()); } }
    result
}

pub async fn scale_pages(server: &Mutex<StirlingServer>, input: &str, output: &str, scale_factor: f64) -> ToolResult {
    let srv = server_lock!(server);
    let client = match srv.client() { Some(c) => c, None => return ToolResult::err("Stirling engine not initialized".into()) };
    let result = client.post_file("general/scale-pages", "fileInput", input, vec![("scaleFactor", &format!("{:.2}", scale_factor))]).await;
    if result.success { if let Some(ref src) = result.output_path { if let Err(e) = writer::copy_file(src, output) { return ToolResult::err(e); } return ToolResult::ok(output.to_string(), "Pages scaled successfully".into()); } }
    result
}

pub async fn multi_page_layout(server: &Mutex<StirlingServer>, input: &str, output: &str, pages_per_sheet: i32) -> ToolResult {
    let srv = server_lock!(server);
    let client = match srv.client() { Some(c) => c, None => return ToolResult::err("Stirling engine not initialized".into()) };
    let result = client.post_file("general/multi-page-layout", "fileInput", input, vec![("pagesPerSheet", &pages_per_sheet.to_string())]).await;
    if result.success { if let Some(ref src) = result.output_path { if let Err(e) = writer::copy_file(src, output) { return ToolResult::err(e); } return ToolResult::ok(output.to_string(), "Multi-page layout applied".into()); } }
    result
}

pub async fn split_by_size(server: &Mutex<StirlingServer>, input: &str, output: &str, split_type: &str, value: i32) -> ToolResult {
    let srv = server_lock!(server);
    let client = match srv.client() { Some(c) => c, None => return ToolResult::err("Stirling engine not initialized".into()) };
    let result = client.post_file("general/split-by-size", "fileInput", input, vec![
        ("type", split_type), ("value", &value.to_string()),
    ]).await;
    if result.success { if let Some(ref src) = result.output_path { if let Err(e) = writer::copy_file(src, output) { return ToolResult::err(e); } return ToolResult::ok(output.to_string(), format!("Split by {}", split_type).into()); } }
    result
}

pub async fn overlay_pdf(server: &Mutex<StirlingServer>, input: &str, overlay: &str, output: &str, position: &str) -> ToolResult {
    let srv = server_lock!(server);
    let client = match srv.client() { Some(c) => c, None => return ToolResult::err("Stirling engine not initialized".into()) };
    let overlay_bytes = std::fs::read(overlay).unwrap_or_default();
    let overlay_name = std::path::Path::new(overlay).file_name().map(|s| s.to_string_lossy().to_string()).unwrap_or_else(|| "overlay.pdf".to_string());
    let input_bytes = std::fs::read(input).unwrap_or_default();
    let input_name = std::path::Path::new(input).file_name().map(|s| s.to_string_lossy().to_string()).unwrap_or_else(|| "input.pdf".to_string());
    let base = client.base_url();
    let http = client.client();
    let form = reqwest::multipart::Form::new()
        .part("fileInput", reqwest::multipart::Part::bytes(input_bytes).file_name(input_name))
        .part("overlayFile", reqwest::multipart::Part::bytes(overlay_bytes).file_name(overlay_name))
        .text("position", position.to_string());
    let url = format!("{}/api/v1/{}", base, "general/overlay-pdf");
    match http.post(&url).multipart(form).send().await {
        Ok(resp) if resp.status().is_success() => {
            let bytes = match resp.bytes().await { Ok(b) => b, Err(_) => return ToolResult::err("Empty response".into()) };
            if let Err(e) = std::fs::write(output, &bytes) { return ToolResult::err(format!("Write error: {}", e)); }
            ToolResult::ok(output.to_string(), "PDF overlay applied".into())
        }
        Ok(resp) => ToolResult::err(format!("Stirling returned HTTP {}", resp.status())),
        Err(e) => ToolResult::err(format!("Request failed: {}", e)),
    }
}

pub async fn remove_blanks(server: &Mutex<StirlingServer>, input: &str, output: &str, threshold: f64) -> ToolResult {
    let srv = server_lock!(server);
    let client = match srv.client() { Some(c) => c, None => return ToolResult::err("Stirling engine not initialized".into()) };
    let result = client.post_file("misc/remove-blank-pages", "fileInput", input, vec![("threshold", &format!("{:.2}", threshold))]).await;
    if result.success { if let Some(ref src) = result.output_path { if let Err(e) = writer::copy_file(src, output) { return ToolResult::err(e); } return ToolResult::ok(output.to_string(), "Blank pages removed".into()); } }
    result
}

pub async fn add_page_numbers(server: &Mutex<StirlingServer>, input: &str, output: &str, position: &str, margin: i32) -> ToolResult {
    let srv = server_lock!(server);
    let client = match srv.client() { Some(c) => c, None => return ToolResult::err("Stirling engine not initialized".into()) };
    let result = client.post_file("misc/add-page-numbers", "fileInput", input, vec![
        ("position", position), ("margin", &margin.to_string()),
    ]).await;
    if result.success { if let Some(ref src) = result.output_path { if let Err(e) = writer::copy_file(src, output) { return ToolResult::err(e); } return ToolResult::ok(output.to_string(), "Page numbers added".into()); } }
    result
}

pub async fn add_stamp(server: &Mutex<StirlingServer>, input: &str, output: &str, stamp_text: &str, font_size: i32, opacity: f64) -> ToolResult {
    let srv = server_lock!(server);
    let client = match srv.client() { Some(c) => c, None => return ToolResult::err("Stirling engine not initialized".into()) };
    let result = client.post_file("misc/add-stamp", "fileInput", input, vec![
        ("stampText", stamp_text), ("fontSize", &font_size.to_string()), ("opacity", &format!("{:.2}", opacity)),
    ]).await;
    if result.success { if let Some(ref src) = result.output_path { if let Err(e) = writer::copy_file(src, output) { return ToolResult::err(e); } return ToolResult::ok(output.to_string(), "Stamp added".into()); } }
    result
}

pub async fn set_metadata_stirling(server: &Mutex<StirlingServer>, input: &str, output: &str, title: &str, author: &str, subject: &str, keywords: &str) -> ToolResult {
    let srv = server_lock!(server);
    let client = match srv.client() { Some(c) => c, None => return ToolResult::err("Stirling engine not initialized".into()) };
    let mut fields = vec![("title", title), ("author", author), ("subject", subject), ("keywords", keywords)];
    fields.retain(|(_, v)| !v.is_empty());
    let result = client.post_file("misc/metadata", "fileInput", input, fields).await;
    if result.success { if let Some(ref src) = result.output_path { if let Err(e) = writer::copy_file(src, output) { return ToolResult::err(e); } return ToolResult::ok(output.to_string(), "Metadata updated".into()); } }
    result
}

pub async fn remove_metadata_stirling(server: &Mutex<StirlingServer>, input: &str, output: &str) -> ToolResult {
    let srv = server_lock!(server);
    let client = match srv.client() { Some(c) => c, None => return ToolResult::err("Stirling engine not initialized".into()) };
    let result = client.post_file("misc/metadata", "fileInput", input, vec![("removeAll", "true")]).await;
    if result.success { if let Some(ref src) = result.output_path { if let Err(e) = writer::copy_file(src, output) { return ToolResult::err(e); } return ToolResult::ok(output.to_string(), "Metadata removed".into()); } }
    result
}

pub async fn flatten(server: &Mutex<StirlingServer>, input: &str, output: &str) -> ToolResult {
    let srv = server_lock!(server);
    let client = match srv.client() { Some(c) => c, None => return ToolResult::err("Stirling engine not initialized".into()) };
    let result = client.post_file("misc/flatten", "fileInput", input, vec![]).await;
    if result.success { if let Some(ref src) = result.output_path { if let Err(e) = writer::copy_file(src, output) { return ToolResult::err(e); } return ToolResult::ok(output.to_string(), "PDF flattened".into()); } }
    result
}

pub async fn repair(server: &Mutex<StirlingServer>, input: &str, output: &str) -> ToolResult {
    let srv = server_lock!(server);
    let client = match srv.client() { Some(c) => c, None => return ToolResult::err("Stirling engine not initialized".into()) };
    let result = client.post_file("misc/repair-pdf", "fileInput", input, vec![]).await;
    if result.success { if let Some(ref src) = result.output_path { if let Err(e) = writer::copy_file(src, output) { return ToolResult::err(e); } return ToolResult::ok(output.to_string(), "PDF repaired".into()); } }
    result
}

pub async fn extract_images(server: &Mutex<StirlingServer>, input: &str, output: &str) -> ToolResult {
    let srv = server_lock!(server);
    let client = match srv.client() { Some(c) => c, None => return ToolResult::err("Stirling engine not initialized".into()) };
    let result = client.post_file("misc/extract-images", "fileInput", input, vec![]).await;
    if result.success { if let Some(ref src) = result.output_path { if let Err(e) = writer::copy_file(src, output) { return ToolResult::err(e); } return ToolResult::ok(output.to_string(), "Images extracted".into()); } }
    result
}

pub async fn auto_rename(server: &Mutex<StirlingServer>, input: &str, output: &str, pattern: &str) -> ToolResult {
    let srv = server_lock!(server);
    let client = match srv.client() { Some(c) => c, None => return ToolResult::err("Stirling engine not initialized".into()) };
    let result = client.post_file("misc/auto-rename", "fileInput", input, vec![("pattern", pattern)]).await;
    if result.success { if let Some(ref src) = result.output_path { if let Err(e) = writer::copy_file(src, output) { return ToolResult::err(e); } return ToolResult::ok(output.to_string(), "Auto-rename complete".into()); } }
    result
}

pub async fn sanitize(server: &Mutex<StirlingServer>, input: &str, output: &str) -> ToolResult {
    let srv = server_lock!(server);
    let client = match srv.client() { Some(c) => c, None => return ToolResult::err("Stirling engine not initialized".into()) };
    let result = client.post_file("security/sanitize-pdf", "fileInput", input, vec![]).await;
    if result.success { if let Some(ref src) = result.output_path { if let Err(e) = writer::copy_file(src, output) { return ToolResult::err(e); } return ToolResult::ok(output.to_string(), "PDF sanitized".into()); } }
    result
}

pub async fn change_permissions(server: &Mutex<StirlingServer>, input: &str, output: &str, password: &str, owner_password: &str, can_print: bool, can_modify: bool, can_extract: bool) -> ToolResult {
    let srv = server_lock!(server);
    let client = match srv.client() { Some(c) => c, None => return ToolResult::err("Stirling engine not initialized".into()) };
    let mut fields = vec![
        ("password", password),
        ("canPrint", if can_print { "true" } else { "false" }),
        ("canModify", if can_modify { "true" } else { "false" }),
        ("canExtract", if can_extract { "true" } else { "false" }),
    ];
    if !owner_password.is_empty() { fields.push(("ownerPassword", owner_password)); }
    let result = client.post_file("security/change-permissions", "fileInput", input, fields).await;
    if result.success { if let Some(ref src) = result.output_path { if let Err(e) = writer::copy_file(src, output) { return ToolResult::err(e); } return ToolResult::ok(output.to_string(), "Permissions changed".into()); } }
    result
}

pub async fn auto_split_pdf(server: &Mutex<StirlingServer>, input: &str, output: &str, page_count: i32) -> ToolResult {
    let srv = server_lock!(server);
    let client = match srv.client() { Some(c) => c, None => return ToolResult::err("Stirling engine not initialized".into()) };
    let result = client.post_file("general/auto-split-pdf", "fileInput", input, vec![("pageCount", &page_count.to_string())]).await;
    if result.success { if let Some(ref src) = result.output_path { if let Err(e) = writer::copy_file(src, output) { return ToolResult::err(e); } return ToolResult::ok(output.to_string(), "Auto-split complete".into()); } }
    result
}

pub async fn convert_to_pdfa(server: &Mutex<StirlingServer>, input: &str, output: &str) -> ToolResult {
    let srv = server_lock!(server);
    let client = match srv.client() { Some(c) => c, None => return ToolResult::err("Stirling engine not initialized".into()) };
    let result = client.post_file("convert/pdf-to-pdfa", "fileInput", input, vec![]).await;
    if result.success { if let Some(ref src) = result.output_path { if let Err(e) = writer::copy_file(src, output) { return ToolResult::err(e); } return ToolResult::ok(output.to_string(), "Converted to PDF/A".into()); } }
    result
}

pub async fn remove_annotations(server: &Mutex<StirlingServer>, input: &str, output: &str) -> ToolResult {
    let srv = server_lock!(server);
    let client = match srv.client() { Some(c) => c, None => return ToolResult::err("Stirling engine not initialized".into()) };
    let result = client.post_file("misc/remove-annotations", "fileInput", input, vec![]).await;
    if result.success { if let Some(ref src) = result.output_path { if let Err(e) = writer::copy_file(src, output) { return ToolResult::err(e); } return ToolResult::ok(output.to_string(), "Annotations removed".into()); } }
    result
}

pub async fn cert_sign(server: &Mutex<StirlingServer>, input: &str, output: &str, cert_path: &str, password: &str, sig_type: &str) -> ToolResult {
    let srv = server_lock!(server);
    let cert_bytes = std::fs::read(cert_path).unwrap_or_default();
    let cert_name = std::path::Path::new(cert_path).file_name().map(|s| s.to_string_lossy().to_string()).unwrap_or_else(|| "cert.p12".to_string());
    let input_bytes = std::fs::read(input).unwrap_or_default();
    let input_name = std::path::Path::new(input).file_name().map(|s| s.to_string_lossy().to_string()).unwrap_or_else(|| "input.pdf".to_string());
    let form = reqwest::multipart::Form::new()
        .part("fileInput", reqwest::multipart::Part::bytes(input_bytes).file_name(input_name))
        .part("certificate", reqwest::multipart::Part::bytes(cert_bytes).file_name(cert_name))
        .text("password", password.to_string())
        .text("sigType", sig_type.to_string());
    let url = format!("{}/api/v1/{}", srv.client().map(|c| c.base_url()).unwrap_or_default(), "security/cert-sign");
    match srv.client().map(|c| c.client()) {
        Some(http_client) => match http_client.post(&url).multipart(form).send().await {
            Ok(resp) if resp.status().is_success() => {
                let bytes = match resp.bytes().await { Ok(b) => b, Err(_) => return ToolResult::err("Empty response".into()) };
                if let Err(e) = std::fs::write(output, &bytes) { return ToolResult::err(format!("Write error: {}", e)); }
                ToolResult::ok(output.to_string(), "Certificate signed".into())
            }
            Ok(resp) => ToolResult::err(format!("Stirling returned HTTP {}", resp.status())),
            Err(e) => ToolResult::err(format!("Request failed: {}", e)),
        },
        None => ToolResult::err("Stirling engine not initialized".into()),
    }
}
