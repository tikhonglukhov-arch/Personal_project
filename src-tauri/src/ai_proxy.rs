use reqwest::header::{HeaderMap, HeaderValue, AUTHORIZATION, CONTENT_TYPE};
use serde::{Deserialize, Serialize};

const SYSTEM_PROMPT: &str = "You are a Mermaid diagram generator. Return only Mermaid code.";
const OPENAI_DEFAULT_BASE: &str = "https://api.openai.com";
const ANTHROPIC_URL: &str = "https://api.anthropic.com/v1/messages";
const ANTHROPIC_VERSION: &str = "2023-06-01";

#[derive(Deserialize)]
pub struct ProxyRequest {
    pub provider: String,
    pub api_key: String,
    pub base_url: Option<String>,
    pub model: String,
    pub prompt: String,
}

#[derive(Serialize)]
struct OpenAIRequest<'a> {
    model: &'a str,
    messages: Vec<OpenAIMessage<'a>>,
    temperature: f32,
}

#[derive(Serialize)]
struct OpenAIMessage<'a> {
    role: &'a str,
    content: &'a str,
}

#[derive(Deserialize)]
struct OpenAIResponse {
    choices: Vec<OpenAIChoice>,
}

#[derive(Deserialize)]
struct OpenAIChoice {
    message: OpenAIResponseMessage,
}

#[derive(Deserialize)]
struct OpenAIResponseMessage {
    content: String,
}

#[derive(Serialize)]
struct AnthropicRequest<'a> {
    model: &'a str,
    max_tokens: u32,
    system: &'a str,
    messages: Vec<AnthropicMessage<'a>>,
}

#[derive(Serialize)]
struct AnthropicMessage<'a> {
    role: &'a str,
    content: &'a str,
}

#[derive(Deserialize)]
struct AnthropicResponse {
    content: Vec<AnthropicContent>,
}

#[derive(Deserialize)]
struct AnthropicContent {
    text: String,
    #[serde(rename = "type")]
    kind: String,
}

pub async fn send_proxy_request(request: ProxyRequest) -> Result<String, String> {
    if request.api_key.trim().is_empty() {
        return Err("API key is required for cloud providers.".to_string());
    }

    let provider = request.provider.to_lowercase();
    match provider.as_str() {
        "openai" | "custom" => send_openai_request(request, provider == "custom").await,
        "anthropic" => send_anthropic_request(request).await,
        _ => Err(format!("Unsupported provider: {}", request.provider)),
    }
}

async fn send_openai_request(request: ProxyRequest, requires_base: bool) -> Result<String, String> {
    let client = reqwest::Client::new();
    let base = request
        .base_url
        .as_deref()
        .map(str::trim)
        .filter(|value| !value.is_empty());

    if requires_base && base.is_none() {
        return Err("Custom provider requires a base URL.".to_string());
    }

    let endpoint = build_openai_endpoint(base.unwrap_or(OPENAI_DEFAULT_BASE));
    let payload = OpenAIRequest {
        model: &request.model,
        messages: vec![
            OpenAIMessage {
                role: "system",
                content: SYSTEM_PROMPT,
            },
            OpenAIMessage {
                role: "user",
                content: &request.prompt,
            },
        ],
        temperature: 0.2,
    };

    let response = client
        .post(endpoint)
        .header(
            AUTHORIZATION,
            format!("Bearer {}", request.api_key.trim()),
        )
        .header(CONTENT_TYPE, "application/json")
        .json(&payload)
        .send()
        .await
        .map_err(|err| format!("Failed to reach OpenAI-compatible API: {err}"))?;

    if !response.status().is_success() {
        let status = response.status();
        let body = response
            .text()
            .await
            .unwrap_or_else(|_| "No response body".to_string());
        return Err(format!("Provider returned an error ({status}): {body}"));
    }

    let parsed: OpenAIResponse = response
        .json()
        .await
        .map_err(|err| format!("Invalid OpenAI response: {err}"))?;

    parsed
        .choices
        .first()
        .map(|choice| choice.message.content.trim().to_string())
        .filter(|content| !content.is_empty())
        .ok_or_else(|| "OpenAI response did not contain content.".to_string())
}

async fn send_anthropic_request(request: ProxyRequest) -> Result<String, String> {
    let client = reqwest::Client::new();
    let payload = AnthropicRequest {
        model: &request.model,
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        messages: vec![AnthropicMessage {
            role: "user",
            content: &request.prompt,
        }],
    };

    let mut headers = HeaderMap::new();
    headers.insert(
        "x-api-key",
        HeaderValue::from_str(request.api_key.trim())
            .map_err(|_| "Invalid Anthropic API key.".to_string())?,
    );
    headers.insert(
        "anthropic-version",
        HeaderValue::from_static(ANTHROPIC_VERSION),
    );
    headers.insert(CONTENT_TYPE, HeaderValue::from_static("application/json"));

    let response = client
        .post(ANTHROPIC_URL)
        .headers(headers)
        .json(&payload)
        .send()
        .await
        .map_err(|err| format!("Failed to reach Anthropic API: {err}"))?;

    if !response.status().is_success() {
        let status = response.status();
        let body = response
            .text()
            .await
            .unwrap_or_else(|_| "No response body".to_string());
        return Err(format!("Anthropic returned an error ({status}): {body}"));
    }

    let parsed: AnthropicResponse = response
        .json()
        .await
        .map_err(|err| format!("Invalid Anthropic response: {err}"))?;

    parsed
        .content
        .into_iter()
        .find(|item| item.kind == "text")
        .map(|item| item.text.trim().to_string())
        .filter(|content| !content.is_empty())
        .ok_or_else(|| "Anthropic response did not contain content.".to_string())
}

fn build_openai_endpoint(base: &str) -> String {
    let trimmed = base.trim_end_matches('/');
    if trimmed.ends_with("/chat/completions") {
        trimmed.to_string()
    } else if trimmed.ends_with("/v1") {
        format!("{trimmed}/chat/completions")
    } else {
        format!("{trimmed}/v1/chat/completions")
    }
}
