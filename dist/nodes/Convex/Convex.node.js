"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Convex = void 0;
const n8n_workflow_1 = require("n8n-workflow");
class Convex {
    constructor() {
        this.description = {
            displayName: 'Convex',
            name: 'convex',
            icon: 'file:convex.svg',
            group: ['database'],
            version: 1,
            subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
            description: 'Interact with Convex database',
            defaults: {
                name: 'Convex',
            },
            inputs: ["main"],
            outputs: ["main"],
            credentials: [
                {
                    name: 'convexApi',
                    required: true,
                    testedBy: 'convexApiTest',
                },
            ],
            requestDefaults: {
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                },
            },
            properties: [
                {
                    displayName: 'Resource',
                    name: 'resource',
                    type: 'options',
                    noDataExpression: true,
                    options: [
                        {
                            name: 'Query',
                            value: 'query',
                            description: 'Read data from the database',
                        },
                        {
                            name: 'Mutation',
                            value: 'mutation',
                            description: 'Write or modify data in the database',
                        },
                        {
                            name: 'Action',
                            value: 'action',
                            description: 'Call external APIs and services',
                        },
                    ],
                    default: 'query',
                },
                {
                    displayName: 'Operation',
                    name: 'operation',
                    type: 'options',
                    noDataExpression: true,
                    displayOptions: {
                        show: {
                            resource: ['query'],
                        },
                    },
                    options: [
                        {
                            name: 'Get Document',
                            value: 'get',
                            description: 'Get a single document by ID',
                            action: 'Get a document',
                        },
                        {
                            name: 'List Documents',
                            value: 'list',
                            description: 'List documents from a table',
                            action: 'List documents',
                        },
                        {
                            name: 'Custom Query',
                            value: 'customQuery',
                            description: 'Execute a custom query function',
                            action: 'Execute custom query',
                        },
                    ],
                    default: 'customQuery',
                },
                {
                    displayName: 'Operation',
                    name: 'operation',
                    type: 'options',
                    noDataExpression: true,
                    displayOptions: {
                        show: {
                            resource: ['mutation'],
                        },
                    },
                    options: [
                        {
                            name: 'Insert',
                            value: 'insert',
                            description: 'Insert a new document',
                            action: 'Insert a document',
                        },
                        {
                            name: 'Update',
                            value: 'update',
                            description: 'Update an existing document',
                            action: 'Update a document',
                        },
                        {
                            name: 'Delete',
                            value: 'delete',
                            description: 'Delete a document',
                            action: 'Delete a document',
                        },
                        {
                            name: 'Custom Mutation',
                            value: 'customMutation',
                            description: 'Execute a custom mutation function',
                            action: 'Execute custom mutation',
                        },
                    ],
                    default: 'customMutation',
                },
                {
                    displayName: 'Operation',
                    name: 'operation',
                    type: 'options',
                    noDataExpression: true,
                    displayOptions: {
                        show: {
                            resource: ['action'],
                        },
                    },
                    options: [
                        {
                            name: 'Custom Action',
                            value: 'customAction',
                            description: 'Execute a custom action function',
                            action: 'Execute custom action',
                        },
                    ],
                    default: 'customAction',
                },
                {
                    displayName: 'Function Name',
                    name: 'functionName',
                    type: 'string',
                    displayOptions: {
                        show: {
                            operation: ['customQuery', 'customMutation', 'customAction'],
                        },
                    },
                    default: '',
                    placeholder: 'api.tasks.list',
                    description: 'The name of the Convex function to call (e.g., "api.tasks.list")',
                    required: true,
                },
                {
                    displayName: 'Table Name',
                    name: 'tableName',
                    type: 'string',
                    displayOptions: {
                        show: {
                            operation: ['get', 'list', 'insert', 'update', 'delete'],
                        },
                    },
                    default: '',
                    placeholder: 'tasks',
                    description: 'The name of the table to operate on',
                    required: true,
                },
                {
                    displayName: 'Document ID',
                    name: 'documentId',
                    type: 'string',
                    displayOptions: {
                        show: {
                            operation: ['get', 'update', 'delete'],
                        },
                    },
                    default: '',
                    placeholder: 'j97d2hx9x6s8nz9v4x5m6w7y8z',
                    description: 'The ID of the document to operate on',
                    required: true,
                },
                {
                    displayName: 'Arguments',
                    name: 'arguments',
                    type: 'json',
                    default: '{}',
                    description: 'Arguments to pass to the function as JSON object',
                    displayOptions: {
                        hide: {
                            operation: ['get'],
                        },
                    },
                },
                {
                    displayName: 'Document Data',
                    name: 'documentData',
                    type: 'json',
                    default: '{}',
                    description: 'The document data to insert as JSON object',
                    displayOptions: {
                        show: {
                            operation: ['insert'],
                        },
                    },
                    required: true,
                },
                {
                    displayName: 'Update Data',
                    name: 'updateData',
                    type: 'json',
                    default: '{}',
                    description: 'The fields to update as JSON object',
                    displayOptions: {
                        show: {
                            operation: ['update'],
                        },
                    },
                    required: true,
                },
                {
                    displayName: 'Additional Options',
                    name: 'additionalOptions',
                    type: 'collection',
                    placeholder: 'Add Option',
                    default: {},
                    options: [
                        {
                            displayName: 'Timeout (Ms)',
                            name: 'timeout',
                            type: 'number',
                            default: 30000,
                            description: 'Request timeout in milliseconds',
                        },
                        {
                            displayName: 'Retry Count',
                            name: 'retryCount',
                            type: 'number',
                            default: 3,
                            description: 'Number of retry attempts on failure',
                        },
                    ],
                },
            ],
        };
        this.methods = {
            credentialTest: {
                async convexApiTest(credential) {
                    const credentials = credential.data;
                    const { deploymentUrl } = credentials;
                    try {
                        const response = await this.helpers.request({
                            method: 'POST',
                            url: `${deploymentUrl}/api/list_functions`,
                            headers: {
                                'Content-Type': 'application/json',
                            },
                            body: JSON.stringify({}),
                            json: true,
                            timeout: 10000,
                        });
                        if (response && typeof response === 'object' && 'functions' in response) {
                            return {
                                status: 'OK',
                                message: 'Connection successful',
                            };
                        }
                        return {
                            status: 'Error',
                            message: 'Invalid response from Convex deployment',
                        };
                    }
                    catch (error) {
                        return {
                            status: 'Error',
                            message: `Connection failed: ${error.message}`,
                        };
                    }
                },
            },
        };
    }
    async execute() {
        const items = this.getInputData();
        const returnData = [];
        const credentials = await this.getCredentials('convexApi');
        const { deploymentUrl, authToken } = credentials;
        for (let i = 0; i < items.length; i++) {
            try {
                const resource = this.getNodeParameter('resource', i);
                const operation = this.getNodeParameter('operation', i);
                const additionalOptions = this.getNodeParameter('additionalOptions', i, {});
                let endpoint = '';
                let requestBody = {};
                let method = 'POST';
                if (resource === 'query') {
                    endpoint = '/api/query';
                    if (operation === 'get') {
                        const tableName = this.getNodeParameter('tableName', i);
                        const documentId = this.getNodeParameter('documentId', i);
                        requestBody = {
                            path: `api.${tableName}.get`,
                            args: [documentId],
                        };
                    }
                    else if (operation === 'list') {
                        const tableName = this.getNodeParameter('tableName', i);
                        const args = this.getNodeParameter('arguments', i, '{}');
                        let parsedArgs = {};
                        try {
                            parsedArgs = JSON.parse(args);
                        }
                        catch (error) {
                            throw new n8n_workflow_1.NodeOperationError(this.getNode(), `Invalid JSON in arguments: ${error.message}`, {
                                itemIndex: i,
                            });
                        }
                        requestBody = {
                            path: `api.${tableName}.list`,
                            args: [parsedArgs],
                        };
                    }
                    else if (operation === 'customQuery') {
                        const functionName = this.getNodeParameter('functionName', i);
                        const args = this.getNodeParameter('arguments', i, '{}');
                        let parsedArgs = {};
                        try {
                            parsedArgs = JSON.parse(args);
                        }
                        catch (error) {
                            throw new n8n_workflow_1.NodeOperationError(this.getNode(), `Invalid JSON in arguments: ${error.message}`, {
                                itemIndex: i,
                            });
                        }
                        requestBody = {
                            path: functionName,
                            args: Array.isArray(parsedArgs) ? parsedArgs : [parsedArgs],
                        };
                    }
                }
                else if (resource === 'mutation') {
                    endpoint = '/api/mutation';
                    if (operation === 'insert') {
                        const tableName = this.getNodeParameter('tableName', i);
                        const documentData = this.getNodeParameter('documentData', i);
                        let parsedData = {};
                        try {
                            parsedData = JSON.parse(documentData);
                        }
                        catch (error) {
                            throw new n8n_workflow_1.NodeOperationError(this.getNode(), `Invalid JSON in document data: ${error.message}`, {
                                itemIndex: i,
                            });
                        }
                        requestBody = {
                            path: `api.${tableName}.insert`,
                            args: [parsedData],
                        };
                    }
                    else if (operation === 'update') {
                        const tableName = this.getNodeParameter('tableName', i);
                        const documentId = this.getNodeParameter('documentId', i);
                        const updateData = this.getNodeParameter('updateData', i);
                        let parsedData = {};
                        try {
                            parsedData = JSON.parse(updateData);
                        }
                        catch (error) {
                            throw new n8n_workflow_1.NodeOperationError(this.getNode(), `Invalid JSON in update data: ${error.message}`, {
                                itemIndex: i,
                            });
                        }
                        requestBody = {
                            path: `api.${tableName}.update`,
                            args: [documentId, parsedData],
                        };
                    }
                    else if (operation === 'delete') {
                        const tableName = this.getNodeParameter('tableName', i);
                        const documentId = this.getNodeParameter('documentId', i);
                        requestBody = {
                            path: `api.${tableName}.delete`,
                            args: [documentId],
                        };
                    }
                    else if (operation === 'customMutation') {
                        const functionName = this.getNodeParameter('functionName', i);
                        const args = this.getNodeParameter('arguments', i, '{}');
                        let parsedArgs = {};
                        try {
                            parsedArgs = JSON.parse(args);
                        }
                        catch (error) {
                            throw new n8n_workflow_1.NodeOperationError(this.getNode(), `Invalid JSON in arguments: ${error.message}`, {
                                itemIndex: i,
                            });
                        }
                        requestBody = {
                            path: functionName,
                            args: Array.isArray(parsedArgs) ? parsedArgs : [parsedArgs],
                        };
                    }
                }
                else if (resource === 'action') {
                    endpoint = '/api/action';
                    if (operation === 'customAction') {
                        const functionName = this.getNodeParameter('functionName', i);
                        const args = this.getNodeParameter('arguments', i, '{}');
                        let parsedArgs = {};
                        try {
                            parsedArgs = JSON.parse(args);
                        }
                        catch (error) {
                            throw new n8n_workflow_1.NodeOperationError(this.getNode(), `Invalid JSON in arguments: ${error.message}`, {
                                itemIndex: i,
                            });
                        }
                        requestBody = {
                            path: functionName,
                            args: Array.isArray(parsedArgs) ? parsedArgs : [parsedArgs],
                        };
                    }
                }
                const headers = {
                    'Content-Type': 'application/json',
                };
                if (authToken) {
                    headers.Authorization = `Bearer ${authToken}`;
                }
                const requestOptions = {
                    method,
                    url: `${deploymentUrl}${endpoint}`,
                    headers,
                    body: JSON.stringify(requestBody),
                    json: true,
                    timeout: additionalOptions.timeout || 30000,
                };
                let responseData;
                let retryCount = additionalOptions.retryCount || 3;
                for (let retry = 0; retry <= retryCount; retry++) {
                    try {
                        responseData = await this.helpers.request(requestOptions);
                        break;
                    }
                    catch (error) {
                        if (retry === retryCount) {
                            throw error;
                        }
                        await new Promise(resolve => globalThis.setTimeout(resolve, Math.pow(2, retry) * 1000));
                    }
                }
                if (responseData === null || responseData === void 0 ? void 0 : responseData.error) {
                    throw new n8n_workflow_1.NodeOperationError(this.getNode(), `Convex error: ${responseData.error.message || responseData.error}`, {
                        itemIndex: i,
                    });
                }
                const executionData = {
                    json: {
                        success: true,
                        result: responseData,
                        operation,
                        resource,
                    },
                    pairedItem: i,
                };
                returnData.push(executionData);
            }
            catch (error) {
                if (this.continueOnFail()) {
                    const executionData = {
                        json: {
                            success: false,
                            error: error.message,
                            operation: this.getNodeParameter('operation', i, ''),
                            resource: this.getNodeParameter('resource', i, ''),
                        },
                        pairedItem: i,
                    };
                    returnData.push(executionData);
                }
                else {
                    if (error.context) {
                        error.context.itemIndex = i;
                        throw error;
                    }
                    throw new n8n_workflow_1.NodeOperationError(this.getNode(), error, {
                        itemIndex: i,
                    });
                }
            }
        }
        return [returnData];
    }
}
exports.Convex = Convex;
//# sourceMappingURL=Convex.node.js.map