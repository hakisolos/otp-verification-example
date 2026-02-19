# OTP Verification Example

A production-ready One-Time Password (OTP) verification system built with **Express.js**, **PostgreSQL**, and **Bun**. This project demonstrates secure email-based OTP generation, storage, and verification with expiration handling.

---

## Table of Contents

1. [Features](#features)
2. [Prerequisites](#prerequisites)
3. [Installation](#installation)
   - [Bun Installation](#bun-installation)
   - [Project Setup](#project-setup)
   - [Database Setup](#database-setup)
4. [Project Structure](#project-structure)
5. [Configuration](#configuration)
6. [Usage](#usage)
   - [Running the Server](#running-the-server)
   - [API Endpoints](#api-endpoints)
   - [Request Examples](#request-examples)
7. [Environment Variables](#environment-variables)
8. [Database Schema](#database-schema)
9. [How It Works](#how-it-works)
10. [Error Handling](#error-handling)
11. [Security Considerations](#security-considerations)
12. [Troubleshooting](#troubleshooting)

---

## Features

✅ **OTP Generation** - Generate random 4-digit OTP codes  
✅ **Email-based Verification** - Store and verify OTP against email addresses  
✅ **Expiration Handling** - OTP codes expire after 5 minutes  
✅ **Database Persistence** - PostgreSQL for reliable data storage  
✅ **RESTful API** - Easy-to-use endpoints for integration  
✅ **Type-Safe** - Full TypeScript support  
✅ **Fast Runtime** - Powered by Bun runtime  

---

## Prerequisites

Before you begin, ensure you have:

- **Node.js/Bun** - For running JavaScript/TypeScript
- **PostgreSQL** - Version 12 or higher
- **Git** - For version control (optional)
- **cURL, Postman, or VS Code REST Client** - For testing API endpoints

---

## Installation

### Bun Installation

Bun is a modern JavaScript runtime that's significantly faster than Node.js. Choose your operating system:

#### Windows

**Option 1: Using PowerShell (Recommended)**

```powershell
powershell -c "curl https://bun.sh/install.ps1|iex"
```

**Option 2: Using Windows Package Manager**

```cmd
winget install oven-sh.bun
```

**Option 3: Manual Installation**

1. Download the Windows installer from [bun.sh](https://bun.sh)
2. Run the installer and follow the prompts
3. Restart your terminal

Verify installation:
```powershell
bun --version
```

#### macOS

**Option 1: Using Homebrew (Recommended)**

```bash
brew install bun
```

**Option 2: Using cURL**

```bash
curl -fsSL https://bun.sh/install | bash
```

Verify installation:
```bash
bun --version
```

#### Linux (Ubuntu/Debian)

```bash
curl -fsSL https://bun.sh/install | bash
```

Or using apt:
```bash
apt-get update
apt-get install bun
```

Verify installation:
```bash
bun --version
```

#### Linux (Fedora/RHEL)

```bash
dnf install bun
```

or

```bash
curl -fsSL https://bun.sh/install | bash
```

---

### Project Setup

1. **Clone the repository** (if applicable):
```bash
git clone <repository-url>
cd otp-verification-example
```

Or navigate to the project directory if you already have it.

2. **Install dependencies**:
```bash
bun install
```

This installs:
- `express` - Web framework
- `pg` - PostgreSQL client
- Dev dependencies for type checking

3. **Verify all dependencies are installed**:
```bash
bun ls
```

---

### Database Setup

#### Step 1: Install PostgreSQL

**Windows:**
- Download from [postgresql.org](https://www.postgresql.org/download/windows/)
- Run installer and follow setup wizard
- Note the password you set for `postgres` user

**macOS:**
```bash
brew install postgresql@15
brew services start postgresql@15
```

**Linux (Ubuntu):**
```bash
sudo apt-get install postgresql postgresql-contrib
sudo service postgresql start
```

#### Step 2: Create Database and User

Open PostgreSQL command line:

```bash
psql -U postgres
```

Then execute:

```sql
-- Create database
CREATE DATABASE otp_verification;

-- Create user (optional, for better security)
CREATE USER otp_user WITH PASSWORD 'your_secure_password';

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE otp_verification TO otp_user;

-- Connect to the database
\c otp_verification

-- Create the OTP table
CREATE TABLE otp (
    email VARCHAR(50) PRIMARY KEY,
    code INTEGER,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Create index for faster queries
CREATE INDEX idx_otp_email ON otp(email);
CREATE INDEX idx_otp_created_at ON otp(created_at);
```

Exit PostgreSQL:
```sql
\q
```

#### Step 3: Verify Table Creation

```bash
psql -U postgres -d otp_verification -c "SELECT * FROM otp;"
```

---

## Project Structure

```
otp-verification-example/
├── index.ts                 # Main application entry point
├── package.json             # Project metadata and dependencies
├── tsconfig.json            # TypeScript configuration
├── README.md                # This documentation
├── src/
│   ├── db.ts               # Database connection module
│   ├── utils.ts            # Utility functions (OTP generation)
│   └── queries/
│       └── index.sql       # SQL schema and sample queries
└── test/
    └── index.http          # HTTP request examples
```

### File Descriptions

| File | Purpose |
|------|---------|
| `index.ts` | Express server setup and API route handlers |
| `src/db.ts` | PostgreSQL connection pool configuration |
| `src/utils.ts` | Helper functions for OTP generation |
| `src/queries/index.sql` | Database schema and reference queries |
| `test/index.http` | REST Client test file for VS Code |

---

## Configuration

### Environment Variables

Create a `.env` file in the project root:

```env
# PostgreSQL connection string
CSTRING=postgresql://otp_user:your_secure_password@localhost:5432/otp_verification

# Server port (optional, defaults to 3000)
PORT=3000

# Node environment
NODE_ENV=development
```

#### Connection String Format

```
postgresql://[user]:[password]@[host]:[port]/[database]
```

**Example variations:**

```env
# Local PostgreSQL without password
CSTRING=postgresql://postgres@localhost:5432/otp_verification

# Local with password
CSTRING=postgresql://otp_user:mypassword@localhost:5432/otp_verification

# Remote database
CSTRING=postgresql://user:pass@db.example.com:5432/otp_verification

# Using localhost IP
CSTRING=postgresql://postgres:password@127.0.0.1:5432/otp_verification
```

---

## Usage

### Running the Server

Start the development server:

```bash
bun run index.ts
```

Or use the npm script:

```bash
bun run start
```

You should see:
```
api running
DATABASE CONNECTED
```

The server will run on `http://localhost:3000` by default.

---

### API Endpoints

#### 1. Health Check

**Endpoint:** `GET /`

**Description:** Check if the API is running

**cURL:**
```bash
curl http://localhost:3000/
```

**Response:**
```json
{
  "message": "api running"
}
```

---

#### 2. Generate OTP

**Endpoint:** `POST /otp/generate`

**Description:** Generate and store a new OTP for an email address

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

**cURL:**
```bash
curl -X POST http://localhost:3000/otp/generate \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com"}'
```

**Success Response (200):**
```json
{
  "message": "otp generated",
  "data": 5234
}
```

**Error Response (400):**
```json
{
  "error": "bad request, 'email' required"
}
```

**What happens:**
1. Generates a random 4-digit OTP (1000-9999)
2. Deletes any existing OTP for that email
3. Inserts new OTP with current timestamp
4. Returns the generated code

---

#### 3. Verify OTP

**Endpoint:** `POST /otp/verify`

**Description:** Verify an OTP code for an email address

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "code": 5234
}
```

**cURL:**
```bash
curl -X POST http://localhost:3000/otp/verify \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","code":5234}'
```

**Success Response (200):**
```json
{
  "message": "otp verified"
}
```

**Expired Response:**
```json
{
  "message": "otp expired"
}
```

**Invalid Response:**
```json
{
  "message": "invalid code"
}
```

**Missing Data Response:**
```json
{
  "error": "otp code missing"
}
```

**What happens:**
1. Retrieves the latest OTP for the email
2. Checks if OTP exists
3. Validates OTP hasn't expired (5-minute window)
4. Compares provided code with stored code
5. Deletes OTP from database on successful verification

---

### Request Examples

#### Using cURL

```bash
# Generate OTP
curl -X POST http://localhost:3000/otp/generate \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com"}'

# Verify OTP (replace 5234 with actual OTP from response)
curl -X POST http://localhost:3000/otp/verify \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","code":5234}'
```

#### Using Postman

1. **Create new collection** → "OTP Verification"

2. **Create POST request:**
   - Name: "Generate OTP"
   - URL: `http://localhost:3000/otp/generate`
   - Body (JSON):
     ```json
     {
       "email": "test@example.com"
     }
     ```

3. **Create another POST request:**
   - Name: "Verify OTP"
   - URL: `http://localhost:3000/otp/verify`
   - Body (JSON):
     ```json
     {
       "email": "test@example.com",
       "code": 5234
     }
     ```

4. Click Send to test

#### Using VS Code REST Client

The project includes test examples in `test/index.http`:

```http
POST http://localhost:3000/otp/generate
Content-Type: application/json

{
    "email": "hakixer@gmail.com"
}

###

POST http://localhost:3000/otp/verify
Content-Type: application/json

{
    "email": "hakixer@gmail.com",
    "code": "3503"
}
```

**To use:**
1. Install "REST Client" extension in VS Code
2. Open `test/index.http`
3. Click "Send Request" links above each request
4. View response in side panel

---

## Environment Variables

All configuration is managed through environment variables:

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `CSTRING` | Yes | None | PostgreSQL connection string |
| `PORT` | No | `3000` | API server port |
| `NODE_ENV` | No | `development` | Environment mode |

### Connection String Examples

```env
# Local development
CSTRING=postgresql://postgres@localhost:5432/otp_verification

# With password
CSTRING=postgresql://otp_user:securepass123@localhost:5432/otp_verification

# Production (remote database)
CSTRING=postgresql://user:password@db.example.com:5432/otp_db

# Using .pgpass for password authentication (Linux/macOS)
CSTRING=postgresql://user@remote-db.com/otp_verification
```

---

## Database Schema

### OTP Table

```sql
CREATE TABLE otp (
    email VARCHAR(50) PRIMARY KEY,
    code INTEGER NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);
```

### Column Details

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `email` | VARCHAR(50) | PRIMARY KEY | User email address (unique identifier) |
| `code` | INTEGER | NOT NULL | OTP code (4-digit number) |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Timestamp when OTP was created |

### Indexes

```sql
-- For faster email lookups
CREATE INDEX idx_otp_email ON otp(email);

-- For cleaning up expired OTPs
CREATE INDEX idx_otp_created_at ON otp(created_at);
```

### Sample Data

```sql
-- View all OTPs
SELECT * FROM otp;

-- Check specific email
SELECT code, created_at FROM otp WHERE email = 'user@example.com';

-- Count waiting OTPs
SELECT COUNT(*) FROM otp;

-- Delete old OTPs (older than 5 minutes)
DELETE FROM otp WHERE created_at < NOW() - INTERVAL '5 minutes';
```

---

## How It Works

### OTP Generation Flow

```
User Request → Generate OTP → Check existing → Delete old → Insert new → Store in DB → Return code
```

**Step-by-step:**

1. User sends email to `/otp/generate`
2. App generates random 4-digit number (1000-9999)
3. Check if OTP already exists for this email
4. Delete any existing OTP for that email
5. Insert new OTP with current timestamp
6. Return generated code to user

### OTP Verification Flow

```
User Request → Fetch OTP → Check existence → Validate expiry → Compare codes → Delete OTP → Return result
```

**Step-by-step:**

1. User sends email + code to `/otp/verify`
2. Retrieve latest OTP for that email from database
3. Check if OTP record exists
4. Calculate time difference: `now - created_at`
5. If > 5 minutes: return "otp expired"
6. If code doesn't match: return "invalid code"
7. If all valid: delete OTP from database & return "otp verified"

### OTP Expiration

- **Expiration time:** 5 minutes (300,000 milliseconds)
- **Check location:** `/otp/verify` endpoint
- **Formula:** `Date.now() - created_at > 5 * 60 * 1000`
- **Cleanup:** Manual via SQL query (no automatic cleanup)

---

## Error Handling

### HTTP Status Codes

All responses return **200 OK** with error messages in JSON body:

| Error | Cause | Solution |
|-------|-------|----------|
| `"bad request, 'email' required"` | No email in request body | Include `email` field |
| `"otp code missing"` | No code in request body | Include `code` field |
| `"email missing"` | No email in request body | Include `email` field |
| `"Invalid OTP"` | Email not found in database | Generate OTP first |
| `"otp expired"` | OTP older than 5 minutes | Generate new OTP |
| `"invalid code"` | Code doesn't match database | Use correct code |

### Retry Logic

```javascript
// Recommended: Implement exponential backoff on client side
async function verifyWithRetry(email, code, maxAttempts = 3) {
  for (let i = 0; i < maxAttempts; i++) {
    try {
      const response = await fetch('http://localhost:3000/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code })
      });
      return await response.json();
    } catch (err) {
      if (i === maxAttempts - 1) throw err;
      await new Promise(r => setTimeout(r, 1000 * Math.pow(2, i)));
    }
  }
}
```

---

## Security Considerations

### Current Implementation

⚠️ **Note:** This is an example project. For production, implement the following:

1. **Input Validation**
   - Validate email format with regex
   - Sanitize inputs to prevent SQL injection
   - Rate limit requests per IP/email

2. **Password Protection**
   - Use `.env` file for credentials (never commit)
   - Add to `.gitignore`
   - Rotate passwords regularly

3. **HTTPS Only**
   - Use HTTPS in production
   - Set Secure cookies flag

4. **OTP Strength**
   - Consider 6-digit codes instead of 4-digit
   - Add rate limiting (max 5 attempts per minute)

5. **Database Security**
   - Use strong PostgreSQL passwords
   - Restrict database access to app server only
   - Enable SSL connections to database
   - Backup database regularly

6. **Production Checklist**

```javascript
// Add these validations in production
const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const logSecurityEvent = (event, metadata) => console.log(`[SECURITY] ${event}`, metadata);

// Rate limiting
import rateLimit from 'express-rate-limit';
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5 // 5 requests per windowMs
});
app.use('/otp/', limiter);
```

---

## Troubleshooting

### Issue: "DATABASE CONNECTED" not printing

**Cause:** Connection string is invalid

**Solution:**
```bash
# Test connection
psql -U postgres -d otp_verification -c "SELECT version();"

# Verify CSTRING in .env
echo $env:CSTRING  # PowerShell
echo $CSTRING      # Bash
```

### Issue: Error "Pool rejected connection"

**Causes:**
1. PostgreSQL service not running
2. Wrong password
3. Database doesn't exist

**Solutions:**

```bash
# Linux/macOS: Check if PostgreSQL is running
sudo service postgresql status
sudo service postgresql start

# Windows: Check service
Get-Service PostgreSQL*

# Verify database exists
psql -U postgres -l

# Test connection directly
psql -U postgres -h localhost -d otp_verification
```

### Issue: Table doesn't exist error

**Solution:** Create table again:

```bash
psql -U postgres -d otp_verification -f src/queries/index.sql
```

### Issue: "ECONNREFUSED 127.0.0.1:5432"

**Meaning:** Cannot connect to PostgreSQL

**Solutions:**
```bash
# Check if PostgreSQL is running
# Windows
Get-Service PostgreSQL*

# macOS
brew services list

# Linux
systemctl status postgresql

# If not running, start it
# Windows
Start-Service PostgreSQL

# macOS
brew services start postgresql

# Linux
sudo systemctl start postgresql
```

### Issue: Port 3000 already in use

**Solution:** Use different port

```bash
# PowerShell
$env:PORT=3001; bun run index.ts

# Bash
PORT=3001 bun run index.ts
```

### Issue: Module not found errors

**Solution:** Reinstall dependencies

```bash
# Remove node_modules
rm -r node_modules      # Linux/macOS
rmdir /s node_modules   # Windows

# Reinstall
bun install
```

### Issue: TypeScript errors in IDE

**Solution:** Reload VS Code

```bash
# Restart TypeScript server: Ctrl+Shift+P → "TypeScript: Restart TS Server"
```

---

## Performance Tips

1. **Connection Pooling:** Already configured in `src/db.ts`
2. **Database Indexes:** Create indexes on frequently queried columns
3. **Query Optimization:** Verify queries use indexes
4. **Compression:** Enable gzip in Express middleware

```typescript
import compression from 'compression';
app.use(compression());
```

5. **Load Testing:**

```bash
# Install Apache Bench
# macOS: brew install httpd
# Linux: sudo apt-get install apache2-utils
# Windows: Download from apachelounge.com

# Run load test
ab -n 1000 -c 10 http://localhost:3000/
```

---

## Deployment

### Docker Setup

```dockerfile
# Dockerfile
FROM oven/bun:slim

WORKDIR /app
COPY package.json .
RUN bun install

COPY . .
EXPOSE 3000

CMD ["bun", "run", "index.ts"]
```

Build and run:
```bash
docker build -t otp-api .
docker run -p 3000:3000 --env-file .env otp-api
```

### Heroku Deployment

```bash
# Create Heroku app
heroku create otp-verification-api

# Set environment variables
heroku config:set CSTRING=postgresql://...

# Deploy
git push heroku main
```

---

## Additional Resources

- [Bun Documentation](https://bun.sh)
- [Express.js Guide](https://expressjs.com)
- [PostgreSQL Manual](https://www.postgresql.org/docs)
- [Node PostgreSQL](https://node-postgres.com)
- [OTP Best Practices](https://tools.ietf.org/html/rfc4226)

---

## License

MIT License - Feel free to use this project for learning and development.

---

## Support

For issues or questions:
1. Check [Troubleshooting](#troubleshooting) section
2. Review error logs in console
3. Check database connection
4. Verify all environment variables are set
