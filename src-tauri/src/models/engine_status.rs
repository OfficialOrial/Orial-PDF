use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub enum EngineStatus {
    Starting,
    Running { port: u16, uptime_secs: u64 },
    Stopped,
    Error(String),
}
