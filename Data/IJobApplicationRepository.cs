using JobApplicationTracker.Models;

namespace JobApplicationTracker.Data;

public interface IJobApplicationRepository
{
    Task<IEnumerable<JobApplication>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<JobApplication?> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<JobApplication> CreateAsync(JobApplication model, CancellationToken cancellationToken = default);
    Task<bool> UpdateAsync(int id, JobApplication model, CancellationToken cancellationToken = default);
    Task<bool> DeleteAsync(int id, CancellationToken cancellationToken = default);
}
