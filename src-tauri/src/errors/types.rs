use std::fmt;

#[derive(Debug, Clone)]
pub enum ErrorCategory {
    Validation,
    Engine,
    Conversion,
    FileSystem,
    Configuration,
    Network,
    Internal,
}

impl fmt::Display for ErrorCategory {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Validation => write!(f, "Validation"),
            Self::Engine => write!(f, "Engine"),
            Self::Conversion => write!(f, "Conversion"),
            Self::FileSystem => write!(f, "FileSystem"),
            Self::Configuration => write!(f, "Configuration"),
            Self::Network => write!(f, "Network"),
            Self::Internal => write!(f, "Internal"),
        }
    }
}

#[derive(Debug, Clone)]
pub struct AppError {
    pub category: ErrorCategory,
    pub message: String,
    pub cause: Option<String>,
    pub recovery: Option<String>,
}

impl AppError {
    pub fn validation(msg: impl Into<String>) -> Self {
        Self { category: ErrorCategory::Validation, message: msg.into(), cause: None, recovery: None }
    }

    pub fn engine(msg: impl Into<String>) -> Self {
        Self { category: ErrorCategory::Engine, message: msg.into(), cause: None, recovery: None }
    }

    pub fn conversion(msg: impl Into<String>) -> Self {
        Self { category: ErrorCategory::Conversion, message: msg.into(), cause: None, recovery: None }
    }

    pub fn filesystem(msg: impl Into<String>) -> Self {
        Self { category: ErrorCategory::FileSystem, message: msg.into(), cause: None, recovery: None }
    }

    pub fn configuration(msg: impl Into<String>) -> Self {
        Self { category: ErrorCategory::Configuration, message: msg.into(), cause: None, recovery: None }
    }

    pub fn network(msg: impl Into<String>) -> Self {
        Self { category: ErrorCategory::Network, message: msg.into(), cause: None, recovery: None }
    }

    pub fn internal(msg: impl Into<String>) -> Self {
        Self { category: ErrorCategory::Internal, message: msg.into(), cause: None, recovery: None }
    }

    pub fn with_cause(mut self, cause: impl Into<String>) -> Self {
        self.cause = Some(cause.into());
        self
    }

    pub fn with_recovery(mut self, recovery: impl Into<String>) -> Self {
        self.recovery = Some(recovery.into());
        self
    }
}

impl fmt::Display for AppError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "[{}] {}", self.category, self.message)?;
        if let Some(ref cause) = self.cause {
            write!(f, " (cause: {})", cause)?;
        }
        if let Some(ref recovery) = self.recovery {
            write!(f, " - try: {}", recovery)?;
        }
        Ok(())
    }
}

impl std::error::Error for AppError {}

impl From<AppError> for String {
    fn from(err: AppError) -> String {
        err.to_string()
    }
}

impl From<std::io::Error> for AppError {
    fn from(err: std::io::Error) -> Self {
        Self::filesystem(err.to_string()).with_cause(err.kind().to_string())
    }
}

impl From<serde_json::Error> for AppError {
    fn from(err: serde_json::Error) -> Self {
        Self::internal(err.to_string())
    }
}
