import createClient from 'openapi-fetch';
import type { paths } from './generated/schema';

const DEFAULT_API_BASE_URL = 'http://localhost:5080';

export const apiBaseUrl: string = import.meta.env.VITE_API_BASE_URL ?? DEFAULT_API_BASE_URL;

export const apiClient = createClient<paths>({ baseUrl: apiBaseUrl });
