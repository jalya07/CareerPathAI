using System.Net.Http.Json;
using System.Text.Json;

namespace CareerPath.Api.Services;

public class GeminiService(HttpClient http, IConfiguration config, ILogger<GeminiService> logger)
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    /// <summary>Отправляет запрос в Gemini и возвращает ответ в виде JSON-строки</summary>
    public async Task<string> GenerateJsonAsync(string systemPrompt, string userContent, CancellationToken ct = default)
    {
        var apiKey = config["Gemini:ApiKey"]
                     ?? throw new InvalidOperationException("Gemini:ApiKey is not configured");
        var model = config["Gemini:Model"] ?? "gemini-3.5-flash-lite";

        var body = new
        {
            systemInstruction = new { parts = new[] { new { text = systemPrompt } } },
            contents = new[] { new { role = "user", parts = new[] { new { text = userContent } } } },
            generationConfig = new { responseMimeType = "application/json", temperature = 0.2 }
        };

        using var request = new HttpRequestMessage(HttpMethod.Post, $"v1beta/models/{model}:generateContent")
        {
            Content = JsonContent.Create(body)
        };
        request.Headers.Add("x-goog-api-key", apiKey);

        using var response = await http.SendAsync(request, ct);
        var raw = await response.Content.ReadAsStringAsync(ct);

        if (!response.IsSuccessStatusCode)
        {
            logger.LogError("Gemini error {Status}: {Body}", response.StatusCode, raw);
            throw new HttpRequestException($"Gemini API error: {(int)response.StatusCode}");
        }

        using var doc = JsonDocument.Parse(raw);
        return doc.RootElement
                   .GetProperty("candidates")[0]
                   .GetProperty("content")
                   .GetProperty("parts")[0]
                   .GetProperty("text")
                   .GetString() ?? "{}";
    }

    /// <summary>То же самое, но сразу превращает ответ в C#-объект</summary>
    public async Task<T?> GenerateAsync<T>(string systemPrompt, string userContent, CancellationToken ct = default)
    {
        var json = await GenerateJsonAsync(systemPrompt, userContent, ct);
        return JsonSerializer.Deserialize<T>(json, JsonOptions);
    }
}