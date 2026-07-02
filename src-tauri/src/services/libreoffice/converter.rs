use std::path::Path;
use pulldown_cmark::{html, Parser};
use uuid::Uuid;
use crate::services::libreoffice::process::convert_with_libreoffice;
use crate::services::filesystem::reader::read_string;
use crate::models::ToolResult;

pub fn convert_html_to_pdf(input: &str, output: &str, soffice_path: &str) -> ToolResult {
    convert_with_libreoffice(input, output, soffice_path)
}

pub fn convert_url_to_pdf(url: &str, output: &str, soffice_path: &str) -> ToolResult {
    let html = match reqwest::blocking::get(url) {
        Ok(resp) => match resp.text() {
            Ok(t) => t,
            Err(e) => return ToolResult::err(format!("Failed to read URL response: {}", e)),
        },
        Err(e) => return ToolResult::err(format!("Failed to fetch URL: {}", e)),
    };

    let temp_html = Path::new(output)
        .parent()
        .unwrap_or(Path::new("."))
        .join(format!("{}.html", Uuid::new_v4()));
    if let Err(e) = std::fs::write(&temp_html, &html) {
        return ToolResult::err(format!("Failed to write temp HTML: {}", e));
    }

    let result = convert_with_libreoffice(temp_html.to_str().unwrap_or(""), output, soffice_path);
    let _ = std::fs::remove_file(&temp_html);
    result
}

pub fn convert_markdown_to_pdf(input: &str, output: &str, soffice_path: &str) -> ToolResult {
    let md = match read_string(input) {
        Ok(s) => s,
        Err(e) => return ToolResult::err(e),
    };

    let parser = Parser::new(&md);
    let mut html_output = String::new();
    html::push_html(&mut html_output, parser);

    let full_html = format!(
        r#"<!DOCTYPE html><html><head><meta charset="utf-8"></head><body>{}</body></html>"#,
        html_output
    );

    let temp_html = Path::new(output)
        .parent()
        .unwrap_or(Path::new("."))
        .join(format!("{}.html", Uuid::new_v4()));
    if let Err(e) = std::fs::write(&temp_html, &full_html) {
        return ToolResult::err(format!("Failed to write temp HTML: {}", e));
    }

    let result = convert_with_libreoffice(temp_html.to_str().unwrap_or(""), output, soffice_path);
    let _ = std::fs::remove_file(&temp_html);
    result
}

pub fn extract_libreoffice_zip() {
    let zip_paths = vec![
        Path::new("src-tauri/libreoffice.zip"),
        Path::new("libreoffice.zip"),
    ];
    let dest_dirs = vec![
        Path::new("src-tauri/libreoffice"),
        Path::new("libreoffice"),
    ];

    for (zip_path, dest) in zip_paths.iter().zip(dest_dirs.iter()) {
        if !zip_path.exists() || dest.exists() { continue; }
        log::info!("Extracting {} to {}...", zip_path.display(), dest.display());
        if let Err(e) = std::fs::create_dir_all(dest) {
            log::error!("Cannot create {}: {}", dest.display(), e);
            continue;
        }
        let zip_file = match std::fs::File::open(zip_path) {
            Ok(f) => f,
            Err(e) => { log::error!("Cannot open {}: {}", zip_path.display(), e); continue; }
        };
        let mut archive = match zip::ZipArchive::new(zip_file) {
            Ok(a) => a,
            Err(e) => { log::error!("Cannot read {}: {}", zip_path.display(), e); continue; }
        };
        for i in 0..archive.len() {
            let mut entry = match archive.by_index(i) {
                Ok(e) => e,
                Err(_) => continue,
            };
            let out_path = dest.join(entry.name());
            if entry.is_dir() {
                let _ = std::fs::create_dir_all(&out_path);
            } else {
                if let Some(parent) = out_path.parent() {
                    let _ = std::fs::create_dir_all(parent);
                }
                if let Err(e) = std::io::copy(&mut entry, &mut std::fs::File::create(&out_path).unwrap()) {
                    log::error!("Failed to extract {}: {}", out_path.display(), e);
                }
            }
        }
        log::info!("Extraction complete");
    }
}
