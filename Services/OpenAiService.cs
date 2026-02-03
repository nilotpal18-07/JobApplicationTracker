using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using JobApplicationTracker.Models;

namespace JobApplicationTracker.Services;

public class OpenAiService : IOpenAiService
{
    private readonly HttpClient _httpClient;
    private readonly string _apiKey;
    private const string ApiUrl = "https://api.openai.com/v1/chat/completions";

    public OpenAiService(HttpClient httpClient, IConfiguration configuration)
    {
        _httpClient = httpClient;
        _apiKey = configuration["OpenAI:ApiKey"] ?? throw new InvalidOperationException("OpenAI:ApiKey is not configured.");
        _httpClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", _apiKey);
        _httpClient.DefaultRequestHeaders.Accept.Add(new MediaTypeWithQualityHeaderValue("application/json"));
    }

    public async Task<string> GetChatCompletionAsync(string userMessage, IReadOnlyList<ChatMessage>? history, CancellationToken cancellationToken = default)
    {
        var systemMessage = "You are a helpful assistant for the Job Application Tracker app. " +
            "Help users with tips on job applications, explain statuses (Applied, Interview, Offered, Rejected), " +
            "suggest how to organize applications, and answer questions about the job search process. " +
            "Keep replies concise and relevant.";

        var messages = new List<object>
        {
            new { role = "system", content = systemMessage }
        };

        if (history != null)
        {
            foreach (var msg in history.TakeLast(10))
            {
                messages.Add(new { role = msg.Role.ToLowerInvariant(), content = msg.Content });
            }
        }

        messages.Add(new { role = "user", content = userMessage });

        var requestBody = new
        {
            model = "gpt-3.5-turbo",
            messages
        };

        var json = JsonSerializer.Serialize(requestBody);
        var content = new StringContent(json, Encoding.UTF8, "application/json");

        var response = await _httpClient.PostAsync(ApiUrl, content, cancellationToken);
        response.EnsureSuccessStatusCode();

        var responseJson = await response.Content.ReadAsStringAsync(cancellationToken);
        using var doc = JsonDocument.Parse(responseJson);
        var choices = doc.RootElement.GetProperty("choices");
        var first = choices[0];
        var message = first.GetProperty("message");
        var reply = message.GetProperty("content").GetString() ?? "";
        return reply.Trim();
    }
}
