using Microsoft.AspNetCore.Mvc;
using JobApplicationTracker.Models;
using JobApplicationTracker.Services;

namespace JobApplicationTracker.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ChatController : ControllerBase
{
    private readonly IOpenAiService _openAiService;

    public ChatController(IOpenAiService openAiService)
    {
        _openAiService = openAiService;
    }

    /// <summary>Send a message to the chatbot and get a reply.</summary>
    [HttpPost]
    public async Task<ActionResult<ChatResponse>> Post([FromBody] ChatRequest request, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(request.Message))
        {
            return BadRequest(new ChatResponse { Success = false, Error = "Message is required." });
        }

        try
        {
            var reply = await _openAiService.GetChatCompletionAsync(
                request.Message.Trim(),
                request.History,
                cancellationToken);

            return Ok(new ChatResponse { Success = true, Reply = reply });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new ChatResponse
            {
                Success = false,
                Error = ex.Message
            });
        }
    }
}
