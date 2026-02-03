namespace JobApplicationTracker.Models;

public class ChatResponse
{
    public string Reply { get; set; } = string.Empty;
    public bool Success { get; set; }
    public string? Error { get; set; }
}
