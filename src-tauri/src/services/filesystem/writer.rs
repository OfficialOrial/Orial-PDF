use std::path::Path;

pub fn write_bytes(path: &str, data: &[u8]) -> Result<(), String> {
    if let Some(parent) = Path::new(path).parent() {
        std::fs::create_dir_all(parent).map_err(|e| format!("Cannot create directory {}: {}", parent.display(), e))?;
    }
    std::fs::write(path, data).map_err(|e| format!("Failed to write {}: {}", path, e))
}

pub fn copy_file(src: &str, dst: &str) -> Result<(), String> {
    let parent = Path::new(dst).parent().ok_or_else(|| format!("Invalid output path: {}", dst))?;
    std::fs::create_dir_all(parent).map_err(|e| format!("Cannot create output directory {}: {}", parent.display(), e))?;
    std::fs::copy(src, dst).map_err(|e| format!("Cannot copy from {} to {}: {}", src, dst, e))?;
    Ok(())
}

pub fn remove_file(path: &str) {
    let _ = std::fs::remove_file(path);
}

pub fn remove_dir(path: &str) {
    let _ = std::fs::remove_dir_all(path);
}
