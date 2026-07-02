use std::path::{Path, PathBuf};
use std::sync::Arc;
use std::sync::atomic::{AtomicBool, Ordering};
use uuid::Uuid;

#[allow(dead_code)]
pub struct TempDirManager {
    root: PathBuf,
    cleanup_on_drop: Arc<AtomicBool>,
}

#[allow(dead_code)]
impl TempDirManager {
    pub fn new(prefix: &str) -> Self {
        let root = std::env::temp_dir().join(format!("{}-{}", prefix, Uuid::new_v4()));
        let _ = std::fs::create_dir_all(&root);
        Self { root, cleanup_on_drop: Arc::new(AtomicBool::new(true)) }
    }

    pub fn root(&self) -> &Path {
        &self.root
    }

    pub fn child(&self, name: &str) -> PathBuf {
        self.root.join(name)
    }

    pub fn create_child(&self, name: &str) -> PathBuf {
        let path = self.child(name);
        if let Some(parent) = path.parent() {
            let _ = std::fs::create_dir_all(parent);
        }
        path
    }

    pub fn create_temp_file(&self, prefix: &str, ext: &str) -> PathBuf {
        let name = format!("{}_{}.{}", prefix, Uuid::new_v4(), ext);
        let path = self.root.join(&name);
        if let Some(parent) = path.parent() {
            let _ = std::fs::create_dir_all(parent);
        }
        path
    }

    pub fn create_unique_file(&self) -> PathBuf {
        self.create_temp_file("tmp", "tmp")
    }

    pub fn exists(&self, name: &str) -> bool {
        self.child(name).exists()
    }

    pub fn list_files(&self) -> Vec<PathBuf> {
        let mut files = Vec::new();
        if let Ok(entries) = std::fs::read_dir(&self.root) {
            for entry in entries.flatten() {
                if entry.path().is_file() {
                    files.push(entry.path());
                }
            }
        }
        files
    }

    pub fn cleanup(&self) {
        if self.cleanup_on_drop.load(Ordering::Relaxed) {
            let _ = std::fs::remove_dir_all(&self.root);
        }
    }

    pub fn disable_cleanup(&self) {
        self.cleanup_on_drop.store(false, Ordering::Relaxed);
    }

    pub fn preserve(&self) {
        self.disable_cleanup();
    }
}

impl Drop for TempDirManager {
    fn drop(&mut self) {
        self.cleanup();
    }
}