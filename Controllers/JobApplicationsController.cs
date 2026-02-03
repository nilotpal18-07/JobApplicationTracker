using Microsoft.AspNetCore.Mvc;
using JobApplicationTracker.Data;
using JobApplicationTracker.Models;

namespace JobApplicationTracker.Controllers;

[ApiController]
[Route("api/jobapplications")]
public class JobApplicationsController : ControllerBase
{
    private readonly IJobApplicationRepository _repo;

    public JobApplicationsController(IJobApplicationRepository repo)
    {
        _repo = repo;
    }

    /// <summary>Get all job applications.</summary>
    [HttpGet]
    public async Task<ActionResult<IEnumerable<JobApplication>>> GetAll(CancellationToken cancellationToken)
    {
        try
        {
            var list = await _repo.GetAllAsync(cancellationToken);
            return Ok(list);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message, details = ex.GetType().Name });
        }
    }

    /// <summary>Get a single job application by ID.</summary>
    [HttpGet("{id:int}")]
    public async Task<ActionResult<JobApplication>> GetById(int id, CancellationToken cancellationToken)
    {
        var item = await _repo.GetByIdAsync(id, cancellationToken);
        if (item == null)
            return NotFound();
        return Ok(item);
    }

    /// <summary>Create a new job application.</summary>
    [HttpPost]
    public async Task<ActionResult<JobApplication>> Create([FromBody] JobApplication model, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(model.Company) || string.IsNullOrWhiteSpace(model.Role) || string.IsNullOrWhiteSpace(model.Status))
            return BadRequest("Company, Role, and Status are required.");
        var created = await _repo.CreateAsync(model, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    /// <summary>Update an existing job application.</summary>
    [HttpPut("{id:int}")]
    public async Task<ActionResult> Update(int id, [FromBody] JobApplication model, CancellationToken cancellationToken)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(model.Company) || string.IsNullOrWhiteSpace(model.Role) || string.IsNullOrWhiteSpace(model.Status))
                return BadRequest("Company, Role, and Status are required.");
            model.Id = id;
            var ok = await _repo.UpdateAsync(id, model, cancellationToken);
            if (!ok)
                return NotFound();
            return NoContent();
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message, details = ex.GetType().Name });
        }
    }

    /// <summary>Delete a job application.</summary>
    [HttpDelete("{id:int}")]
    public async Task<ActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        try
        {
            var ok = await _repo.DeleteAsync(id, cancellationToken);
            if (!ok)
                return NotFound();
            return NoContent();
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message, details = ex.GetType().Name });
        }
    }
}
