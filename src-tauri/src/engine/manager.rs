use std::sync::Arc;
use crate::engine::registry::EngineRegistry;
use crate::models::ToolResult;

pub struct EngineManager {
    registry: Arc<EngineRegistry>,
}

impl EngineManager {
    pub fn new(registry: Arc<EngineRegistry>) -> Self {
        Self { registry }
    }

    pub fn registry(&self) -> &Arc<EngineRegistry> {
        &self.registry
    }

    pub async fn merge(&self, inputs: Vec<String>, output: &str) -> ToolResult {
        if let Some(engine) = self.registry.merger() {
            let eng = engine.lock().await;
            eng.merge(inputs, output).await
        } else {
            ToolResult::err("No PDF merger engine available".into())
        }
    }

    pub async fn split(&self, input: &str, output: &str, mode: &str, ranges: &str, page_count: i32) -> ToolResult {
        if let Some(engine) = self.registry.splitter() {
            let eng = engine.lock().await;
            eng.split(input, output, mode, ranges, page_count).await
        } else {
            ToolResult::err("No PDF splitter engine available".into())
        }
    }

    pub async fn compress(&self, input: &str, output: &str, level: &str) -> ToolResult {
        if let Some(engine) = self.registry.compressor() {
            let eng = engine.lock().await;
            eng.compress(input, output, level).await
        } else {
            ToolResult::err("No PDF compressor engine available".into())
        }
    }

    pub async fn rotate(&self, input: &str, output: &str, degrees: i16) -> ToolResult {
        if let Some(engine) = self.registry.rotator() {
            let eng = engine.lock().await;
            eng.rotate(input, output, degrees).await
        } else {
            ToolResult::err("No PDF rotator engine available".into())
        }
    }

    pub async fn extract_pages(&self, input: &str, output: &str, page_numbers: &str) -> ToolResult {
        if let Some(engine) = self.registry.organizer() {
            let eng = engine.lock().await;
            eng.extract_pages(input, output, page_numbers).await
        } else {
            ToolResult::err("No PDF organizer engine available".into())
        }
    }

    pub async fn remove_pages(&self, input: &str, output: &str, page_numbers: &str) -> ToolResult {
        if let Some(engine) = self.registry.organizer() {
            let eng = engine.lock().await;
            eng.remove_pages(input, output, page_numbers).await
        } else {
            ToolResult::err("No PDF organizer engine available".into())
        }
    }

    pub async fn reorder_pages(&self, input: &str, output: &str, order: &str) -> ToolResult {
        if let Some(engine) = self.registry.organizer() {
            let eng = engine.lock().await;
            eng.reorder_pages(input, output, order).await
        } else {
            ToolResult::err("No PDF organizer engine available".into())
        }
    }

    pub async fn add_password(
        &self, input: &str, output: &str, password: &str, owner_password: &str,
        key_length: i32, prevent_printing: bool, prevent_modify: bool, prevent_extract: bool,
    ) -> ToolResult {
        if let Some(engine) = self.registry.security() {
            let eng = engine.lock().await;
            eng.add_password(input, output, password, owner_password, key_length, prevent_printing, prevent_modify, prevent_extract).await
        } else {
            ToolResult::err("No PDF security engine available".into())
        }
    }

    pub async fn remove_password(&self, input: &str, output: &str, password: &str) -> ToolResult {
        if let Some(engine) = self.registry.security() {
            let eng = engine.lock().await;
            eng.remove_password(input, output, password).await
        } else {
            ToolResult::err("No PDF security engine available".into())
        }
    }

    pub async fn add_watermark(&self, input: &str, output: &str, text: &str, font_size: i32, opacity: f64, rotation: f64) -> ToolResult {
        if let Some(engine) = self.registry.watermarker() {
            let eng = engine.lock().await;
            eng.add_watermark(input, output, text, font_size, opacity, rotation).await
        } else {
            ToolResult::err("No PDF watermark engine available".into())
        }
    }

    pub async fn get_metadata(&self, input: &str) -> ToolResult {
        if let Some(engine) = self.registry.metadata() {
            let eng = engine.lock().await;
            eng.get_metadata(input).await
        } else {
            ToolResult::err("No PDF metadata engine available".into())
        }
    }

    pub async fn ocr(&self, input: &str, output: &str, language: &str, ocr_type: &str, deskew: bool, clean: bool) -> ToolResult {
        if let Some(engine) = self.registry.ocr() {
            let eng = engine.lock().await;
            eng.ocr(input, output, language, ocr_type, deskew, clean).await
        } else {
            ToolResult::err("No PDF OCR engine available".into())
        }
    }

    pub async fn extract_text(&self, input: &str, output: &str) -> ToolResult {
        if let Some(engine) = self.registry.text_extractor() {
            let eng = engine.lock().await;
            eng.extract_text(input, output).await
        } else {
            ToolResult::err("No PDF text extraction engine available".into())
        }
    }

    pub async fn convert_to_pdf(&self, input_path: &str, output: &str) -> ToolResult {
        if let Some(engine) = self.registry.converter() {
            let eng = engine.lock().await;
            eng.convert_to_pdf(input_path, output).await
        } else {
            ToolResult::err("No PDF converter engine available".into())
        }
    }

    pub async fn convert_from_pdf(&self, input: &str, output: &str, format: &str) -> ToolResult {
        if let Some(engine) = self.registry.converter() {
            let eng = engine.lock().await;
            eng.convert_from_pdf(input, output, format).await
        } else {
            ToolResult::err("No PDF converter engine available".into())
        }
    }
}
