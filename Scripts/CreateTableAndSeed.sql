-- Job Application Tracker — create table and sample data
-- Run this script against your SQL Server database (e.g. db_a840f1_aicoretraining)
-- using SSMS, Azure Data Studio, or sqlcmd.

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'JobApplications')
BEGIN
    CREATE TABLE JobApplications (
        Id           INT IDENTITY(1,1) PRIMARY KEY,
        Company      NVARCHAR(200)  NOT NULL,
        Role         NVARCHAR(200)  NOT NULL,
        Status       NVARCHAR(50)   NOT NULL,
        AppliedAt    DATE           NOT NULL,
        Notes        NVARCHAR(MAX)  NULL,
        CreatedAt    DATETIME2      NOT NULL DEFAULT (GETUTCDATE())
    );

    INSERT INTO JobApplications (Company, Role, Status, AppliedAt, Notes) VALUES
    (N'Example Corp',        N'Software Developer',     N'Applied',   '2025-01-15', N'Referred by former colleague.'),
    (N'Tech Co',             N'Backend Engineer',       N'Interview',  '2025-01-20', N'Second round scheduled.'),
    (N'StartupXYZ',          N'Full Stack Developer',   N'Offered',     '2025-01-10', N'Waiting on written offer.'),
    (N'BigTech Inc',         N'Frontend Engineer',      N'Rejected',  '2025-01-05', NULL),
    (N'Design Studio',       N'UX Engineer',            N'Applied',   '2025-01-25', N'Portfolio submitted.');

    PRINT 'Table JobApplications created and seeded.';
END
ELSE
BEGIN
    PRINT 'Table JobApplications already exists.';
END
