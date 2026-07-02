use std::time::Duration;
use crate::config;

pub fn poll_health_blocking(client: &reqwest::blocking::Client, port: u16) -> bool {
    let url = format!("http://127.0.0.1:{}/api/v1/info/status", port);
    client.get(&url).send().ok().is_some_and(|r| r.status().is_success())
}

pub async fn poll_health_async(client: &reqwest::Client, port: u16) -> bool {
    let url = format!("http://127.0.0.1:{}/api/v1/info/status", port);
    client.get(&url).timeout(Duration::from_secs(config::HEALTH_POLL_TIMEOUT_SECS)).send().await.ok().is_some_and(|r| r.status().is_success())
}

pub fn create_health_client() -> reqwest::blocking::Client {
    reqwest::blocking::Client::builder()
        .timeout(Duration::from_secs(config::HEALTH_POLL_TIMEOUT_SECS))
        .build()
        .unwrap()
}
