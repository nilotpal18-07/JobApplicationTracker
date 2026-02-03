using JobApplicationTracker.Models;

namespace JobApplicationTracker.Services;

public interface IOpenAiService
{
    Task<string> GetChatCompletionAsync(string userMessage, IReadOnlyList<ChatMessage>? history, CancellationToken cancellationToken = default);
}
