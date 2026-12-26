using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace CareerPath.Api.Services;

public class GeminiService(HttpClient http, IConfiguration config, OpenAiService openAi, ILogger<GeminiService> logger)
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web)
    {
        // AI иногда пишет числа как строки: "score": "8"
        NumberHandling = JsonNumberHandling.AllowReadingFromString
    };

    private const int GeminiAttempts = 2;   // 2 быстрые попытки, потом запасной AI

    /// <summary>Отправляет запрос в Gemini и возвращает ответ в виде JSON-строки.
    /// Если Gemini не ответил за 2 попытки — спрашиваем OpenAI.</summary>
    public async Task<string> GenerateJsonAsync(string systemPrompt, string userContent, CancellationToken ct = default)
    {
        try
        {
            return await GenerateWithGeminiAsync(systemPrompt, userContent, ct);
        }
        catch (Exception ex) when ((ex is HttpRequestException or TaskCanceledException)
                                   && !ct.IsCancellationRequested && openAi.IsConfigured)
        {
            logger.LogWarning("Gemini failed ({Error}), switching to OpenAI", ex.Message);
            var text = await openAi.GenerateJsonAsync(systemPrompt, userContent, ct);
            return CleanJson(text);
        }
    }

    private async Task<string> GenerateWithGeminiAsync(string systemPrompt, string userContent, CancellationToken ct)
    {
        var apiKey = config["Gemini:ApiKey"]
                     ?? throw new InvalidOperationException("Gemini:ApiKey is not configured");
        var model = config["Gemini:Model"] ?? "gemini-3.5-flash-lite";

        var body = new
        {
            systemInstruction = new { parts = new[] { new { text = systemPrompt } } },
            contents = new[] { new { role = "user", parts = new[] { new { text = userContent } } } },
            generationConfig = new { responseMimeType = "application/json", temperature = 0.2, maxOutputTokens = 8192 }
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
                var status = (int)response.StatusCode;

                // 429 = лимит, 5xx = перегрузка у Google: одна короткая пауза и ещё попытка
                if ((status == 429 || status >= 500) && attempt < GeminiAttempts)
                {
                    var delay = response.Headers.RetryAfter?.Delta?.TotalMilliseconds is double retryAfter
                        ? (int)Math.Min(retryAfter, 3000)
                        : 1000;
                    logger.LogWarning("Gemini {Model} returned {Status}, retry in {Delay} ms", model, status, delay);
                    await Task.Delay(delay, ct);
                    continue;
                }

                if (!response.IsSuccessStatusCode)
                {
                    logger.LogError("Gemini error {Status}: {Body}", status, raw);
                    throw new HttpRequestException($"Gemini API error: {status}");
                }

                var text = ExtractText(raw);
                if (text is null)
                {
                    // Ответ заблокирован фильтром или пустой
                    logger.LogWarning("Gemini returned no text (attempt {Attempt})", attempt);
                    if (attempt < GeminiAttempts) continue;
                    throw new HttpRequestException("Gemini returned an empty response");
                }

                return CleanJson(text);
            }
            catch (TaskCanceledException) when (!ct.IsCancellationRequested && attempt < GeminiAttempts)
            {
                logger.LogWarning("Gemini timeout, retry {Attempt}", attempt);
            }
        }
    }

    /// <summary>То же самое, но сразу превращает ответ в C#-объект.
    /// Если AI вернул сломанный JSON, один раз просим ответ заново.</summary>
    public async Task<T?> GenerateAsync<T>(string systemPrompt, string userContent, CancellationToken ct = default)
    {
        for (var attempt = 1; ; attempt++)
        {
            var json = await GenerateJsonAsync(systemPrompt, userContent, ct);
            try
            {
                return JsonSerializer.Deserialize<T>(json, JsonOptions);
            }
            catch (JsonException ex) when (attempt < 2)
            {
                logger.LogWarning(ex, "Invalid JSON from AI, asking again. Start: {Json}",
                    json.Length > 300 ? json[..300] : json);
            }
        }
    }

    private static string? ExtractText(string raw)
    {
        using var doc = JsonDocument.Parse(raw);
        if (!doc.RootElement.TryGetProperty("candidates", out var candidates) || candidates.GetArrayLength() == 0)
            return null;

        var first = candidates[0];
        if (!first.TryGetProperty("content", out var content) ||
            !content.TryGetProperty("parts", out var parts) || parts.GetArrayLength() == 0)
            return null;

        return parts[0].TryGetProperty("text", out var text) ? text.GetString() : null;
    }

    /// <summary>Убираем ```json ... ```, если модель всё же обернула ответ</summary>
    private static string CleanJson(string text)
    {
        var t = text.Trim();
        if (t.StartsWith("```"))
        {
            var firstNewLine = t.IndexOf('\n');
            var lastFence = t.LastIndexOf("```", StringComparison.Ordinal);
            if (firstNewLine > 0 && lastFence > firstNewLine)
                t = t[(firstNewLine + 1)..lastFence].Trim();
        }
        return t;
    }
}