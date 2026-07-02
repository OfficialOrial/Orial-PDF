mod models;
mod errors;
mod config;
mod utils;
mod services;
mod engine;
mod pipeline;
mod workers;
mod commands;

use std::sync::RwLock;
use std::thread;
use tauri::{Emitter, Manager};
use tokio::sync::Mutex;

fn default_output_dir() -> String {
    crate::utils::app_documents_dir().to_string_lossy().to_string()
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }

            let mut server = services::stirling::StirlingServer::new();
            server.start_background();
            app.manage(Mutex::new(server));
            app.manage::<commands::OutputDirState>(RwLock::new(default_output_dir()));

            let handle = app.handle().clone();
            thread::spawn(move || {
                loop {
                    thread::sleep(std::time::Duration::from_secs(3));
                    if let Some(state) = handle.try_state::<Mutex<services::stirling::StirlingServer>>() {
                        if let Ok(mut srv) = state.try_lock() {
                            let diag = srv.diagnostics();
                            let _ = handle.emit("engine-status", &diag);
                        }
                    }
                }
            });

            Ok(())
        })
         .invoke_handler(tauri::generate_handler![
             commands::open_in_explorer,
             commands::get_output_dir,
             commands::set_output_dir,
             commands::check_server_status,
             commands::get_engine_diagnostics,
             commands::restart_engine,
             commands::merge_pdfs,
             commands::split_pdf,
             commands::compress_pdf,
             commands::rotate_pdf,
             commands::extract_pages,
             commands::remove_pages,
             commands::reorder_pages,
             commands::add_watermark,
             commands::get_pdf_metadata,
             commands::convert_to_pdf,
             commands::convert_pdf_file,
             commands::add_password,
             commands::remove_password,
             commands::ocr_pdf,
             commands::ocr_pdf_direct,
             commands::extract_text,
             commands::load_settings,
             commands::save_settings,
             commands::clear_recent_history,
             commands::convert_html_to_pdf,
             commands::convert_url_to_pdf,
             commands::convert_markdown_to_pdf,
             commands::crop_pdf,
             commands::scale_pages,
             commands::multi_page_layout,
             commands::split_by_size,
             commands::remove_blanks,
             commands::add_page_numbers,
             commands::add_stamp,
             commands::set_metadata,
             commands::remove_metadata_stirling,
             commands::flatten_pdf,
             commands::repair_pdf,
             commands::extract_images_pdf,
             commands::auto_rename_pdf,
             commands::sanitize_pdf,
             commands::change_permissions,
             commands::auto_split_pdf,
             commands::convert_to_pdfa,
             commands::remove_annotations,
             commands::overlay_pdf,
             commands::cert_sign_pdf,
             commands::batch_process,
             commands::compare_pdf,
             commands::edit_pdf,
         ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
