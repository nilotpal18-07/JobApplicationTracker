# Job Application Tracker

A modern web application to track your job applications, manage statuses, and get AI-powered career assistance. Built with .NET 8, SQL Server, and an OpenAI-integrated chatbot.

---

## Features

- **Application Management** — Add, edit, and delete job applications with details like company, role, status, and notes
- **Dashboard** — At-a-glance statistics showing total applications, interviews scheduled, offers received, and success rate
- **Analytics** — Visual insights with interactive charts showing application trends and status distribution
- **AI Chat Assistant** — Get career advice, resume tips, and interview preparation help powered by OpenAI
- **RESTful API** — Full CRUD operations with Swagger documentation for easy testing
- **Security Hardened** — HTTPS enforcement, security headers, and rate limiting built-in

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Backend** | .NET 8 (ASP.NET Core) |
| **Database** | SQL Server with ADO.NET (no Entity Framework) |
| **Frontend** | Vanilla HTML, CSS, JavaScript |
| **API Docs** | Swagger / OpenAPI |
| **AI Integration** | OpenAI Chat Completions API |
| **Charts** | Chart.js |

---

## Prerequisites

Before you begin, ensure you have the following installed:

- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- SQL Server instance (local, Azure SQL, or any hosted SQL Server)
- OpenAI API key (for the chat assistant feature)

---

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/JobApplicationTracker.git
cd JobApplicationTracker
```

### 2. Configure Application Settings

Copy the example configuration file and fill in your credentials:

```bash
cp appsettings.example.json appsettings.json
```

Edit `appsettings.json` with your values:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=YOUR_SERVER;Database=YOUR_DATABASE;User Id=YOUR_USER;Password=YOUR_PASSWORD;TrustServerCertificate=True;"
  },
  "OpenAI": {
    "ApiKey": "sk-your-openai-api-key"
  }
}
```

> **Security Note:** `appsettings.json` is excluded from version control via `.gitignore`. Never commit sensitive credentials.

### 3. Set Up the Database

Run the SQL script to create the `JobApplications` table and seed sample data.

**Option A: Using Azure Data Studio or SSMS**
1. Connect to your SQL Server
2. Open `Scripts/CreateTableAndSeed.sql`
3. Execute the script (F5)

**Option B: Using sqlcmd**
```bash
sqlcmd -S YOUR_SERVER -d YOUR_DATABASE -U YOUR_USER -P 'YOUR_PASSWORD' -i Scripts/CreateTableAndSeed.sql
```

### 4. Run the Application

```bash
dotnet restore
dotnet run
```

The application will start on:
- **HTTP:** http://localhost:5000
- **HTTPS:** https://localhost:5001 (recommended)

---

## Usage

### Web Interface

| Page | URL | Description |
|------|-----|-------------|
| **Homepage** | http://localhost:5000 | Main dashboard with all features |
| **Swagger UI** | http://localhost:5000/swagger | Interactive API documentation |

### Navigation Tabs

- **Dashboard** — Overview statistics and quick insights
- **Applications** — View, add, edit, and delete job applications
- **Analytics** — Charts and detailed statistics
- **API Docs** — Opens Swagger UI in a new tab

---

## API Reference

All endpoints are documented in Swagger UI at `/swagger`.

### Job Applications

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/jobapplications` | Get all applications |
| `GET` | `/api/jobapplications/{id}` | Get application by ID |
| `POST` | `/api/jobapplications` | Create new application |
| `PUT` | `/api/jobapplications/{id}` | Update application |
| `DELETE` | `/api/jobapplications/{id}` | Delete application |

### Chat

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/chat` | Send message to AI assistant |

### Request/Response Examples

**Create Application**
```json
POST /api/jobapplications
{
  "company": "Acme Corp",
  "role": "Software Engineer",
  "status": "Applied",
  "appliedAt": "2026-01-29",
  "notes": "Applied through LinkedIn"
}
```

**Chat with AI**
```json
POST /api/chat
{
  "message": "How should I prepare for a technical interview?",
  "history": []
}
```

