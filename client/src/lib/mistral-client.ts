export interface MistralOCRResult {
  text: string;
  confidence: number;
  blocks: Array<{
    text: string;
    confidence: number;
    bbox: number[];
  }>;
}

export interface MistralLLMResponse {
  mappings: Array<{
    field: string;
    value: string;
    confidence: number;
    reasoning: string;
  }>;
}

export class MistralClient {
  constructor(private apiKey: string) {}

  async performOCR(imageData: string): Promise<MistralOCRResult> {
    const response = await fetch("https://api.mistral.ai/v1/ocr", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${this.apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        image: imageData,
        format: "base64"
      })
    });

    if (!response.ok) {
      throw new Error(`OCR request failed: ${response.statusText}`);
    }

    return await response.json();
  }

  async performFieldMapping(
    text: string, 
    templateFields: string[]
  ): Promise<MistralLLMResponse> {
    const prompt = `Extract and map the following information from the supplier document text to the template fields:

Document Text:
${text}

Template Fields to Fill:
${templateFields.join(", ")}

Please provide a JSON response with field mappings in this format:
{
  "mappings": [
    {
      "field": "field_name",
      "value": "extracted_value",
      "confidence": 0.95,
      "reasoning": "explanation of why this mapping was chosen"
    }
  ]
}

Only map fields where you can find relevant information in the document. Use high confidence (0.8+) only when you're certain about the mapping.`;

    const response = await fetch("https://api.mistral.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${this.apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "mistral-large-latest",
        messages: [
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.1,
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) {
      throw new Error(`LLM request failed: ${response.statusText}`);
    }

    const result = await response.json();
    return JSON.parse(result.choices[0].message.content);
  }

  async testConnection(): Promise<boolean> {
    try {
      const response = await fetch("https://api.mistral.ai/v1/models", {
        headers: {
          "Authorization": `Bearer ${this.apiKey}`
        }
      });
      return response.ok;
    } catch {
      return false;
    }
  }
}
