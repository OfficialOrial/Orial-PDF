use async_trait::async_trait;
use crate::models::ToolResult;

#[async_trait]
pub trait PdfMerger: Send + Sync {
    async fn merge(&self, inputs: Vec<String>, output: &str) -> ToolResult;
}

#[async_trait]
pub trait PdfSplitter: Send + Sync {
    async fn split(&self, input: &str, output: &str, mode: &str, ranges: &str, page_count: i32) -> ToolResult;
}

#[async_trait]
pub trait PdfCompressor: Send + Sync {
    async fn compress(&self, input: &str, output: &str, level: &str) -> ToolResult;
}

#[async_trait]
pub trait PdfRotator: Send + Sync {
    async fn rotate(&self, input: &str, output: &str, degrees: i16) -> ToolResult;
}

#[async_trait]
pub trait PdfOrganizer: Send + Sync {
    async fn extract_pages(&self, input: &str, output: &str, page_numbers: &str) -> ToolResult;
    async fn remove_pages(&self, input: &str, output: &str, page_numbers: &str) -> ToolResult;
    async fn reorder_pages(&self, input: &str, output: &str, order: &str) -> ToolResult;
}

#[async_trait]
pub trait PdfSecurity: Send + Sync {
    async fn add_password(&self, input: &str, output: &str, password: &str, owner_password: &str, key_length: i32, prevent_printing: bool, prevent_modify: bool, prevent_extract: bool) -> ToolResult;
    async fn remove_password(&self, input: &str, output: &str, password: &str) -> ToolResult;
}

#[async_trait]
pub trait PdfWatermarker: Send + Sync {
    async fn add_watermark(&self, input: &str, output: &str, text: &str, font_size: i32, opacity: f64, rotation: f64) -> ToolResult;
}

#[async_trait]
pub trait PdfMetadata: Send + Sync {
    async fn get_metadata(&self, input: &str) -> ToolResult;
}

#[async_trait]
pub trait PdfOcr: Send + Sync {
    async fn ocr(&self, input: &str, output: &str, language: &str, ocr_type: &str, deskew: bool, clean: bool) -> ToolResult;
}

#[async_trait]
pub trait PdfTextExtractor: Send + Sync {
    async fn extract_text(&self, input: &str, output: &str) -> ToolResult;
}

#[async_trait]
pub trait PdfConverter: Send + Sync {
    async fn convert_to_pdf(&self, input_path: &str, output: &str) -> ToolResult;
    async fn convert_from_pdf(&self, input: &str, output: &str, format: &str) -> ToolResult;
}

#[async_trait]
pub trait PdfEngine: PdfMerger + PdfSplitter + PdfCompressor + PdfRotator + PdfOrganizer + PdfSecurity + PdfWatermarker + PdfMetadata + PdfOcr + PdfTextExtractor + PdfConverter {}
