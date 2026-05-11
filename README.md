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
   
   *Important:* If you change this key, you must also update the frontend. Open your browser's Developer Tools Console while on the app page and run:
   ```javascript
   localStorage.setItem('apiKey', 'YOUR_NEW_KEY_HERE')
   ```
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

## 🧪 Testing

Run the test suite using Jest:

```bash
npm test
```
