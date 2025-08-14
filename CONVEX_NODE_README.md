# Convex n8n Node

A complete n8n custom node for Convex database integration that allows users to interact with Convex databases through n8n workflows.

## Features

- **Query Support**: Read data from your Convex database
- **Mutation Support**: Write and modify data in your Convex database  
- **Action Support**: Call external APIs and services through Convex actions
- **Built-in Operations**: Pre-configured CRUD operations for common tasks
- **Custom Functions**: Execute any custom Convex function
- **Authentication**: Support for both public and authenticated functions
- **Error Handling**: Comprehensive error handling with retry logic
- **Type Safety**: Full TypeScript implementation with proper types

## Installation

1. Add the Convex dependency to your project:
   ```bash
   npm install convex
   ```

2. Build the project:
   ```bash
   npm run build
   ```

## Configuration

### Credentials Setup

1. Create new Convex API credentials in n8n:
   - **Deployment URL**: Your Convex deployment URL (e.g., `https://your-deployment.convex.cloud`)
   - **Auth Token**: Optional JWT token for authenticated functions (leave empty for public functions)

### Node Configuration

The Convex node supports three main resources:

#### 1. Query Operations
- **Get Document**: Retrieve a single document by ID
- **List Documents**: List documents from a table with optional filtering
- **Custom Query**: Execute any custom query function

#### 2. Mutation Operations  
- **Insert**: Insert a new document into a table
- **Update**: Update an existing document by ID
- **Delete**: Delete a document by ID
- **Custom Mutation**: Execute any custom mutation function

#### 3. Action Operations
- **Custom Action**: Execute any custom action function

## Usage Examples

### Query Example - List Tasks
```json
{
  "resource": "query",
  "operation": "customQuery",
  "functionName": "api.tasks.list",
  "arguments": "{\"status\": \"completed\"}"
}
```

### Mutation Example - Insert Task
```json
{
  "resource": "mutation", 
  "operation": "insert",
  "tableName": "tasks",
  "documentData": "{\"text\": \"New task\", \"completed\": false}"
}
```

### Action Example - Send Email
```json
{
  "resource": "action",
  "operation": "customAction", 
  "functionName": "api.notifications.sendEmail",
  "arguments": "{\"to\": \"user@example.com\", \"subject\": \"Hello\"}"
}
```

## Advanced Features

### Retry Logic
The node includes built-in retry logic with exponential backoff for handling transient failures:
- Configurable retry count (default: 3)
- Exponential backoff delay
- Automatic retry on network errors

### Timeout Configuration
- Configurable request timeout (default: 30 seconds)
- Prevents hanging requests

### Error Handling
- Comprehensive error messages
- Support for n8n's continue-on-fail functionality
- Proper error context for debugging

## Built-in Function Patterns

The node assumes standard Convex function patterns:

- **Queries**: `api.{tableName}.{operation}` (e.g., `api.tasks.list`)
- **Mutations**: `api.{tableName}.{operation}` (e.g., `api.tasks.insert`) 
- **Actions**: Custom naming (e.g., `api.notifications.sendEmail`)

## Authentication

### Public Functions
Leave the Auth Token empty in credentials to call public Convex functions.

### Authenticated Functions  
Provide a JWT token in the Auth Token field to call authenticated functions. The token will be sent as a Bearer token in the Authorization header.

## Error Scenarios

The node handles various error scenarios gracefully:

- **Network connectivity issues**
- **Invalid credentials**
- **Function not found errors**
- **Transaction failures** 
- **Invalid arguments**
- **Rate limiting**

## Development

### File Structure
```
credentials/
  ConvexApi.credentials.ts    # Authentication credentials
nodes/
  Convex/
    Convex.node.ts           # Main node implementation
    convex.svg               # Node icon
```

### Key Implementation Details

- Uses n8n's standard patterns for node development
- Implements `INodeType` interface with comprehensive configuration
- Supports dynamic function names and JSON arguments
- Includes credential testing functionality
- Proper TypeScript typing throughout

### Testing Credentials

The credentials include a test function that validates:
- Deployment URL accessibility
- Basic API connectivity
- Proper response format

## Troubleshooting

### Common Issues

1. **Invalid deployment URL**: Ensure the URL is correct and accessible
2. **Authentication failures**: Verify the JWT token is valid and not expired
3. **Function not found**: Check that the function name matches your Convex schema
4. **Invalid JSON arguments**: Ensure arguments are valid JSON format

### Debug Tips

- Use the node's error output for detailed error messages
- Enable continue-on-fail to see partial results
- Check Convex dashboard for function logs
- Verify function arguments match expected schema

## Contributing

When extending this node:

1. Follow n8n's coding standards and patterns
2. Add comprehensive TypeScript types
3. Include proper error handling
4. Test with various Convex function patterns
5. Update documentation for new features

## License

This implementation follows the same license as the n8n-nodes-starter template.