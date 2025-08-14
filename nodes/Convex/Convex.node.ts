import type {
	IExecuteFunctions,
	ICredentialsDecrypted,
	ICredentialTestFunctions,
	IDataObject,
	INodeCredentialTestResult,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeConnectionType, NodeOperationError } from 'n8n-workflow';

interface ConvexCredentials {
	deploymentUrl: string;
	authToken?: string;
}

export class Convex implements INodeType {
	description: INodeTypeDescription = {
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
		inputs: [NodeConnectionType.Main],
		outputs: [NodeConnectionType.Main],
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

	methods = {
		credentialTest: {
			async convexApiTest(
				this: ICredentialTestFunctions,
				credential: ICredentialsDecrypted,
			): Promise<INodeCredentialTestResult> {
				const credentials = credential.data as unknown as ConvexCredentials;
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
				} catch (error) {
					return {
						status: 'Error',
						message: `Connection failed: ${error.message}`,
					};
				}
			},
		},
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];
		const credentials = await this.getCredentials('convexApi');
		const { deploymentUrl, authToken } = credentials as unknown as ConvexCredentials;

		for (let i = 0; i < items.length; i++) {
			try {
				const resource = this.getNodeParameter('resource', i) as string;
				const operation = this.getNodeParameter('operation', i) as string;
				const additionalOptions = this.getNodeParameter('additionalOptions', i, {}) as IDataObject;

				let endpoint = '';
				let requestBody: IDataObject = {};
				let method = 'POST';

				if (resource === 'query') {
					endpoint = '/api/query';
					
					if (operation === 'get') {
						const tableName = this.getNodeParameter('tableName', i) as string;
						const documentId = this.getNodeParameter('documentId', i) as string;
						requestBody = {
							path: `api.${tableName}.get`,
							args: [documentId],
						};
					} else if (operation === 'list') {
						const tableName = this.getNodeParameter('tableName', i) as string;
						const args = this.getNodeParameter('arguments', i, '{}') as string;
						let parsedArgs: IDataObject = {};
						
						try {
							parsedArgs = JSON.parse(args);
						} catch (error) {
							throw new NodeOperationError(this.getNode(), `Invalid JSON in arguments: ${error.message}`, {
								itemIndex: i,
							});
						}

						requestBody = {
							path: `api.${tableName}.list`,
							args: [parsedArgs],
						};
					} else if (operation === 'customQuery') {
						const functionName = this.getNodeParameter('functionName', i) as string;
						const args = this.getNodeParameter('arguments', i, '{}') as string;
						let parsedArgs: any = {};
						
						try {
							parsedArgs = JSON.parse(args);
						} catch (error) {
							throw new NodeOperationError(this.getNode(), `Invalid JSON in arguments: ${error.message}`, {
								itemIndex: i,
							});
						}

						requestBody = {
							path: functionName,
							args: Array.isArray(parsedArgs) ? parsedArgs : [parsedArgs],
						};
					}
				} else if (resource === 'mutation') {
					endpoint = '/api/mutation';
					
					if (operation === 'insert') {
						const tableName = this.getNodeParameter('tableName', i) as string;
						const documentData = this.getNodeParameter('documentData', i) as string;
						let parsedData: IDataObject = {};
						
						try {
							parsedData = JSON.parse(documentData);
						} catch (error) {
							throw new NodeOperationError(this.getNode(), `Invalid JSON in document data: ${error.message}`, {
								itemIndex: i,
							});
						}

						requestBody = {
							path: `api.${tableName}.insert`,
							args: [parsedData],
						};
					} else if (operation === 'update') {
						const tableName = this.getNodeParameter('tableName', i) as string;
						const documentId = this.getNodeParameter('documentId', i) as string;
						const updateData = this.getNodeParameter('updateData', i) as string;
						let parsedData: IDataObject = {};
						
						try {
							parsedData = JSON.parse(updateData);
						} catch (error) {
							throw new NodeOperationError(this.getNode(), `Invalid JSON in update data: ${error.message}`, {
								itemIndex: i,
							});
						}

						requestBody = {
							path: `api.${tableName}.update`,
							args: [documentId, parsedData],
						};
					} else if (operation === 'delete') {
						const tableName = this.getNodeParameter('tableName', i) as string;
						const documentId = this.getNodeParameter('documentId', i) as string;
						
						requestBody = {
							path: `api.${tableName}.delete`,
							args: [documentId],
						};
					} else if (operation === 'customMutation') {
						const functionName = this.getNodeParameter('functionName', i) as string;
						const args = this.getNodeParameter('arguments', i, '{}') as string;
						let parsedArgs: any = {};
						
						try {
							parsedArgs = JSON.parse(args);
						} catch (error) {
							throw new NodeOperationError(this.getNode(), `Invalid JSON in arguments: ${error.message}`, {
								itemIndex: i,
							});
						}

						requestBody = {
							path: functionName,
							args: Array.isArray(parsedArgs) ? parsedArgs : [parsedArgs],
						};
					}
				} else if (resource === 'action') {
					endpoint = '/api/action';
					
					if (operation === 'customAction') {
						const functionName = this.getNodeParameter('functionName', i) as string;
						const args = this.getNodeParameter('arguments', i, '{}') as string;
						let parsedArgs: any = {};
						
						try {
							parsedArgs = JSON.parse(args);
						} catch (error) {
							throw new NodeOperationError(this.getNode(), `Invalid JSON in arguments: ${error.message}`, {
								itemIndex: i,
							});
						}

						requestBody = {
							path: functionName,
							args: Array.isArray(parsedArgs) ? parsedArgs : [parsedArgs],
						};
					}
				}

				const headers: IDataObject = {
					'Content-Type': 'application/json',
				};

				if (authToken) {
					headers.Authorization = `Bearer ${authToken}`;
				}

				const requestOptions: IDataObject = {
					method,
					url: `${deploymentUrl}${endpoint}`,
					headers,
					body: JSON.stringify(requestBody!),
					json: true,
					timeout: (additionalOptions.timeout as number) || 30000,
				};

				let responseData;
				let retryCount = (additionalOptions.retryCount as number) || 3;

				for (let retry = 0; retry <= retryCount; retry++) {
					try {
						responseData = await this.helpers.request(requestOptions);
						break;
					} catch (error) {
						if (retry === retryCount) {
							throw error;
						}
						await new Promise(resolve => (globalThis as any).setTimeout(resolve, Math.pow(2, retry) * 1000));
					}
				}

				if (responseData?.error) {
					throw new NodeOperationError(this.getNode(), `Convex error: ${responseData.error.message || responseData.error}`, {
						itemIndex: i,
					});
				}

				const executionData: INodeExecutionData = {
					json: {
						success: true,
						result: responseData,
						operation,
						resource,
					},
					pairedItem: i,
				};

				returnData.push(executionData);

			} catch (error) {
				if (this.continueOnFail()) {
					const executionData: INodeExecutionData = {
						json: {
							success: false,
							error: error.message,
							operation: this.getNodeParameter('operation', i, ''),
							resource: this.getNodeParameter('resource', i, ''),
						},
						pairedItem: i,
					};
					returnData.push(executionData);
				} else {
					if (error.context) {
						error.context.itemIndex = i;
						throw error;
					}
					throw new NodeOperationError(this.getNode(), error as Error, {
						itemIndex: i,
					});
				}
			}
		}

		return [returnData];
	}
}