export type IdeaStatus = 'Новая' | 'На рассмотрении' | 'Одобрена' | 'Реализована';

export interface Idea {
  id: number;
  title: string;
  description: string;
  category: string;
  author: string;
  votes: number;
  status: IdeaStatus;
}

export interface IdeaCreate {
  title: string;
  description: string;
  category: string;
  author: string;
}

const STORAGE_KEY = 'district_ideas_server_url';
export const DEFAULT_SERVER_URL = 'http://localhost:8000';

export function normalizeServerUrl(url: string): string {
  const trimmed = url.trim().replace(/\/+$/, '');
  if (!trimmed) return DEFAULT_SERVER_URL;
  if (!/^https?:\/\//i.test(trimmed)) {
    return `http://${trimmed}`;
  }
  return trimmed;
}

export function getSavedServerUrl(): string {
  return localStorage.getItem(STORAGE_KEY) || DEFAULT_SERVER_URL;
}

export function saveServerUrl(url: string): string {
  const normalized = normalizeServerUrl(url);
  localStorage.setItem(STORAGE_KEY, normalized);
  return normalized;
}

export async function fetchIdeas(baseUrl: string, category?: string): Promise<Idea[]> {
  const url = new URL(`${baseUrl}/ideas`);
  if (category && category !== 'Все') {
    url.searchParams.set('category', category);
  }
  const response = await fetch(url.toString());
  if (!response.ok) {
    throw new Error(`Ошибка загрузки идей: ${response.status}`);
  }
  return response.json();
}

export async function createIdea(baseUrl: string, payload: IdeaCreate): Promise<Idea> {
  const response = await fetch(`${baseUrl}/ideas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(`Ошибка создания идеи: ${response.status}`);
  }
  return response.json();
}

export async function voteForIdea(baseUrl: string, id: number): Promise<Idea> {
  const response = await fetch(`${baseUrl}/ideas/${id}/vote`, {
    method: 'POST',
  });
  if (!response.ok) {
    throw new Error(`Ошибка голосования: ${response.status}`);
  }
  return response.json();
}

export async function updateIdeaStatus(baseUrl: string, id: number, status: IdeaStatus): Promise<Idea> {
  const response = await fetch(`${baseUrl}/ideas/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  if (!response.ok) {
    throw new Error(`Ошибка обновления статуса: ${response.status}`);
  }
  return response.json();
}
