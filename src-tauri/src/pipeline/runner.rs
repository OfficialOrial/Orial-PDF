use crate::pipeline::steps::*;
use crate::models::ToolResult;
use std::time::Instant;

pub type PipelineFn = Box<dyn FnOnce(&mut dyn PipelineContext) -> ToolResult + Send>;

pub struct PipelineRunner {
    steps: Vec<PipelineStep>,
    name: String,
}

impl PipelineRunner {
    pub fn new(name: &str) -> Self {
        Self { steps: Vec::new(), name: name.to_string() }
    }

    pub fn with_step(mut self, step: PipelineStep) -> Self {
        self.steps.push(step);
        self
    }

    pub async fn run<F>(self, operation: F, input: &str, output: &str) -> ToolResult
    where
        F: FnOnce() -> ToolResult,
    {
        let start = Instant::now();
        log::info!("[Pipeline:{}] Started - input: {}", self.name, input);

        let result = operation();

        let duration = start.elapsed();
        if result.success {
            log::info!("[Pipeline:{}] Completed in {:.2}s - output: {}", self.name, duration.as_secs_f64(), output);
        } else {
            log::error!("[Pipeline:{}] Failed after {:.2}s - error: {}", self.name, duration.as_secs_f64(), result.error.as_deref().unwrap_or("unknown"));
        }

        result
    }
}
