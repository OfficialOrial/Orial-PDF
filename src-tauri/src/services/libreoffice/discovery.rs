use std::path::PathBuf;

pub fn find_soffice() -> Option<String> {
    let candidates: Vec<PathBuf> = vec![
        PathBuf::from("src-tauri/libreoffice/LibreOfficePortable/App/libreoffice/program/soffice.exe"),
        PathBuf::from("libreoffice/LibreOfficePortable/App/libreoffice/program/soffice.exe"),
        std::env::current_exe().ok().and_then(|p| {
            p.parent().map(|dir| dir.join("libreoffice").join("LibreOfficePortable").join("App").join("libreoffice").join("program").join("soffice.exe"))
        }).unwrap_or_default(),
        std::env::current_exe().ok().and_then(|p| {
            p.parent().and_then(|p| p.parent()).map(|dir| dir.join("libreoffice").join("LibreOfficePortable").join("App").join("libreoffice").join("program").join("soffice.exe"))
        }).unwrap_or_default(),
        PathBuf::from("C:\\Program Files\\LibreOffice\\program\\soffice.exe"),
        PathBuf::from("C:\\Program Files (x86)\\LibreOffice\\program\\soffice.exe"),
    ];
    for c in &candidates {
        if c.exists() { return Some(c.to_string_lossy().to_string()); }
    }
    None
}

pub fn find_tesseract() -> Option<String> {
    let candidates: Vec<PathBuf> = vec![
        PathBuf::from("src-tauri/libreoffice/tesseract/tesseract.exe"),
        PathBuf::from("libreoffice/tesseract/tesseract.exe"),
        std::env::current_exe().ok().and_then(|p| {
            p.parent().map(|dir| dir.join("libreoffice").join("tesseract").join("tesseract.exe"))
        }).unwrap_or_default(),
        std::env::current_exe().ok().and_then(|p| {
            p.parent().and_then(|p| p.parent()).map(|dir| dir.join("libreoffice").join("tesseract").join("tesseract.exe"))
        }).unwrap_or_default(),
        PathBuf::from("C:\\Program Files\\Tesseract-OCR\\tesseract.exe"),
    ];
    for c in &candidates {
        if c.exists() { return Some(c.to_string_lossy().to_string()); }
    }
    None
}

pub fn find_soffice_executable(soffice_path: &std::path::Path) -> std::path::PathBuf {
    let exe = soffice_path.with_file_name("soffice.exe");
    if exe.exists() { exe } else { soffice_path.to_path_buf() }
}
