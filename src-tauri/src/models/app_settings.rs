use std::collections::HashMap;
use serde::{Deserialize, Serialize};

#[allow(dead_code)]
#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct AppSettings {
    pub toggles: HashMap<String, bool>,
    pub theme: Option<String>,
    pub compact_mode: bool,
}
