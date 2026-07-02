use crate::config;

pub fn timeout() -> std::time::Duration {
    std::time::Duration::from_secs(config::LIBREOFFICE_TIMEOUT_SECS)
}

pub fn poll_interval() -> std::time::Duration {
    std::time::Duration::from_millis(config::LIBREOFFICE_POLL_MS)
}
