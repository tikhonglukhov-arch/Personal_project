use reqwest::StatusCode;
use serde::{Deserialize, Serialize};

const OLLAMA_URL: &str = "http://localhost:11434/api/generate";

const SYSTEM_PROMPT: &str = r#"You are a Mermaid diagram generator.
Return only valid Mermaid code. Do not include explanations or Markdown fences."#;

#[derive(Serialize)]
struct GenerateRequest<'a> {
    model: &'a str,
    prompt: &'a str,
    system: &'a str,
    stream: bool,
}

#[derive(Deserialize)]
struct GenerateResponse {
    response: String,
}

pub async fn generate_diagram(prompt: &str, model: &str) -> Result<String, String> {
    let client = reqwest::Client::new();
    let payload = GenerateRequest {
        model,
        prompt,
        system: SYSTEM_PROMPT,
        stream: false,
    };

    let response = client
        .post(OLLAMA_URL)
        .json(&payload)
        .send()
        .await
        .map_err(|err| format!("Failed to reach Ollama: {err}"))?;

    if response.status() != StatusCode::OK {
        let status = response.status();
        let body = response
            .text()
            .await
            .unwrap_or_else(|_| "No response body".to_string());
        return Err(format!(
            "Ollama returned an error ({status}): {body}"
        ));
    }

    let parsed: GenerateResponse = response
        .json()
        .await
        .map_err(|err| format!("Invalid Ollama response: {err}"))?;

    Ok(parsed.response)
}
