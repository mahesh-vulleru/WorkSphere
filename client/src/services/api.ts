const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export interface HealthResponse {
  status: string;
  service: string;
  timestamp: string;
  database: string;
}

export async function fetchApiHealth(): Promise<HealthResponse> {
  const response = await fetch(`${API_BASE_URL}/health`);
  if (!response.ok) {
    throw new Error(`Health check failed with status ${response.status}`);
  }
  return response.json() as Promise<HealthResponse>;
}
