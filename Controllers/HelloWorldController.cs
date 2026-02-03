using Microsoft.AspNetCore.Mvc;

namespace JobApplicationTracker.Controllers;

[ApiController]
[Route("[controller]")]
public class HelloWorldController : ControllerBase
{
    /// <summary>
    /// Returns the current date/time and a short whimsical message for the Job Application Tracker.
    /// </summary>
    [HttpGet]
    public IActionResult Get()
    {
        var now = DateTime.UtcNow;
        return Ok(new
        {
            Timestamp = now.ToString("yyyy-MM-ddTHH:mm:ssZ"),
            Message = "The only \"pending\" that won't ghost you—right here, right now. Your next offer is just one more application away!"
        });
    }
}
