use std::sync::Arc;
use tokio::sync::Mutex;
use crate::engine::traits::*;

pub struct EngineRegistry {
    merger: Option<Arc<Mutex<dyn PdfMerger + Send + Sync>>>,
    splitter: Option<Arc<Mutex<dyn PdfSplitter + Send + Sync>>>,
    compressor: Option<Arc<Mutex<dyn PdfCompressor + Send + Sync>>>,
    rotator: Option<Arc<Mutex<dyn PdfRotator + Send + Sync>>>,
    organizer: Option<Arc<Mutex<dyn PdfOrganizer + Send + Sync>>>,
    security: Option<Arc<Mutex<dyn PdfSecurity + Send + Sync>>>,
    watermarker: Option<Arc<Mutex<dyn PdfWatermarker + Send + Sync>>>,
    metadata: Option<Arc<Mutex<dyn PdfMetadata + Send + Sync>>>,
    ocr: Option<Arc<Mutex<dyn PdfOcr + Send + Sync>>>,
    text_extractor: Option<Arc<Mutex<dyn PdfTextExtractor + Send + Sync>>>,
    converter: Option<Arc<Mutex<dyn PdfConverter + Send + Sync>>>,
}

impl EngineRegistry {
    pub fn new() -> Self {
        Self {
            merger: None,
            splitter: None,
            compressor: None,
            rotator: None,
            organizer: None,
            security: None,
            watermarker: None,
            metadata: None,
            ocr: None,
            text_extractor: None,
            converter: None,
        }
    }

    pub fn register_merger(&mut self, engine: Arc<Mutex<dyn PdfMerger + Send + Sync>>) { self.merger = Some(engine); }
    pub fn register_splitter(&mut self, engine: Arc<Mutex<dyn PdfSplitter + Send + Sync>>) { self.splitter = Some(engine); }
    pub fn register_compressor(&mut self, engine: Arc<Mutex<dyn PdfCompressor + Send + Sync>>) { self.compressor = Some(engine); }
    pub fn register_rotator(&mut self, engine: Arc<Mutex<dyn PdfRotator + Send + Sync>>) { self.rotator = Some(engine); }
    pub fn register_organizer(&mut self, engine: Arc<Mutex<dyn PdfOrganizer + Send + Sync>>) { self.organizer = Some(engine); }
    pub fn register_security(&mut self, engine: Arc<Mutex<dyn PdfSecurity + Send + Sync>>) { self.security = Some(engine); }
    pub fn register_watermarker(&mut self, engine: Arc<Mutex<dyn PdfWatermarker + Send + Sync>>) { self.watermarker = Some(engine); }
    pub fn register_metadata(&mut self, engine: Arc<Mutex<dyn PdfMetadata + Send + Sync>>) { self.metadata = Some(engine); }
    pub fn register_ocr(&mut self, engine: Arc<Mutex<dyn PdfOcr + Send + Sync>>) { self.ocr = Some(engine); }
    pub fn register_text_extractor(&mut self, engine: Arc<Mutex<dyn PdfTextExtractor + Send + Sync>>) { self.text_extractor = Some(engine); }
    pub fn register_converter(&mut self, engine: Arc<Mutex<dyn PdfConverter + Send + Sync>>) { self.converter = Some(engine); }

    pub fn merger(&self) -> Option<Arc<Mutex<dyn PdfMerger + Send + Sync>>> { self.merger.clone() }
    pub fn splitter(&self) -> Option<Arc<Mutex<dyn PdfSplitter + Send + Sync>>> { self.splitter.clone() }
    pub fn compressor(&self) -> Option<Arc<Mutex<dyn PdfCompressor + Send + Sync>>> { self.compressor.clone() }
    pub fn rotator(&self) -> Option<Arc<Mutex<dyn PdfRotator + Send + Sync>>> { self.rotator.clone() }
    pub fn organizer(&self) -> Option<Arc<Mutex<dyn PdfOrganizer + Send + Sync>>> { self.organizer.clone() }
    pub fn security(&self) -> Option<Arc<Mutex<dyn PdfSecurity + Send + Sync>>> { self.security.clone() }
    pub fn watermarker(&self) -> Option<Arc<Mutex<dyn PdfWatermarker + Send + Sync>>> { self.watermarker.clone() }
    pub fn metadata(&self) -> Option<Arc<Mutex<dyn PdfMetadata + Send + Sync>>> { self.metadata.clone() }
    pub fn ocr(&self) -> Option<Arc<Mutex<dyn PdfOcr + Send + Sync>>> { self.ocr.clone() }
    pub fn text_extractor(&self) -> Option<Arc<Mutex<dyn PdfTextExtractor + Send + Sync>>> { self.text_extractor.clone() }
    pub fn converter(&self) -> Option<Arc<Mutex<dyn PdfConverter + Send + Sync>>> { self.converter.clone() }
}
