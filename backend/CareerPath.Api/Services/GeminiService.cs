using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace CareerPath.Api.Services;

public class GeminiService(HttpClient http, IConfiguration config, ILogger<GeminiService> logger)
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web)
    {
        // AI иногда пишет числа как строки: "score": "8"
        NumberHandling = JsonNumberHandling.AllowReadingFromString
    };

    private const int MaxAttempts = 4;
    private static readonly int[] DelaysMs = [1000, 3000, 6000];

    /// <summary>Отправляет запрос в Gemini и возвращает ответ в виде JSON-строки.
    /// При перегрузке, лимите или таймауте повторяет с растущей паузой.</summary>
    public async Task<string> GenerateJsonAsync(string systemPrompt, string userContent, CancellationToken ct = default)
    {
        var apiKey = config["Gemini:ApiKey"]
                     ?? throw new InvalidOperationException("Gemini:ApiKey is not configured");
        var mainModel = config["Gemini:Model"] ?? "gemini-3.5-flash-lite";
        var fallbackModel = config["Gemini:FallbackModel"];   // необязательная запасная модель

        var body = new
        {
            systemInstruction = new { parts = new[] { new { text = systemPrompt } } },
            contents = new[] { new { role = "user", parts = new[] { new { text = userContent } } } },
            generationConfig = new { responseMimeType = "application/json", temperature = 0.2, maxOutputTokens = 8192 }
        };

        for (var attempt = 1; ; attempt++)
        {
            // Последняя попытка — на запасной модели, если она указана
            var model = attempt == MaxAttempts && !string.IsNullOrWhiteSpace(fallbackModel) ? fallbackModel : mainModel;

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

                // 429 = лимит запросов, 5xx = перегрузка у Google: ждём и пробуем ещё раз
                if ((status == 429 || status >= 500) && attempt < MaxAttempts)
                {
                    var delay = response.Headers.RetryAfter?.Delta?.TotalMilliseconds is double retryAfter
                        ? (int)Math.Min(retryAfter, 10000)
                        : DelaysMs[attempt - 1];
                    logger.LogWarning("Gemini {Model} returned {Status}, retry {Attempt} in {Delay} ms",
                        model, status, attempt, delay);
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
                    logger.LogWarning("Gemini returned no text (attempt {Attempt}): {Body}", attempt, raw);
                    if (attempt < MaxAttempts) continue;
                    throw new HttpRequestException("Gemini returned an empty response");
                }

                return CleanJson(text);
            }
            catch (TaskCanceledException) when (!ct.IsCancellationRequested && attempt < MaxAttempts)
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
                logger.LogWarning(ex, "Invalid JSON from Gemini, asking again. Start: {Json}",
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