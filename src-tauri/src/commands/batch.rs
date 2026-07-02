#[tauri::command]
pub async fn batch_process() -> Result<String, String> {
    Ok("Batch processing is not yet implemented in the backend".into())
}
