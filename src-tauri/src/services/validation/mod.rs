use crate::services::filesystem;

#[allow(dead_code)]
pub fn validate_pdf_input(path: &str) -> Result<(), String> {
    filesystem::validate_input_file(path)?;
    if !filesystem::is_pdf(path) {
        return Err(format!("File is not a PDF: {}", path));
    }
    Ok(())
}

#[allow(dead_code)]
pub fn validate_image_input(path: &str) -> Result<(), String> {
    filesystem::validate_input_file(path)?;
    if !filesystem::is_image(path) {
        return Err(format!("Unsupported image format: {}", path));
    }
    Ok(())
}

#[allow(dead_code)]
pub fn validate_html_input(path: &str) -> Result<(), String> {
    filesystem::validate_input_file(path)?;
    if !filesystem::is_html(path) {
        return Err(format!("File is not HTML: {}", path));
    }
    Ok(())
}

#[allow(dead_code)]
pub fn validate_markdown_input(path: &str) -> Result<(), String> {
    filesystem::validate_input_file(path)?;
    if !filesystem::is_markdown(path) {
        return Err(format!("File is not Markdown: {}", path));
    }
    Ok(())
}

#[allow(dead_code)]
pub fn validate_merge_inputs(inputs: &[String]) -> Result<(), String> {
    if inputs.len() < 2 {
        return Err("At least two PDF files are required for merging".to_string());
    }
    for input in inputs {
        validate_pdf_input(input)?;
    }
    Ok(())
}

#[allow(dead_code)]
pub fn validate_single_pdf_input(input: &str) -> Result<(), String> {
    validate_pdf_input(input)
}
