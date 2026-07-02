use std::path::PathBuf;
use std::process::{Child, Command, Stdio};
use std::sync::atomic::{AtomicU8, Ordering};
use std::sync::{Arc, Mutex as StdMutex};
use std::time::Instant;
use crate::services::stirling::{find_java, find_stirling_jar, StirlingClient};
use crate::services::libreoffice::discovery as lo_discovery;
use crate::services::libreoffice::converter::extract_libreoffice_zip;
use crate::services::stirling::health;
use crate::models::{EngineDiagnostics, EngineStatus};
use crate::config;
use uuid::Uuid;

pub const STATUS_STOPPED: u8 = 0;
pub const STATUS_STARTING: u8 = 1;
pub const STATUS_RUNNING: u8 = 2;
pub const STATUS_ERROR: u8 = 3;

pub struct StirlingServer {
    process: Option<Child>,
    port: u16,
    client: Option<StirlingClient>,
    jar_path: PathBuf,
    java_path: String,
    soffice_path: Option<String>,
    tesseract_path: Option<String>,
    temp_dir: PathBuf,
    status: Arc<AtomicU8>,
    started_at: Option<Instant>,
    restarts: Arc<std::sync::atomic::AtomicU32>,
    last_error: Arc<StdMutex<Option<String>>>,
}

impl StirlingServer {
    pub fn new() -> Self {
        extract_libreoffice_zip();
        let jar_path = find_stirling_jar().unwrap_or_else(|| PathBuf::from(config::STIRLING_DEFAULT_JAR));
        let java_path = find_java().unwrap_or_else(|| "java".to_string());
        let soffice_path = lo_discovery::find_soffice();
        let tesseract_path = lo_discovery::find_tesseract();
        let port = portpicker::pick_unused_port().unwrap_or(8190);
        let temp_dir = std::env::temp_dir().join(format!("orial-pdf-{}", Uuid::new_v4()));
        if let Err(e) = std::fs::create_dir_all(&temp_dir) {
            eprintln!("Warning: failed to create temp dir {}: {}", temp_dir.display(), e);
        }

        Self {
            process: None,
            port,
            client: Some(StirlingClient::new(port, temp_dir.clone())),
            jar_path,
            java_path,
            soffice_path,
            tesseract_path,
            temp_dir,
            status: Arc::new(AtomicU8::new(STATUS_STOPPED)),
            started_at: None,
            restarts: Arc::new(std::sync::atomic::AtomicU32::new(0)),
            last_error: Arc::new(StdMutex::new(None)),
        }
    }

    pub fn client(&self) -> Option<&StirlingClient> {
        self.client.as_ref()
    }

    pub fn soffice_path(&self) -> Option<String> { self.soffice_path.clone() }
    #[allow(dead_code)]
    pub fn port(&self) -> u16 { self.port }
    #[allow(dead_code)]
    pub fn temp_path(&self, name: &str) -> PathBuf { self.temp_dir.join(name) }
    #[allow(dead_code)]
    pub fn status(&self) -> u8 { self.status.load(Ordering::Relaxed) }
    #[allow(dead_code)]
    pub fn jar_exists(&self) -> bool { self.jar_path.exists() }
    #[allow(dead_code)]
    pub fn jar_path_str(&self) -> String { self.jar_path.to_string_lossy().to_string() }
    #[allow(dead_code)]
    pub fn java_path_str(&self) -> String { self.java_path.clone() }
    #[allow(dead_code)]
    pub fn temp_dir_str(&self) -> String { self.temp_dir.to_string_lossy().to_string() }
    #[allow(dead_code)]
    pub fn restarts(&self) -> u32 { self.restarts.load(Ordering::Relaxed) }
    pub fn pid(&self) -> Option<u32> { self.process.as_ref().map(|c| c.id()) }

    pub fn set_last_error(&self, err: String) {
        if let Ok(mut e) = self.last_error.lock() { *e = Some(err); }
    }

    pub fn get_last_error(&self) -> Option<String> {
        self.last_error.lock().ok().and_then(|e| e.clone())
    }

