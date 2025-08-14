import {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class ConvexApi implements ICredentialType {
	name = 'convexApi';
	displayName = 'Convex API';
	documentationUrl = 'https://docs.convex.dev/auth';
	properties: INodeProperties[] = [
		{
			displayName: 'Deployment URL',
			name: 'deploymentUrl',
			type: 'string',
			default: '',
			placeholder: 'https://your-deployment.convex.cloud',
			description: 'The URL of your Convex deployment',
			required: true,
		},
		{
			displayName: 'Auth Token',
			name: 'authToken',
			type: 'string',
			typeOptions: {
				password: true,
			},
			default: '',
			placeholder: 'eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9...',
			description: 'Optional JWT token for authenticated functions. Leave empty for public functions only.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{ $credentials.authToken }}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{ $credentials.deploymentUrl }}',
			url: '/api/list_functions',
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({}),
		},
	};
}