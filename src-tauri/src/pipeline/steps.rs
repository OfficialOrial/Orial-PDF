
pub enum PipelineStep {
    Validate,
    Prepare,
    Execute,
    Verify,
    Cleanup,
}

pub trait PipelineContext {
    fn input(&self) -> &str;
    fn output(&self) -> &str;
    fn set_output(&mut self, path: String);
    fn set_error(&mut self, error: String);
    fn error(&self) -> Option<&str>;
}

pub struct PdfPipeline {
    input: String,
    output: String,
    error: Option<String>,
}

impl PdfPipeline {
    pub fn new(input: String, output: String) -> Self {
        Self { input, output, error: None }
    }

    pub fn with_output(mut self, output: String) -> Self {
        self.output = output;
        self
    }

    pub fn input(&self) -> &str { &self.input }
    pub fn output(&self) -> &str { &self.output }
    pub fn error(&self) -> Option<&str> { self.error.as_deref() }
}

impl PipelineContext for PdfPipeline {
    fn input(&self) -> &str { &self.input }
    fn output(&self) -> &str { &self.output }
    fn set_output(&mut self, path: String) { self.output = path; }
    fn set_error(&mut self, error: String) { self.error = Some(error); }
    fn error(&self) -> Option<&str> { self.error.as_deref() }
}
