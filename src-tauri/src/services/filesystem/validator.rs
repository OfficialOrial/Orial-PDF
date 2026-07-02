use std::path::Path;
use crate::config;

pub fn path_exists(path: &str) -> bool {
    Path::new(path).exists()
}

pub fn is_file(path: &str) -> bool {
    Path::new(path).is_file()
}

pub fn is_empty(path: &str) -> bool {
    std::fs::metadata(path).map(|m| m.len() == 0).unwrap_or(true)
}

pub fn file_too_large(path: &str) -> bool {
    std::fs::metadata(path).map(|m| m.len() > config::MAX_FILE_SIZE).unwrap_or(false)
}

pub fn has_valid_extension(path: &str, extensions: &[&str]) -> bool {
    let ext = Path::new(path)
        .extension()
        .and_then(|e| e.to_str())
        .map(|e| e.to_lowercase())
        .unwrap_or_default();
    extensions.iter().any(|&valid| valid == ext)
}

pub fn is_pdf(path: &str) -> bool {
    has_valid_extension(path, &["pdf"])
}

pub fn is_image(path: &str) -> bool {
    has_valid_extension(path, &["png", "jpg", "jpeg", "bmp", "tiff", "webp", "gif"])
}

pub fn is_html(path: &str) -> bool {
    has_valid_extension(path, &["html", "htm"])
}

pub fn is_markdown(path: &str) -> bool {
    has_valid_extension(path, &["md", "markdown"])
}

pub fn validate_input_file(path: &str) -> Result<(), String> {
    if !path_exists(path) {
        return Err(format!("File not found: {}", path));
    }
    if !is_file(path) {
        return Err(format!("Not a file: {}", path));
    }
    if is_empty(path) {
        return Err(format!("File is empty: {}", path));
    }
    if file_too_large(path) {
        return Err(format!("File exceeds size limit of {} MB", config::MAX_FILE_SIZE / (1024 * 1024)));
    }
    Ok(())
}

pub fn validate_output_dir(dir: &str) -> Result<(), String> {
    let p = Path::new(dir);
    if !p.exists() {
        std::fs::create_dir_all(p).map_err(|e| format!("Cannot create output directory: {}", e))?;
    }
    if !p.is_dir() {
        return Err(format!("Output path is not a directory: {}", dir));
    }
    Ok(())
}