---

## Database Schema

### JobApplications Table

| Column | Type | Description |
|--------|------|-------------|
| `Id` | INT (PK, Identity) | Auto-generated primary key |
| `Company` | NVARCHAR(200) | Company name |
| `Role` | NVARCHAR(200) | Job title / position |
| `Status` | NVARCHAR(50) | Applied, Interview, Offered, Rejected |
| `AppliedAt` | DATE | Date of application |
| `Notes` | NVARCHAR(MAX) | Optional notes |
| `CreatedAt` | DATETIME2 | Record creation timestamp (UTC) |

---

## Project Structure

```
JobApplicationTracker/
├── Controllers/
│   ├── ApplicationsController.cs    # Sample endpoints
│   ├── ChatController.cs            # AI chat endpoint
│   ├── HelloWorldController.cs      # Demo endpoint
│   └── JobApplicationsController.cs # CRUD operations
├── Data/
│   ├── IJobApplicationRepository.cs # Repository interface
│   └── JobApplicationRepository.cs  # ADO.NET implementation
├── Middleware/
│   └── SecurityHeadersMiddleware.cs # Security headers
├── Models/
│   ├── ChatMessage.cs               # Chat message model
│   ├── ChatRequest.cs               # Chat request DTO
│   ├── ChatResponse.cs              # Chat response DTO
│   └── JobApplication.cs            # Main entity model
├── Properties/
│   └── launchSettings.json          # Development profiles
├── Scripts/
│   └── CreateTableAndSeed.sql       # Database setup script
├── Services/
│   ├── IOpenAiService.cs            # OpenAI service interface
│   └── OpenAiService.cs             # OpenAI API integration
├── wwwroot/
│   ├── css/
│   │   └── styles.css               # Application styles
│   ├── js/
│   │   └── app.js                   # Frontend JavaScript
│   └── index.html                   # Main HTML page
├── appsettings.example.json         # Config template (safe to commit)
├── appsettings.json                 # Your config (gitignored)
├── Program.cs                       # Application entry point
└── JobApplicationTracker.csproj     # Project file
```

---

## Security Features

This application implements several security best practices:

| Feature | Description |
|---------|-------------|
| **HTTPS Enforcement** | Automatic redirect from HTTP to HTTPS |
| **HSTS** | HTTP Strict Transport Security header |
| **Security Headers** | X-Content-Type-Options, X-Frame-Options, X-XSS-Protection, Referrer-Policy, Content-Security-Policy, Permissions-Policy |
| **Rate Limiting** | 100 requests per minute per IP address |
| **Secrets Management** | Sensitive config excluded from version control |

---

## Publishing to GitHub

1. **Create a new repository** on [GitHub](https://github.com/new)
   - Name it `JobApplicationTracker`
   - Do **not** initialize with README (you already have one)

2. **Initialize and push:**

```bash
git init
git add .
git commit -m "Initial commit: Job Application Tracker"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/JobApplicationTracker.git
git push -u origin main
```

3. **Verify secrets are not committed:**
   - `appsettings.json` and `appsettings.Development.json` are in `.gitignore`
   - Only `appsettings.example.json` (with placeholder values) is committed

---

## Troubleshooting

### Application won't start
- Ensure .NET 8 SDK is installed: `dotnet --version`
- Run `dotnet restore` to restore packages

### Database connection fails
- Verify connection string in `appsettings.json`
- Ensure SQL Server is accessible from your machine
- Check that the `JobApplications` table exists (run the SQL script)

### Chat assistant not responding
- Verify OpenAI API key in `appsettings.json`
- Check that you have API credits available
- Look for errors in the browser console (F12)

---

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## License

This project is open source and available under the [MIT License](LICENSE).

---

## Acknowledgments

- Built with [.NET 8](https://dotnet.microsoft.com/)
- API documentation powered by [Swagger](https://swagger.io/)
- Charts rendered with [Chart.js](https://www.chartjs.org/)
- AI powered by [OpenAI](https://openai.com/)
