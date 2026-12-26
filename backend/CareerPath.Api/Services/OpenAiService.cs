using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;

namespace CareerPath.Api.Services;

/// <summary>Запасной AI: вызывается, когда Gemini не смог ответить.</summary>
public class OpenAiService(HttpClient http, IConfiguration config, ILogger<OpenAiService> logger)
{
    /// <summary>true, если в настройках есть ключ OpenAI</summary>
    public bool IsConfigured => !string.IsNullOrWhiteSpace(config["OpenAI:ApiKey"]);

    public async Task<string> GenerateJsonAsync(string systemPrompt, string userContent, CancellationToken ct = default)
    {
        var apiKey = config["OpenAI:ApiKey"]
                     ?? throw new InvalidOperationException("OpenAI:ApiKey is not configured");
        var model = config["OpenAI:Model"] ?? "gpt-5.4-nano";

        var body = new
        {
            model,
            messages = new object[]
            {
                // Для режима JSON в промпте обязательно должно быть слово JSON
                new { role = "system", content = systemPrompt + "\n\nReturn only valid JSON." },
                new { role = "user", content = userContent }
            },
            response_format = new { type = "json_object" },
            max_completion_tokens = 8192
        };

        using var request = new HttpRequestMessage(HttpMethod.Post, "v1/chat/completions")
        {
            Content = JsonContent.Create(body)
        };
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);

        using var response = await http.SendAsync(request, ct);
        var raw = await response.Content.ReadAsStringAsync(ct);

        if (!response.IsSuccessStatusCode)
        {
            logger.LogError("OpenAI error {Status}: {Body}", (int)response.StatusCode, raw);
            throw new HttpRequestException($"OpenAI API error: {(int)response.StatusCode}");
        }

        using var doc = JsonDocument.Parse(raw);
        var text = doc.RootElement
            .GetProperty("choices")[0]
            .GetProperty("message")
            .GetProperty("content")
            .GetString();

        if (string.IsNullOrWhiteSpace(text))
            throw new HttpRequestException("OpenAI returned an empty response");

        logger.LogInformation("Answered by OpenAI {Model}", model);
        return text;
    }
}