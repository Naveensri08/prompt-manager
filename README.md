# Prompt Manager

A personal, mobile-first, full-stack Prompt & Context Management Tool designed to help you organize, version, and utilize your LLM prompts effectively.

## 🚀 Features

- **Prompt Management:** Full CRUD operations for creating, editing, and managing your prompts.
- **Versioning:** Tracks changes to your prompts, allowing you to maintain a history of prompt iterations.
- **Organization:** Categorize and tag your prompts for easy retrieval.
- **Search:** Built-in search functionality to quickly find the right prompt.
- **Quick Copy:** One-click copy to clipboard for seamless workflow integration.
- **Web Extension:** A dedicated Chrome/Edge extension to inject prompts directly into ChatGPT, Claude, and Gemini.

## 🛠 Tech Stack

- **Frontend:** Vanilla HTML, CSS, JavaScript (Mobile-first design)
- **Backend:** Node.js, Express.js
- **Database:** SQLite3 (via `better-sqlite3`)
- **Security & Validation:** `helmet`, `express-rate-limit`, `zod`
- **Infrastructure:** Docker, Docker Compose, Nginx (Reverse Proxy)

## 📦 Project Structure

```text
├── extension/           # Chrome/Edge Web Extension source
├── nginx/               # Nginx reverse proxy configuration
├── public/              # Static frontend assets (CSS, JS)
├── src/                 # Backend Node.js source code
│   ├── controllers/     # Route handlers
│   ├── db/              # Database schema, migrations, and seed scripts
│   ├── middleware/      # Express middleware (error handling, etc.)
│   ├── routes/          # API route definitions
│   ├── utils/           # Helper functions
│   └── validators/      # Zod validation schemas
├── views/               # HTML templates
├── docker-compose.yml   # Docker compose configuration
├── Dockerfile           # Dockerfile for Node.js backend
└── package.json         # Project dependencies and scripts
```

## 💻 Local Development

### Prerequisites

- Node.js (v18+)
- npm
- Docker & Docker Compose (Optional, for containerized deployment)

### Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Environment Setup:**
   Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

   **About the `API_KEY`:**
   The `.env` file contains an `API_KEY` variable that acts as a simple password to protect your backend API from unauthorized access. By default, it is set to `your_super_secret_api_key_here`, and the frontend is configured to automatically use this default value. 

   If you wish to secure your application, change the `API_KEY` in your `.env` file to a random string (e.g., generate one by running `openssl rand -hex 32` in your terminal). 
   
   *Important:* If you change this key, you must also update the frontend:
   1. Open the application in your browser (e.g., `http://localhost:3000`).
   2. Open the browser developer console:
      - **macOS:** Press `Cmd + Option + J` (or right-click anywhere, select **Inspect**, and click the **Console** tab).
      - **Windows/Linux:** Press `Ctrl + Shift + J` or `F12`.
   3. Paste and run the following command (replace `'YOUR_NEW_KEY_HERE'` with your actual API key):
      ```javascript
      localStorage.setItem('apiKey', 'YOUR_NEW_KEY_HERE')
      ```
   4. Refresh the page (`Cmd + R` or `Ctrl + R`) to load prompts and categories.

3. **Database Setup:**
   Run the migration to create the necessary tables, and optionally seed it with initial data:
   ```bash
   npm run migrate
   npm run seed
   ```

### Running the App

**Development Mode (with auto-reload):**
```bash
npm run dev
```

**Production Mode:**
```bash
npm start
```

### Docker Deployment

To run the application using Docker and Nginx:

```bash
docker-compose up -d --build
```
This will start both the Node.js backend and the Nginx reverse proxy.

## 🤖 Model Context Protocol (MCP)

This application includes a built-in MCP server, allowing AI agents (like Claude Desktop) to interact with your prompt library directly.

### Available Tools

- `list_prompts`: List all available prompts (with optional category filter).
- `get_prompt`: Retrieve the full content of a prompt by ID or Title.
- `search_prompts`: Search your library using keywords.

### Configuration (Claude Desktop)

Add the following to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "prompt-manager": {
      "command": "node",
      "args": ["/<path_to_project>/prompt-manager/src/mcp-server.js"]
    }
  }
}
```

## 🧪 Testing

Run the test suite using Jest:

```bash
npm test
```
