using System.Threading.RateLimiting;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.OpenApi.Models;
using JobApplicationTracker.Data;
using JobApplicationTracker.Middleware;
using JobApplicationTracker.Services;

var builder = WebApplication.CreateBuilder(args);

// Rate limiting (fixes insufficient rate limiting finding)
builder.Services.AddRateLimiter(options =>
{
    options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(context =>
    {
        var key = context.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        return RateLimitPartition.GetFixedWindowLimiter(key, _ => new FixedWindowRateLimiterOptions
        {
            PermitLimit = 100,
            Window = TimeSpan.FromMinutes(1)
        });
    });
    options.OnRejected = async (context, token) =>
    {
        context.HttpContext.Response.StatusCode = 429;
        context.HttpContext.Response.Headers["Retry-After"] = "60";
        await context.HttpContext.Response.WriteAsync("Too many requests. Please try again later.", token);
    };
});

// Add controllers (not minimal APIs)
builder.Services.AddControllers();

// SQL Server (ADO.NET) — no EF Core
builder.Services.AddScoped<IJobApplicationRepository, JobApplicationRepository>();

// OpenAI chat (server-side only)
builder.Services.AddHttpClient<IOpenAiService, OpenAiService>();

// Add Swagger/OpenAPI
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "Job Application Tracker API",
        Version = "v1",
        Description = "Track your job applications, statuses, and notes."
    });
});

var app = builder.Build();

// 1. Routing first (required before HTTPS redirect / rate limiter)
app.UseRouting();

// 2. HTTPS redirect and HSTS (fixes weak encryption – use HTTPS in production)
app.UseHttpsRedirection();
app.UseHsts();

// 3. Security headers (fixes missing security headers)
app.UseSecurityHeaders();

// 4. Rate limiting (fixes insufficient rate limiting – 100 req/min per IP)
app.UseRateLimiter();

// Enable Swagger in development (and optionally in all environments)
app.UseSwagger();
app.UseSwaggerUI(options =>
{
    options.SwaggerEndpoint("/swagger/v1/swagger.json", "Job Application Tracker API v1");
});

// Serve static files from wwwroot (index.html, CSS, JS)
app.UseDefaultFiles();
app.UseStaticFiles();

// Map controller endpoints
app.MapControllers();

app.Run();
