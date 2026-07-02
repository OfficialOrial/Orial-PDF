use std::path::PathBuf;
use std::time::Duration;
use crate::models::ToolResult;
use crate::config;

pub struct StirlingClient {
    port: u16,
    client: reqwest::Client,
    temp_dir: PathBuf,
}

impl StirlingClient {
    pub fn new(port: u16, temp_dir: PathBuf) -> Self {
        Self {
            port,
            client: reqwest::Client::builder()
                .timeout(Duration::from_secs(config::HTTP_TIMEOUT_SECS))
                .build()
                .expect("Failed to build HTTP client"),
            temp_dir,
        }
    }

    pub fn base_url(&self) -> String {
        format!("http://127.0.0.1:{}", self.port)
    }

    pub fn client(&self) -> &reqwest::Client {
        &self.client
    }

    #[allow(dead_code)]
    pub fn temp_dir(&self) -> &std::path::Path {
        &self.temp_dir
    }

    pub async fn post_file(
        &self,
        endpoint: &str,
        file_param: &str,
        file_path: &str,
        extra_fields: Vec<(&str, &str)>,
    ) -> ToolResult {
        let url = format!("{}/api/v1/{}", self.base_url(), endpoint);
        let file_bytes = match std::fs::read(file_path) {
            Ok(b) => b,
            Err(e) => return ToolResult::err(format!("Failed to read file {}: {}", file_path, e)),
        };
        let file_name = PathBuf::from(file_path)
            .file_name().map(|s| s.to_string_lossy().to_string())
            .unwrap_or_else(|| "input.pdf".to_string());

        let mut form = reqwest::multipart::Form::new()
            .part(file_param.to_string(), reqwest::multipart::Part::bytes(file_bytes).file_name(file_name));
        for (key, val) in extra_fields {
            form = form.text(key.to_string(), val.to_string());
        }

        match self.client.post(&url).multipart(form).send().await {
            Ok(resp) => {
                if !resp.status().is_success() {
                    let status = resp.status();
                    let body = resp.text().await.unwrap_or_default();
                    return ToolResult::err(format!("Stirling returned HTTP {}: {}", status, body.chars().take(200).collect::<String>()));
                }
                let out_name = format!("{}_{}", uuid::Uuid::new_v4(), PathBuf::from(file_path)
                    .file_name().map(|s| s.to_string_lossy().to_string())
                    .unwrap_or_else(|| "output.pdf".to_string()));
                let out_path = self.temp_dir.join(&out_name);
                let bytes = match resp.bytes().await {
                    Ok(b) => b,
                    Err(e) => return ToolResult::err(format!("Failed to read response: {}", e)),
                };
                if bytes.is_empty() {
                    return ToolResult::err("Empty response from Stirling PDF".to_string());
                }
                if let Err(e) = std::fs::create_dir_all(&self.temp_dir) {
                    return ToolResult::err(format!("Failed to create temp dir {}: {}", self.temp_dir.display(), e));
                }
                if let Err(e) = std::fs::write(&out_path, &bytes) {
                    return ToolResult::err(format!("Failed to write output to {}: {}", out_path.display(), e));
                }
                ToolResult::ok(out_path.to_string_lossy().to_string(), "Processed successfully via Stirling PDF".to_string())
            }
            Err(e) => ToolResult::err(format!("Request to Stirling PDF failed: {}", e)),
        }
    }

    pub async fn post_multiple_files(
        &self,
        endpoint: &str,
        file_param: &str,
        input_paths: &[String],
        extra_fields: Vec<(&str, &str)>,
    ) -> ToolResult {
        let url = format!("{}/api/v1/{}", self.base_url(), endpoint);
        let mut form = reqwest::multipart::Form::new();

        for path in input_paths {
            let file_bytes = match std::fs::read(path) {
                Ok(b) => b,
                Err(e) => return ToolResult::err(format!("Failed to read file {}: {}", path, e)),
            };
            let file_name = PathBuf::from(path)
                .file_name().map(|s| s.to_string_lossy().to_string())
                .unwrap_or_else(|| "input.pdf".to_string());
            form = form.part(file_param.to_string(), reqwest::multipart::Part::bytes(file_bytes).file_name(file_name));
        }
        for (key, val) in extra_fields {
            form = form.text(key.to_string(), val.to_string());
        }

        match self.client.post(&url).multipart(form).send().await {
            Ok(resp) => {
                if !resp.status().is_success() {
                    let status = resp.status();
                    let body = resp.text().await.unwrap_or_default();
                    return ToolResult::err(format!("Stirling returned HTTP {}: {}", status, body.chars().take(200).collect::<String>()));
                }
                let out_name = format!("output_{}.pdf", uuid::Uuid::new_v4());
                let out_path = self.temp_dir.join(&out_name);
                let bytes = match resp.bytes().await {
                    Ok(b) => b,
                    Err(e) => return ToolResult::err(format!("Failed to read response: {}", e)),
                };
                if bytes.is_empty() {
                    return ToolResult::err("Empty response from Stirling PDF".to_string());
                }
                if let Err(e) = std::fs::create_dir_all(&self.temp_dir) {
                    return ToolResult::err(format!("Failed to create temp dir {}: {}", self.temp_dir.display(), e));
                }
                if let Err(e) = std::fs::write(&out_path, &bytes) {
                    return ToolResult::err(format!("Failed to write output to {}: {}", out_path.display(), e));
                }
                ToolResult::ok(out_path.to_string_lossy().to_string(), format!("Processed {} files successfully", input_paths.len()))
            }
            Err(e) => ToolResult::err(format!("Request to Stirling PDF failed: {}", e)),
        }
    }
}
