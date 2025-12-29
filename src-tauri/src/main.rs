#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod ollama;
mod ai_proxy;

#[tauri::command]
async fn generate_diagram(prompt: String, model: String) -> Result<String, String> {
    if prompt.trim().is_empty() {
        return Err("Prompt cannot be empty.".to_string());
    }

    let selected_model = if model.trim().is_empty() {
        "llama3"
    } else {
        model.trim()
    };

    ollama::generate_diagram(&prompt, selected_model).await
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![generate_diagram, send_proxy_request])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

#[tauri::command]
async fn send_proxy_request(request: ai_proxy::ProxyRequest) -> Result<String, String> {
    ai_proxy::send_proxy_request(request).await
}
