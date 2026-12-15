using System.Net.Http.Json;
using System.Text.Json;

namespace CareerPath.Api.Services;

public class GeminiService(HttpClient http, IConfiguration config, ILogger<GeminiService> logger)
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);
    private const int MaxAttempts = 2;

    /// <summary>Отправляет запрос в Gemini и возвращает ответ в виде JSON-строки.
    /// Если Gemini не ответил или перегружен, пробует ещё раз.</summary>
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

        for (var attempt = 1; ; attempt++)
        {
            using var request = new HttpRequestMessage(HttpMethod.Post, $"v1beta/models/{model}:generateContent")
            {
                Content = JsonContent.Create(body)
            };
            request.Headers.Add("x-goog-api-key", apiKey);

            try
            {
                using var response = await http.SendAsync(request, ct);
                var raw = await response.Content.ReadAsStringAsync(ct);

                // 429 = слишком много запросов, 5xx = ошибка у Google: пробуем ещё раз
                var status = (int)response.StatusCode;
                if ((status == 429 || status >= 500) && attempt < MaxAttempts)
                {
                    logger.LogWarning("Gemini returned {Status}, retrying (attempt {Attempt})", status, attempt);
                    await Task.Delay(1500, ct);
                    continue;
                }

                if (!response.IsSuccessStatusCode)
                {
                    logger.LogError("Gemini error {Status}: {Body}", response.StatusCode, raw);
                    throw new HttpRequestException($"Gemini API error: {status}");
                }

                using var doc = JsonDocument.Parse(raw);
                return doc.RootElement
                           .GetProperty("candidates")[0]
                           .GetProperty("content")
                           .GetProperty("parts")[0]
                           .GetProperty("text")
                           .GetString() ?? "{}";
            }
            catch (TaskCanceledException) when (!ct.IsCancellationRequested && attempt < MaxAttempts)
            {
                // Таймаут: Gemini не ответил вовремя, пробуем ещё раз
                logger.LogWarning("Gemini timeout, retrying (attempt {Attempt})", attempt);
            }
        }
    }

    /// <summary>То же самое, но сразу превращает ответ в C#-объект</summary>
    public async Task<T?> GenerateAsync<T>(string systemPrompt, string userContent, CancellationToken ct = default)
    {
        var json = await GenerateJsonAsync(systemPrompt, userContent, ct);
        return JsonSerializer.Deserialize<T>(json, JsonOptions);
    }
}