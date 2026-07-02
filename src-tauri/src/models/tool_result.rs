use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ToolResult {
    pub success: bool,
    pub message: String,
    #[serde(rename = "outputPath")]
    pub output_path: Option<String>,
    pub error: Option<String>,
}

impl ToolResult {
    pub fn ok(path: String, msg: String) -> Self {
        Self { success: true, message: msg, output_path: Some(path), error: None }
    }

    pub fn err(msg: String) -> Self {
        Self { success: false, message: msg.clone(), output_path: None, error: Some(msg) }
    }
}