    pub fn start_background(&mut self) {
        self.status.store(STATUS_STARTING, Ordering::Relaxed);

        if !self.jar_path.exists() {
            let msg = format!("JAR not found at {}", self.jar_path.display());
            log::error!("{}", msg);
            self.set_last_error(msg);
            self.status.store(STATUS_ERROR, Ordering::Relaxed);
            return;
        }

        let mut cmd = Command::new(&self.java_path);
        cmd.arg("-jar").arg(&self.jar_path)
            .arg(format!("--server.port={}", self.port))
            .arg("--server.servlet.context-path=/");
        if let Some(ref soffice) = self.soffice_path {
            cmd.arg(format!("--system.customPaths.operations.soffice={}", soffice));
        }
        if let Some(ref tesseract) = self.tesseract_path {
            cmd.arg(format!("--system.customPaths.operations.tesseract={}", tesseract));
            if let Some(parent) = std::path::Path::new(tesseract).parent() {
                let tessdata = parent.join("tessdata");
                if tessdata.exists() {
                    cmd.env("TESSDATA_PREFIX", tessdata.to_string_lossy().as_ref());
                }
            }
        }
        cmd.stdout(Stdio::null()).stderr(Stdio::null());

        match cmd.spawn() {
            Ok(child) => {
                let pid = child.id();
                self.process = Some(child);
                self.started_at = Some(Instant::now());
                log::info!("Stirling PDF process started (PID: {})", pid);

                let status = self.status.clone();
                let port = self.port;
                let last_error = self.last_error.clone();

                std::thread::spawn(move || {
                    let blocking_client = health::create_health_client();
                    for i in 0..config::HEALTH_CHECK_RETRIES {
                        std::thread::sleep(std::time::Duration::from_millis(config::HEALTH_CHECK_INTERVAL_MS));
                        let ok = health::poll_health_blocking(&blocking_client, port);
                        if ok {
                            log::info!("Stirling PDF ready on port {} after ~{}s", port, i);
                            status.store(STATUS_RUNNING, Ordering::Relaxed);
                            return;
                        }
                    }
                    log::error!("Stirling PDF did not become healthy after {} seconds", config::HEALTH_CHECK_RETRIES);
                    if let Ok(mut e) = last_error.lock() { *e = Some("Health check timeout".into()); }
                    status.store(STATUS_ERROR, Ordering::Relaxed);
                });
            }
            Err(e) => {
                let msg = format!("Failed to start Stirling PDF: {}", e);
                log::error!("{}", msg);
                self.set_last_error(msg);
                self.status.store(STATUS_ERROR, Ordering::Relaxed);
            }
        }
    }

    pub fn stop(&mut self) {
        self.status.store(STATUS_STOPPED, Ordering::Relaxed);
        if let Some(mut child) = self.process.take() {
            let _ = child.kill();
            let _ = child.wait();
        }
    }

    pub fn is_running(&mut self) -> bool {
        self.status.load(Ordering::Relaxed) == STATUS_RUNNING
            && self.process.as_mut().is_some_and(|c| matches!(c.try_wait(), Ok(None)))
    }

    pub async fn is_healthy(&self) -> bool {
        if let Some(ref client) = self.client {
            health::poll_health_async(client.client(), self.port).await
        } else {
            false
        }
    }

    pub fn diagnostics(&mut self) -> EngineDiagnostics {
        let status_val = self.status.load(Ordering::Relaxed);
        let status = match status_val {
            STATUS_STOPPED => EngineStatus::Stopped,
            STATUS_STARTING => EngineStatus::Starting,
            STATUS_RUNNING => {
                let uptime = self.started_at.map(|s| s.elapsed().as_secs()).unwrap_or(0);
                EngineStatus::Running { port: self.port, uptime_secs: uptime }
            }
            STATUS_ERROR => {
                let err = self.get_last_error().unwrap_or_else(|| "Unknown error".into());
                EngineStatus::Error(err)
            }
            _ => EngineStatus::Stopped,
        };
        let healthy = self.process.as_mut().is_some_and(|c| matches!(c.try_wait(), Ok(None)));

        EngineDiagnostics {
            status,
            port: self.port,
            jar_found: self.jar_path.exists(),
            java_found: std::path::PathBuf::from(&self.java_path).exists() || self.java_path == "java",
            soffice_found: self.soffice_path.is_some(),
            tesseract_found: self.tesseract_path.is_some(),
            jar_path: self.jar_path.to_string_lossy().to_string(),
            java_path: self.java_path.clone(),
            soffice_path: self.soffice_path.clone().unwrap_or_default(),
            tesseract_path: self.tesseract_path.clone().unwrap_or_default(),
            temp_dir: self.temp_dir.to_string_lossy().to_string(),
            pid: self.pid(),
            healthy,
            started_at: self.started_at.map(|s| {
                chrono::DateTime::from_timestamp(s.elapsed().as_secs() as i64, 0)
                    .map(|d| d.to_rfc3339())
                    .unwrap_or_else(|| "unknown".into())
            }),
            restarts: self.restarts.load(Ordering::Relaxed),
            last_error: self.get_last_error(),
        }
    }

    pub fn try_restart(&mut self) {
        self.stop();
        self.restarts.fetch_add(1, Ordering::Relaxed);
        self.client = Some(StirlingClient::new(self.port, self.temp_dir.clone()));
        self.start_background();
    }
}

impl Drop for StirlingServer {
    fn drop(&mut self) {
        self.stop();
        let _ = std::fs::remove_dir_all(&self.temp_dir);
    }
}
