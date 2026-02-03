using Microsoft.AspNetCore.Mvc;

namespace JobApplicationTracker.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ApplicationsController : ControllerBase
{
    /// <summary>
    /// Get a sample list of application statuses (starter endpoint).
    /// </summary>
    [HttpGet]
    public IActionResult GetAll()
    {
        var sample = new[]
        {
            new { Id = 1, Company = "Example Corp", Role = "Software Developer", Status = "Applied", AppliedAt = "2025-01-15" },
            new { Id = 2, Company = "Tech Co", Role = "Backend Engineer", Status = "Interview", AppliedAt = "2025-01-20" }
        };
        return Ok(sample);
    }

    /// <summary>
    /// Get app info for the homepage / API consumers.
    /// </summary>
    [HttpGet("info")]
    public IActionResult GetInfo()
    {
        return Ok(new
        {
            Name = "Job Application Tracker",
            Description = "Track your job applications, statuses, and notes in one place.",
            Version = "1.0.0"
        });
    }
}
