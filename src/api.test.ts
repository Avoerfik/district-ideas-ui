import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  DEFAULT_SERVER_URL,
  fetchIdeas,
  getSavedServerUrl,
  normalizeServerUrl,
  saveServerUrl,
  voteForIdea,
} from './api';

describe('Server URL & localStorage logic', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns default URL when localStorage is empty', () => {
    expect(getSavedServerUrl()).toBe(DEFAULT_SERVER_URL);
  });

  it('normalizes URL without protocol and trailing slash', () => {
    expect(normalizeServerUrl('localhost:8000/')).toBe('http://localhost:8000');
  });


  it('saves and retrieves server URL from localStorage', () => {
    saveServerUrl('localhost:8080');
    expect(getSavedServerUrl()).toBe('http://localhost:8080');
  });
});

describe('API client requests', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('fetches ideas with category query parameter', async () => {
    const mockIdeas = [
      { id: 1, title: 'Тест', description: 'Описание', category: 'Транспорт', author: 'Иван', votes: 3, status: 'Новая' },
    ];
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockIdeas,
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await fetchIdeas('http://localhost:8000', 'Транспорт');
    expect(fetchMock).toHaveBeenCalledWith('http://localhost:8000/ideas?category=%D0%A2%D1%80%D0%B0%D0%BD%D1%81%D0%BF%D0%BE%D1%80%D1%82');
    expect(result).toEqual(mockIdeas);
  });

  it('sends POST request to vote for an idea', async () => {
    const updatedIdea = { id: 1, title: 'Тест', description: 'Описание', category: 'Транспорт', author: 'Иван', votes: 4, status: 'Новая' };
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => updatedIdea,
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await voteForIdea('http://localhost:8000', 1);
    expect(fetchMock).toHaveBeenCalledWith('http://localhost:8000/ideas/1/vote', { method: 'POST' });
    expect(result.votes).toBe(4);
  });
});
