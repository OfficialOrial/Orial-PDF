pub mod client;
pub mod server;
pub mod operations;
pub mod health;
#[allow(dead_code)]
pub mod discovery;

pub use client::StirlingClient;
pub use server::StirlingServer;
#[allow(unused_imports)]
pub use health::{create_health_client, poll_health_blocking, poll_health_async};
pub use discovery::{find_java, find_stirling_jar};
