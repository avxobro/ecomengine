# MCP Servers for British Property UK Databases

This directory contains two Model Context Protocol (MCP) servers for connecting to the project's databases:

1. **Railway DB MCP** - Main application database (`DATABASE_URL`)
2. **OVH DB MCP** - Sold property prices database (`SOLD_DB_URL`)

## Installation

1. Install dependencies in the `mcp-servers` directory:

```bash
cd mcp-servers
npm install
```

2. Ensure your `.env` file (in the project root) contains the database connection strings:

```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@shortline.proxy.rlwy.net:32925/railway?sslmode=require
SOLD_DB_URL=postgresql://postgres:YOUR_PASSWORD@217.182.207.94:5432/postgres?sslmode=disable
```

**⚠️ Security Note**: Never commit your `.env` file or hardcode credentials. Use environment variables or a secure secrets manager.

## Configuration in Cursor

To use these MCP servers in Cursor, add them to your Cursor settings:

### Option 1: Using Cursor Settings UI

1. Open Cursor Settings (File → Preferences → Settings)
2. Search for "MCP" or "Model Context Protocol"
3. Add the following configuration:

```json
{
  "mcpServers": {
    "railway-db": {
      "command": "npx",
      "args": [
        "tsx",
        "mcp-servers/railway-db/index.ts"
      ],
      "env": {
        "DATABASE_URL": "${DATABASE_URL}"
      }
    },
    "ovh-db": {
      "command": "npx",
      "args": [
        "tsx",
        "mcp-servers/ovh-db/index.ts"
      ],
      "env": {
        "SOLD_DB_URL": "${SOLD_DB_URL}"
      }
    }
  }
}
```

### Option 2: Using Cursor Config File

Create or edit `.cursor/mcp.json` in your project root:

```json
{
  "mcpServers": {
    "railway-db": {
      "command": "npx",
      "args": [
        "tsx",
        "mcp-servers/railway-db/index.ts"
      ],
      "env": {
        "DATABASE_URL": "${DATABASE_URL}"
      }
    },
    "ovh-db": {
      "command": "npx",
      "args": [
        "tsx",
        "mcp-servers/ovh-db/index.ts"
      ],
      "env": {
        "SOLD_DB_URL": "${SOLD_DB_URL}"
      }
    }
  }
}
```

### Option 3: Using Global Cursor Settings

On Windows, edit: `%APPDATA%\Cursor\User\globalStorage\saoudrizwan.claude-dev\settings\cline_mcp_settings.json`

On macOS: `~/Library/Application Support/Cursor/User/globalStorage/saoudrizwan.claude-dev/settings/cline_mcp_settings.json`

On Linux: `~/.config/Cursor/User/globalStorage/saoudrizwan.claude-dev/settings/cline_mcp_settings.json`

## Available Tools

Both MCP servers provide the following tools:

### `execute_query`
Execute a SQL query on the database. Most destructive operations (DROP, DELETE, TRUNCATE) are blocked for safety. CREATE TABLE and ALTER TABLE ADD COLUMN are allowed.

**Parameters:**
- `query` (string, required): The SQL query to execute
- `params` (array, optional): Query parameters

**Example:**
```json
{
  "query": "SELECT * FROM users LIMIT 10",
  "params": []
}
```

### `list_tables`
List all tables in the database.

**Parameters:** None

### `describe_table`
Get detailed schema information for a specific table.

**Parameters:**
- `tableName` (string, required): Name of the table to describe

**Example:**
```json
{
  "tableName": "users"
}
```

### `create_table`
Create a new table in the database.

**Parameters:**
- `tableName` (string, required): Name of the table to create
- `columns` (array, required): Array of column definitions

**Column Definition Properties:**
- `name` (string, required): Column name
- `type` (string, required): Column data type (e.g., VARCHAR(255), INTEGER, TIMESTAMP)
- `nullable` (boolean, optional): Whether column can be null (default: true)
- `defaultValue` (string, optional): Default value for the column
- `primaryKey` (boolean, optional): Whether this is a primary key (default: false)
- `unique` (boolean, optional): Whether this column should be unique (default: false)

**Example:**
```json
{
  "tableName": "products",
  "columns": [
    {
      "name": "id",
      "type": "SERIAL",
      "primaryKey": true
    },
    {
      "name": "name",
      "type": "VARCHAR(255)",
      "nullable": false
    },
    {
      "name": "price",
      "type": "DECIMAL(10,2)",
      "nullable": false
    },
    {
      "name": "created_at",
      "type": "TIMESTAMP",
      "defaultValue": "CURRENT_TIMESTAMP"
    }
  ]
}
```

### `add_column`
Add a new column to an existing table.

**Parameters:**
- `tableName` (string, required): Name of the table to modify
- `columnName` (string, required): Name of the new column
- `columnType` (string, required): Data type of the new column
- `nullable` (boolean, optional): Whether the column can be null (default: true)
- `defaultValue` (string, optional): Default value for the column

**Example:**
```json
{
  "tableName": "products",
  "columnName": "description",
  "columnType": "TEXT",
  "nullable": true
}
```

## Available Resources

Both servers expose database tables as resources:

- Railway DB: `railway://table/{table_name}`
- OVH DB: `ovh://table/{table_name}`

## Testing

You can test the MCP servers manually:

```bash
# Test Railway DB server
cd mcp-servers
npm run railway-db

# Test OVH DB server
npm run ovh-db
```

## Security Notes

- Database credentials are stored in environment variables
- Most destructive SQL operations (DROP, DELETE, TRUNCATE) are blocked by default
- CREATE TABLE and ALTER TABLE ADD COLUMN operations are allowed for schema management
- SSL connections are configured based on the connection string
- Consider using environment variable references in production instead of hardcoded credentials
- Table and column names are properly quoted to prevent SQL injection

## Troubleshooting

1. **Server not starting**: Check that `tsx` is installed globally or use `npx tsx`
2. **Connection errors**: Verify database URLs and network connectivity
3. **Permission errors**: Ensure the database user has appropriate permissions
4. **SSL errors**: Check SSL mode settings in connection strings

