"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConvexApi = void 0;
class ConvexApi {
    constructor() {
        this.name = 'convexApi';
        this.displayName = 'Convex API';
        this.documentationUrl = 'https://docs.convex.dev/auth';
        this.properties = [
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
        this.authenticate = {
            type: 'generic',
            properties: {
                headers: {
                    Authorization: '=Bearer {{ $credentials.authToken }}',
                },
            },
        };
        this.test = {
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
}
exports.ConvexApi = ConvexApi;
//# sourceMappingURL=ConvexApi.credentials.js.map