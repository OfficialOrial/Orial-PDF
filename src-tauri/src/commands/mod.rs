mod merge;
mod split;
mod compress;
mod convert;
mod edit;
mod organize;
mod security;
mod watermark;
mod rotate;
mod extract;
mod compare;
mod ocr;
mod batch;
mod settings;
mod misc;

pub use merge::*;
pub use split::*;
pub use compress::*;
pub use convert::*;
pub use edit::*;
pub use organize::*;
pub use security::*;
pub use watermark::*;
pub use rotate::*;
pub use extract::*;
pub use compare::*;
pub use ocr::*;
pub use batch::*;
pub use settings::*;
pub use misc::*;

use std::sync::RwLock;

pub type OutputDirState = RwLock<String>;
