use std::time::Instant;

#[allow(dead_code)]
pub struct OperationLogger;

#[allow(dead_code)]
impl OperationLogger {
    pub fn operation_started(name: &str, input: &str) {
        log::info!("[{}] Started - input: {}", name, input);
    }

    pub fn operation_completed(name: &str, output: &str, duration: std::time::Duration) {
        log::info!("[{}] Completed in {:.2}s - output: {}", name, duration.as_secs_f64(), output);
    }

    pub fn operation_failed(name: &str, error: &str, duration: std::time::Duration) {
        log::error!("[{}] Failed after {:.2}s - error: {}", name, duration.as_secs_f64(), error);
    }

    pub fn operation_progress(name: &str, progress: &str) {
        log::info!("[{}] Progress: {}", name, progress);
    }

    pub fn timed<F, T>(name: &str, input: &str, f: F) -> T
    where
        F: FnOnce() -> T,
    {
        Self::operation_started(name, input);
        let start = Instant::now();
        let result = f();
        let duration = start.elapsed();
        Self::operation_completed(name, "", duration);
        result
    }
}