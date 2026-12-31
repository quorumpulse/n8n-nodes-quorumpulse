import { NodeConnectionTypes, type INodeType, type INodeTypeDescription } from 'n8n-workflow';

export class QuorumPulse implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'QuorumPulse',
		name: 'quorumPulse',
		icon: 'file:quorumpulse.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"]}}',
		description:
			'Safe Web-to-Markdown reader, sub-10ms prompt-injection & PII firewall, 56-provider silent AI outage probes, live LLM pricing, and runaway loop circuit breaker.',
		defaults: {
			name: 'QuorumPulse',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'quorumPulseApi',
				required: true,
			},
		],
		requestDefaults: {
			baseURL: 'https://quorumpulse.com',
			headers: {
				Accept: 'application/json',
				'Content-Type': 'application/json',
			},
		},
		properties: [
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Check Provider Health',
						value: 'checkProviderHealth',
						description:
							'Check live status and direct API divergence across 56 AI and cloud providers before routing LLM calls',
						action: 'Check AI and cloud provider health',
						routing: {
							request: {
								method: 'GET',
								url: '/api/v1/stack-health',
								qs: {
									providers: '={{String($parameter["providers"] || "").trim() || undefined}}',
									category: '={{String($parameter["providers"] || "").trim() ? undefined : $parameter["category"]}}',
								},
							},
						},
					},
					{
						name: 'Compare Live LLM Pricing',
						value: 'compareLlmModels',
						description:
							'Compare live per-1M-token LLM pricing joined with active provider health to pick the cheapest healthy model',
						action: 'Compare live LLM pricing and health',
						routing: {
							request: {
								method: 'GET',
								url: '/api/v1/llm-models',
								qs: {
									tier: '={{$parameter["tier"] === "all" ? undefined : $parameter["tier"]}}',
									only_healthy_providers: '={{$parameter["onlyHealthyProviders"] ? "true" : "false"}}',
								},
							},
						},
					},
					{
						name: 'Loop & Budget Circuit Breaker',
						value: 'checkLoopGuard',
						description:
							'Stop runaway AI agent tool-calling loops and provider outage retry storms before draining token budgets',
						action: 'Check agent loop and budget circuit breaker',
						routing: {
							request: {
								method: 'POST',
								url: '/api/v1/guard/loop-check',
								body: {
									session_id: '={{$parameter["sessionId"]}}',
									tool_name: '={{$parameter["toolName"]}}',
									provider: '={{String($parameter["provider"] || "").trim().toLowerCase() || undefined}}',
									max_identical_calls: '={{$parameter["maxIdenticalCalls"]}}',
									max_calls_per_minute: '={{$parameter["maxCallsPerMinute"]}}',
								},
							},
						},
					},
					{
						name: 'Read Clean Web Page',
						value: 'readCleanPage',
						description:
							'Fetch a public webpage as clean Markdown with SSRF protection and hidden prompt-injection scrubbing',
						action: 'Read clean web page as markdown',
						routing: {
							request: {
								method: 'POST',
								url: '/api/v1/guard/read',
								body: {
									url: '={{$parameter["url"]}}',
									max_chars: '={{$parameter["maxChars"]}}',
									include_links: '={{$parameter["includeLinks"]}}',
								},
							},
						},
					},
					{
						name: 'Scan & Redact Payload',
						value: 'scanPayload',
						description:
							'Deterministically detect prompt injections and redact leaked secrets/PII in <10ms without burning LLM tokens',
						action: 'Scan payload for prompt injections and redact secrets',
						routing: {
							request: {
								method: 'POST',
								url: '/api/v1/guard/scan',
								body: {
									text: '={{$parameter["text"]}}',
									direction: '={{$parameter["direction"]}}',
									redact: '={{$parameter["redact"]}}',
								},
							},
						},
					},
				],
				default: 'readCleanPage',
			},

			// --- Read Clean Web Page ---
			{
				displayName: 'URL',
				name: 'url',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'https://docs.example.com/guide',
				description: 'Public HTTPS URL to fetch, scrub for prompt injections, and convert to clean Markdown',
				displayOptions: {
					show: {
						operation: ['readCleanPage'],
					},
				},
			},
			{
				displayName: 'Max Characters',
				name: 'maxChars',
				type: 'number',
				default: 12000,
				typeOptions: { minValue: 500, maxValue: 32000 },
				description: 'Maximum Markdown characters returned to protect your agent context window',
				displayOptions: {
					show: {
						operation: ['readCleanPage'],
					},
				},
			},
			{
				displayName: 'Include Links',
				name: 'includeLinks',
				type: 'boolean',
				default: false,
				description: 'Whether to include extracted outbound links from the page',
				displayOptions: {
					show: {
						operation: ['readCleanPage'],
					},
				},
			},

			// --- Scan & Redact Payload ---
			{
				displayName: 'Text',
				name: 'text',
				type: 'string',
				required: true,
				default: '',
				typeOptions: { rows: 4 },
				description: 'Untrusted email, webhook, webpage, or tool output text to scan for prompt injections and secrets',
				displayOptions: {
					show: {
						operation: ['scanPayload'],
					},
				},
			},
			{
				displayName: 'Direction',
				name: 'direction',
				type: 'options',
				options: [
					{ name: 'Both (Inbound & Outbound)', value: 'both' },
					{ name: 'Inbound (Prompt Injection Focus)', value: 'inbound' },
					{ name: 'Outbound (Secret / PII Leak Focus)', value: 'outbound' },
				],
				default: 'both',
				description: 'Direction of payload flow to inspect',
				displayOptions: {
					show: {
						operation: ['scanPayload'],
					},
				},
			},
			{
				displayName: 'Redact Secrets & PII',
				name: 'redact',
				type: 'boolean',
				default: true,
				description: 'Whether to return a sanitized redacted_text field with API keys and PII masked',
				displayOptions: {
					show: {
						operation: ['scanPayload'],
					},
				},
			},

			// --- Check Provider Health ---
			{
				displayName: 'Providers (Comma-Separated)',
				name: 'providers',
				type: 'string',
				default: 'openai,anthropic,cloudflare,stripe',
				placeholder: 'openai,anthropic,groq,deepseek,aws,stripe',
				description:
					'Comma-separated provider keys to check (leave empty to use Category preset below)',
				displayOptions: {
					show: {
						operation: ['checkProviderHealth'],
					},
				},
			},
			{
				displayName: 'Category Preset',
				name: 'category',
				type: 'options',
				options: [
					{ name: 'AI Providers', value: 'ai' },
					{ name: 'All 56 Providers', value: 'all' },
					{ name: 'Cloud Infrastructure', value: 'cloud' },
					{ name: 'Commerce & Payments', value: 'commerce' },
					{ name: 'Communications', value: 'comms' },
					{ name: 'Data & Auth', value: 'data' },
					{ name: 'DevOps', value: 'devops' },
					{ name: 'Gaming', value: 'gaming' },
				],
				default: 'ai',
				description: 'Used when Providers field is empty',
				displayOptions: {
					show: {
						operation: ['checkProviderHealth'],
					},
				},
			},

			// --- Compare Live LLM Pricing ---
			{
				displayName: 'Model Tier',
				name: 'tier',
				type: 'options',
				options: [
					{ name: 'All Tiers', value: 'all' },
					{ name: 'Balanced', value: 'balanced' },
					{ name: 'Coding', value: 'coding' },
					{ name: 'Fast', value: 'fast' },
					{ name: 'Reasoning', value: 'reasoning' },
				],
				default: 'all',
				description: 'Filter live LLM models by capability tier',
				displayOptions: {
					show: {
						operation: ['compareLlmModels'],
					},
				},
			},
			{
				displayName: 'Only Healthy Providers',
				name: 'onlyHealthyProviders',
				type: 'boolean',
				default: true,
				description: 'Whether to automatically exclude models whose provider currently has an active outage or API divergence',
				displayOptions: {
					show: {
						operation: ['compareLlmModels'],
					},
				},
			},

			// --- Loop & Budget Circuit Breaker ---
			{
				displayName: 'Session ID',
				name: 'sessionId',
				type: 'string',
				required: true,
				default: '=n8n-{{$execution.id}}',
				description: 'Unique workflow execution or agent session identifier',
				displayOptions: {
					show: {
						operation: ['checkLoopGuard'],
					},
				},
			},
			{
				displayName: 'Tool Name',
				name: 'toolName',
				type: 'string',
				required: true,
				default: 'http_request',
				description: 'Name of the tool or step being guarded against infinite loops',
				displayOptions: {
					show: {
						operation: ['checkLoopGuard'],
					},
				},
			},
			{
				displayName: 'Upstream Provider (Optional)',
				name: 'provider',
				type: 'string',
				default: 'openai',
				placeholder: 'openai, anthropic, stripe...',
				description: 'Optional provider key to cross-check against live outage status',
				displayOptions: {
					show: {
						operation: ['checkLoopGuard'],
					},
				},
			},
			{
				displayName: 'Max Identical Calls',
				name: 'maxIdenticalCalls',
				type: 'number',
				default: 5,
				typeOptions: { minValue: 2, maxValue: 50 },
				description: 'Trip the circuit breaker after this many repeated identical calls',
				displayOptions: {
					show: {
						operation: ['checkLoopGuard'],
					},
				},
			},
			{
				displayName: 'Max Calls Per Minute',
				name: 'maxCallsPerMinute',
				type: 'number',
				default: 30,
				typeOptions: { minValue: 5, maxValue: 500 },
				description: 'Trip the circuit breaker if calls per minute exceed this ceiling',
				displayOptions: {
					show: {
						operation: ['checkLoopGuard'],
					},
				},
			},
		],
	};
}
