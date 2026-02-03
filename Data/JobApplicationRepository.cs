using Microsoft.Data.SqlClient;
using JobApplicationTracker.Models;

namespace JobApplicationTracker.Data;

public class JobApplicationRepository : IJobApplicationRepository
{
    private readonly string _connectionString;

    public JobApplicationRepository(IConfiguration configuration)
    {
        _connectionString = configuration.GetConnectionString("DefaultConnection")
            ?? throw new InvalidOperationException("Connection string 'DefaultConnection' not found.");
    }

    public async Task<IEnumerable<JobApplication>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        var list = new List<JobApplication>();
        await using var conn = new SqlConnection(_connectionString);
        await conn.OpenAsync(cancellationToken);
        await using var cmd = new SqlCommand(
            "SELECT Id, Company, Role, Status, AppliedAt, Notes, CreatedAt FROM JobApplications ORDER BY Id ASC",
            conn);
        await using var reader = await cmd.ExecuteReaderAsync(cancellationToken);
        while (await reader.ReadAsync(cancellationToken))
            list.Add(ReadRow(reader));
        return list;
    }

    public async Task<JobApplication?> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        await using var conn = new SqlConnection(_connectionString);
        await conn.OpenAsync(cancellationToken);
        await using var cmd = new SqlCommand(
            "SELECT Id, Company, Role, Status, AppliedAt, Notes, CreatedAt FROM JobApplications WHERE Id = @Id",
            conn);
        cmd.Parameters.AddWithValue("@Id", id);
        await using var reader = await cmd.ExecuteReaderAsync(cancellationToken);
        if (await reader.ReadAsync(cancellationToken))
            return ReadRow(reader);
        return null;
    }

    public async Task<JobApplication> CreateAsync(JobApplication model, CancellationToken cancellationToken = default)
    {
        await using var conn = new SqlConnection(_connectionString);
        await conn.OpenAsync(cancellationToken);
        await using var cmd = new SqlCommand(
            @"INSERT INTO JobApplications (Company, Role, Status, AppliedAt, Notes)
              OUTPUT INSERTED.Id
              VALUES (@Company, @Role, @Status, @AppliedAt, @Notes)",
            conn);
        cmd.Parameters.AddWithValue("@Company", model.Company);
        cmd.Parameters.AddWithValue("@Role", model.Role);
        cmd.Parameters.AddWithValue("@Status", model.Status);
        cmd.Parameters.AddWithValue("@AppliedAt", model.AppliedAt);
        cmd.Parameters.AddWithValue("@Notes", (object?)model.Notes ?? DBNull.Value);
        var id = (int)await cmd.ExecuteScalarAsync(cancellationToken);
        model.Id = id;
        model.CreatedAt = DateTime.UtcNow;
        return model;
    }

    public async Task<bool> UpdateAsync(int id, JobApplication model, CancellationToken cancellationToken = default)
    {
        await using var conn = new SqlConnection(_connectionString);
        await conn.OpenAsync(cancellationToken);
        await using var cmd = new SqlCommand(
            @"UPDATE JobApplications SET Company = @Company, Role = @Role, Status = @Status, AppliedAt = @AppliedAt, Notes = @Notes
              WHERE Id = @Id",
            conn);
        cmd.Parameters.AddWithValue("@Id", id);
        cmd.Parameters.AddWithValue("@Company", model.Company);
        cmd.Parameters.AddWithValue("@Role", model.Role);
        cmd.Parameters.AddWithValue("@Status", model.Status);
        cmd.Parameters.AddWithValue("@AppliedAt", model.AppliedAt);
        cmd.Parameters.AddWithValue("@Notes", (object?)model.Notes ?? DBNull.Value);
        var rows = await cmd.ExecuteNonQueryAsync(cancellationToken);
        return rows > 0;
    }

    public async Task<bool> DeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        await using var conn = new SqlConnection(_connectionString);
        await conn.OpenAsync(cancellationToken);
        await using var cmd = new SqlCommand("DELETE FROM JobApplications WHERE Id = @Id", conn);
        cmd.Parameters.AddWithValue("@Id", id);
        var rows = await cmd.ExecuteNonQueryAsync(cancellationToken);
        return rows > 0;
    }

    private static JobApplication ReadRow(SqlDataReader reader)
    {
        return new JobApplication
        {
            Id = reader.GetInt32(0),
            Company = reader.GetString(1),
            Role = reader.GetString(2),
            Status = reader.GetString(3),
            AppliedAt = reader.GetDateTime(4),
            Notes = reader.IsDBNull(5) ? null : reader.GetString(5),
            CreatedAt = reader.GetDateTime(6)
        };
    }
}
