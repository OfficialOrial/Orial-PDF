use std::path::PathBuf;
use crate::config;

pub fn find_java() -> Option<String> {
    let bundle_candidates = vec![
        PathBuf::from("jre/bin/java.exe"),
        PathBuf::from("jre/bin/java"),
        PathBuf::from("src-tauri/jre/bin/java.exe"),
        std::env::current_exe().ok().and_then(|p| {
            p.parent().map(|dir| dir.join("jre").join("bin").join("java.exe"))
        }).unwrap_or_default(),
        std::env::current_exe().ok().and_then(|p| {
            p.parent().map(|dir| dir.join("jre").join("bin").join("java"))
        }).unwrap_or_default(),
    ];
    for c in &bundle_candidates {
        if c.exists() { return Some(c.to_string_lossy().to_string()); }
    }

    let system_candidates = vec![
        "java".into(),
        format!("{}\\bin\\java.exe", std::env::var("JAVA_HOME").unwrap_or_default()),
        "C:\\Program Files\\Java\\jre-*\\bin\\java.exe".into(),
        "C:\\Program Files\\Java\\jdk-*\\bin\\java.exe".into(),
        "C:\\Program Files\\Eclipse Adoptium\\jre-*\\bin\\java.exe".into(),
    ];
    for c in system_candidates {
        if !c.is_empty() && !c.contains('*') && PathBuf::from(&c).exists() { return Some(c); }
    }
    for base in &["C:\\Program Files\\Java", "C:\\Program Files\\Eclipse Adoptium"] {
        if let Ok(dirs) = std::fs::read_dir(base) {
            for entry in dirs.flatten() {
                let java_path = entry.path().join("bin").join("java.exe");
                if java_path.exists() { return Some(java_path.to_string_lossy().to_string()); }
            }
        }
    }
    if let Ok(paths) = std::env::var("PATH") {
        for dir in paths.split(';') {
            let p = PathBuf::from(dir).join("java.exe");
            if p.exists() { return Some(p.to_string_lossy().to_string()); }
            let p = PathBuf::from(dir).join("java");
            if p.exists() { return Some(p.to_string_lossy().to_string()); }
        }
    }
    Some("java".into())
}

pub fn find_stirling_jar() -> Option<PathBuf> {
    let candidates = vec![
        PathBuf::from(config::STIRLING_DEFAULT_JAR),
        PathBuf::from("stirling-pdf.jar"),
        PathBuf::from("src-tauri/stirling/stirling-pdf.jar"),
        std::env::current_exe().ok().and_then(|p| {
            p.parent().and_then(|p| {
                let exe_dir = p.join("stirling").join("stirling-pdf.jar");
                if exe_dir.exists() { return Some(exe_dir); }
                p.parent().and_then(|pp| {
                    let src_dir = pp.join("stirling").join("stirling-pdf.jar");
                    if src_dir.exists() { Some(src_dir) } else { None }
                })
            })
        }).unwrap_or_default(),
    ];
    candidates.into_iter().find(|c| c.exists())
}
