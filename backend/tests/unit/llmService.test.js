const config = require('../../src/config');
const { generateJson } = require('../../src/services/llmService');

const prompt = { systemPrompt: 'system', userPrompt: 'user' };
const reply = (text) => ({ ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text }] } }] }) });

beforeEach(() => {
    config.geminiApiKey = 'test-key';
    config.geminiModels = ['model-a', 'model-b'];
    global.fetch = jest.fn();
});

it('refuses to call without an API key', async () => {
    config.geminiApiKey = '';
    await expect(generateJson(prompt)).rejects.toThrow('GEMINI_API_KEY');
    expect(global.fetch).not.toHaveBeenCalled();
});

it('sends the key in a header and parses the JSON reply', async () => {
    global.fetch.mockResolvedValue(reply('{"summary":"ok","tips":[]}'));
    await expect(generateJson(prompt)).resolves.toEqual({ summary: 'ok', tips: [] });
    const [url, options] = global.fetch.mock.calls[0];
    expect(url).not.toContain('test-key');
    expect(options.headers['x-goog-api-key']).toBe('test-key');
});

it('throws on an HTTP error', async () => {
    global.fetch.mockResolvedValue({ ok: false, status: 429 });
    await expect(generateJson(prompt)).rejects.toThrow('429');
});

it('throws on a reply that is not JSON', async () => {
    global.fetch.mockResolvedValue(reply('not json'));
    await expect(generateJson(prompt)).rejects.toThrow(SyntaxError);
});

it('moves to the next model when one is busy', async () => {
    global.fetch.mockResolvedValueOnce({ ok: false, status: 503 }).mockResolvedValueOnce(reply('{"summary":"ok","tips":[]}'));
    await expect(generateJson(prompt)).resolves.toEqual({ summary: 'ok', tips: [] });
    expect(global.fetch.mock.calls.map(([url]) => url)).toEqual([
        expect.stringContaining('model-a'),
        expect.stringContaining('model-b')
    ]);
});
