#!/usr/bin/env node

/**
 * MCP Server for Main Database (DATABASE_URL)
 * Main application database on Main PostgreSQL service
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { Pool } from "pg";
import * as dotenv from "dotenv";

// Load environment variables
dotenv.config({ path: '../.env.local', quiet: true } as any);
dotenv.config({ quiet: true } as any);

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error("DATABASE_URL environment variable is required");
  process.exit(1);
}

// Main uses self-signed certificates, disable TLS verification
process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

// Create PostgreSQL connection pool
// Main has sslmode=require, so SSL is needed but with self-signed cert handling
const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: DATABASE_URL.includes("sslmode=require") 
    ? { rejectUnauthorized: false } 
    : undefined,
  max: 5,
});

const server = new Server(
  {
    name: "Main-db-mcp",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
      resources: {},
    },
  }
);

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "execute_query",
        description: "Execute a SQL query on the Main database",
        inputSchema: {
          type: "object",
          properties: {
            query: {
              type: "string",
              description: "The SQL query to execute",
            },
            params: {
              type: "array",
              description: "Query parameters (optional)",
              items: { type: "string" },
            },
          },
          required: ["query"],
        },
      },
      {
        name: "list_tables",
        description: "List all tables in the Main database",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
      {
        name: "describe_table",
        description: "Get schema information for a specific table",
        inputSchema: {
          type: "object",
          properties: {
            tableName: {
              type: "string",
              description: "Name of the table to describe",
            },
          },
          required: ["tableName"],
        },
      },
      {
        name: "create_table",
        description: "Create a new table in the Main database",
        inputSchema: {
          type: "object",
          properties: {
            tableName: {
              type: "string",
              description: "Name of the table to create",
            },
            columns: {
              type: "array",
              description: "Array of column definitions",
              items: {
                type: "object",
                properties: {
                  name: { type: "string", description: "Column name" },
                  type: { type: "string", description: "Column data type (e.g., VARCHAR(255), INTEGER, TIMESTAMP)" },
                  nullable: { type: "boolean", description: "Whether column can be null", default: true },
                  defaultValue: { type: "string", description: "Default value for the column (optional)" },
                  primaryKey: { type: "boolean", description: "Whether this is a primary key", default: false },
                  unique: { type: "boolean", description: "Whether this column should be unique", default: false }
                },
                required: ["name", "type"]
              }
            },
          },
          required: ["tableName", "columns"],
        },
      },
      {
        name: "add_column",
        description: "Add a new column to an existing table",
        inputSchema: {
          type: "object",
          properties: {
            tableName: {
              type: "string",
              description: "Name of the table to modify",
            },
            columnName: {
              type: "string",
              description: "Name of the new column",
            },
            columnType: {
              type: "string",
              description: "Data type of the new column (e.g., VARCHAR(255), INTEGER, TIMESTAMP)",
            },
            nullable: {
              type: "boolean",
              description: "Whether the column can be null",
              default: true,
            },
            defaultValue: {
              type: "string",
              description: "Default value for the column (optional)",
            },
          },
          required: ["tableName", "columnName", "columnType"],
        },
      },
    ],
  };
});

// List available resources
server.setRequestHandler(ListResourcesRequestSchema, async () => {
  try {
    const result = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `);
    
    return {
      resources: result.rows.map((row) => ({
        uri: `Main://table/${row.table_name}`,
        name: row.table_name,
        description: `Table: ${row.table_name}`,
        mimeType: "application/json",
      })),
    };
  } catch (error) {
    return {
      resources: [],
    };
  }
});

// Read resource (table schema)
server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const tableName = request.params.uri.replace("Main://table/", "");
  
  try {
    const columnsResult = await pool.query(`
      SELECT 
        column_name,
        data_type,
        is_nullable,
        column_default
      FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = $1
      ORDER BY ordinal_position
    `, [tableName]);

    return {
      contents: [
        {
          uri: request.params.uri,
          mimeType: "application/json",
          text: JSON.stringify({
            table: tableName,
            columns: columnsResult.rows,
          }, null, 2),
        },
      ],
    };
  } catch (error) {
    throw new Error(`Failed to read table schema: ${error instanceof Error ? error.message : String(error)}`);
  }
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case "execute_query": {
        const { query, params = [] } = args as { query: string; params?: string[] };
        
        if (!query) {
          throw new Error("Query is required");
        }

        // Safety check: prevent destructive operations (but allow CREATE TABLE and ALTER TABLE ADD COLUMN)
        const lowerQuery = query.toLowerCase().trim();
        if (
          lowerQuery.startsWith("drop") ||
          lowerQuery.startsWith("delete from") ||
          lowerQuery.startsWith("truncate") ||
          (lowerQuery.startsWith("alter table") && !lowerQuery.includes("add column"))
        ) {
          throw new Error("Destructive operations are not allowed through MCP. Only CREATE TABLE and ALTER TABLE ADD COLUMN are permitted.");
        }

        const result = await pool.query(query, params);
        
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                rows: result.rows,
                rowCount: result.rowCount,
                fields: result.fields.map((f) => ({
                  name: f.name,
                  dataTypeID: f.dataTypeID,
                })),
              }, null, 2),
            },
          ],
        };
      }

      case "list_tables": {
        const result = await pool.query(`
          SELECT 
            table_name,
            table_type
          FROM information_schema.tables
          WHERE table_schema = 'public'
          ORDER BY table_name
        `);
        
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result.rows, null, 2),
            },
          ],
        };
      }

      case "describe_table": {
        const { tableName } = args as { tableName: string };
        
        if (!tableName) {
          throw new Error("tableName is required");
        }

        const columnsResult = await pool.query(`
          SELECT 
            column_name,
            data_type,
            character_maximum_length,
            is_nullable,
            column_default,
            ordinal_position
          FROM information_schema.columns
          WHERE table_schema = 'public' AND table_name = $1
          ORDER BY ordinal_position
        `, [tableName]);

        const constraintsResult = await pool.query(`
          SELECT
            tc.constraint_name,
            tc.constraint_type,
            kcu.column_name
          FROM information_schema.table_constraints AS tc
          JOIN information_schema.key_column_usage AS kcu
            ON tc.constraint_name = kcu.constraint_name
          WHERE tc.table_schema = 'public' AND tc.table_name = $1
        `, [tableName]);

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                table: tableName,
                columns: columnsResult.rows,
                constraints: constraintsResult.rows,
              }, null, 2),
            },
          ],
        };
      }

      case "create_table": {
        const { tableName, columns } = args as { 
          tableName: string; 
          columns: Array<{
            name: string;
            type: string;
            nullable?: boolean;
            defaultValue?: string;
            primaryKey?: boolean;
            unique?: boolean;
          }>;
        };
        
        if (!tableName || !columns || columns.length === 0) {
          throw new Error("tableName and columns are required");
        }

        // Build column definitions
        const columnDefs = columns.map(col => {
          let def = `"${col.name}" ${col.type}`;
          
          if (col.primaryKey) {
            def += " PRIMARY KEY";
          } else if (col.nullable === false) {
            def += " NOT NULL";
          }
          
          if (col.unique && !col.primaryKey) {
            def += " UNIQUE";
          }
          
          if (col.defaultValue) {
            def += ` DEFAULT ${col.defaultValue}`;
          }
          
          return def;
        });

        const createQuery = `CREATE TABLE "${tableName}" (${columnDefs.join(", ")})`;
        
        const result = await pool.query(createQuery);
        
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                success: true,
                message: `Table "${tableName}" created successfully`,
                query: createQuery,
              }, null, 2),
            },
          ],
        };
      }

      case "add_column": {
        const { tableName, columnName, columnType, nullable = true, defaultValue } = args as {
          tableName: string;
          columnName: string;
          columnType: string;
          nullable?: boolean;
          defaultValue?: string;
        };
        
        if (!tableName || !columnName || !columnType) {
          throw new Error("tableName, columnName, and columnType are required");
        }

        let alterQuery = `ALTER TABLE "${tableName}" ADD COLUMN "${columnName}" ${columnType}`;
        
        if (!nullable) {
          alterQuery += " NOT NULL";
        }
        
        if (defaultValue) {
          alterQuery += ` DEFAULT ${defaultValue}`;
        }
        
        const result = await pool.query(alterQuery);
        
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                success: true,
                message: `Column "${columnName}" added to table "${tableName}" successfully`,
                query: alterQuery,
              }, null, 2),
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return {
      content: [
        {
          type: "text",
          text: `Error: ${error instanceof Error ? error.message : String(error)}`,
        },
      ],
      isError: true,
    };
  }
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Main DB MCP server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error in Main DB MCP server:", error);
  process.exit(1);
});

