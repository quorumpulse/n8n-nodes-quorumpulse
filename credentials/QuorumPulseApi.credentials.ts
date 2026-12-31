import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class QuorumPulseApi implements ICredentialType {
	name = 'quorumPulseApi';

	displayName = 'QuorumPulse API';

	icon = 'file:../nodes/QuorumPulse/quorumpulse.svg' as const;

	documentationUrl = 'https://quorumpulse.com/n8n';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			placeholder: 'sc_free_... or sc_live_...',
			description:
				'Your QuorumPulse Bearer API key. Grab a free 500 calls/month key in 5 seconds (email only, upgrades in-place) at https://quorumpulse.com/n8n',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://quorumpulse.com',
			url: '/api/v1/account/usage',
			method: 'GET',
		},
	};
}
