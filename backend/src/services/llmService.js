const config = require('../config');

const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models';

const requestModel = async (model, { systemPrompt, userPrompt }) => {
    const response = await fetch(`${ENDPOINT}/${model}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': config.geminiApiKey },
        body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
            generationConfig: { responseMimeType: 'application/json', temperature: 0.3 }
        }),
        signal: AbortSignal.timeout(config.geminiTimeoutMs)
    });

    if (!response.ok) {
        throw new Error(`Gemini request to ${model} failed with status ${response.status}.`);
    }

    const payload = await response.json();
    const text = payload.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('');
    return JSON.parse(text);
};

/**
 * The only file that knows which LLM provider is used.
 * Returns the parsed JSON object from the first model that answers, and throws when all of them fail.
 */
const generateJson = async (prompt) => {
    if (!config.geminiApiKey) {
        throw new Error('GEMINI_API_KEY is not configured.');
    }

    let lastError;
    for (const model of config.geminiModels) {
        try {
            return await requestModel(model, prompt);
        } catch (error) {
            lastError = error;
        }
    }
    throw lastError;
};

module.exports = { generateJson };
