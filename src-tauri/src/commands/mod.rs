mod merge;
mod split;
mod compress;
mod convert;
#[allow(dead_code)]
mod edit;
mod organize;
mod security;
mod watermark;
mod rotate;
mod extract;
#[allow(dead_code)]
mod compare;
mod ocr;
#[allow(dead_code)]
mod batch;
mod settings;
mod misc;

pub use merge::*;
pub use split::*;
pub use compress::*;
pub use convert::*;
#[allow(unused_imports)]
pub use edit::edit_pdf;
pub use organize::*;
pub use security::*;
pub use watermark::*;
pub use rotate::*;
pub use extract::*;
#[allow(unused_imports)]
pub use compare::compare_pdf;
pub use ocr::*;
#[allow(unused_imports)]
pub use batch::batch_process;
pub use settings::*;
pub use misc::*;

use std::sync::RwLock;

pub type OutputDirState = RwLock<String>;
