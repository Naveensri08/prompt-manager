#!/usr/bin/env node
const { Server } = require("@modelcontextprotocol/sdk/server/index.js");
const { StdioServerTransport } = require("@modelcontextprotocol/sdk/server/stdio.js");
const {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} = require("@modelcontextprotocol/sdk/types.js");
const db = require("./db/index.js");
const path = require("path");

// Initialize MCP Server
const server = new Server(
  {
    name: "prompt-manager",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Define available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "list_prompts",
        description: "List all prompts available in the manager",
        inputSchema: {
          type: "object",
          properties: {
            category: { type: "string", description: "Optional category to filter by" }
          }
        },
      },
      {
        name: "get_prompt",
        description: "Get the full content of a specific prompt",
        inputSchema: {
          type: "object",
          properties: {
            id: { type: "integer", description: "The ID of the prompt" },
            title: { type: "string", description: "The title of the prompt" }
          }
        },
      },
      {
        name: "search_prompts",
        description: "Search for prompts by keyword",
        inputSchema: {
          type: "object",
          properties: {
            query: { type: "string", description: "Search query" }
          },
          required: ["query"]
        },
      }
    ],
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case "list_prompts": {
        let query = "SELECT id, title, type FROM prompts";
        const params = [];
        if (args?.category) {
          query += " WHERE category_id = (SELECT id FROM categories WHERE name = ?)";
          params.push(args.category);
        }
        const prompts = db.prepare(query).all(...params);
        return {
          content: [{ type: "text", text: JSON.stringify(prompts, null, 2) }],
        };
      }

      case "get_prompt": {
        let prompt;
        if (args?.id) {
          prompt = db.prepare("SELECT * FROM prompts WHERE id = ?").get(args.id);
        } else if (args?.title) {
          prompt = db.prepare("SELECT * FROM prompts WHERE title = ?").get(args.title);
        }

        if (!prompt) {
          return {
            content: [{ type: "text", text: "Prompt not found." }],
            isError: true,
          };
        }
        return {
          content: [{ type: "text", text: JSON.stringify(prompt, null, 2) }],
        };
      }

      case "search_prompts": {
        // Use FTS if available, or simple LIKE
        const query = `
          SELECT p.id, p.title, p.body 
          FROM prompts p
          WHERE p.title LIKE ? OR p.body LIKE ?
        `;
        const searchStr = `%${args.query}%`;
        const results = db.prepare(query).all(searchStr, searchStr);
        return {
          content: [{ type: "text", text: JSON.stringify(results, null, 2) }],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return {
      content: [{ type: "text", text: `Error: ${error.message}` }],
      isError: true,
    };
  }
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Prompt Manager MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error in main():", error);
  process.exit(1);
});
