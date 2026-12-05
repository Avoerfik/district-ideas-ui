import React, { useEffect, useState } from 'react';
import {
  createIdea,
  fetchIdeas,
  getSavedServerUrl,
  Idea,
  IdeaStatus,
  saveServerUrl,
  updateIdeaStatus,
  voteForIdea,
} from './api';
import './App.css';

const CATEGORIES = ['Благоустройство', 'Транспорт', 'Досуг', 'Экология', 'Безопасность'];
const STATUSES: IdeaStatus[] = ['Новая', 'На рассмотрении', 'Одобрена', 'Реализована'];

export function App() {
  const [serverUrl, setServerUrl] = useState<string>(() => getSavedServerUrl());
  const [urlInput, setUrlInput] = useState<string>(() => getSavedServerUrl());

  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('Все');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Поля формы создания идеи
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [author, setAuthor] = useState('');

  const loadIdeas = async (currentUrl: string, cat: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchIdeas(currentUrl, cat);
      setIdeas(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? `${err.message}. Проверьте, запущен ли Docker-контейнер по адресу ${currentUrl}`
          : 'Не удалось подключиться к серверу'
      );
      setIdeas([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadIdeas(serverUrl, selectedCategory);
  }, [serverUrl, selectedCategory]);

  const handleSaveServer = (e: React.FormEvent) => {
    e.preventDefault();
    const saved = saveServerUrl(urlInput);
    setUrlInput(saved);
    setServerUrl(saved);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const created = await createIdea(serverUrl, { title, description, category, author });
      setIdeas((prev) => [...prev, created]);
      setTitle('');
      setDescription('');
      setAuthor('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка при создании идеи');
    }
  };

  const handleVote = async (id: number) => {
    try {
      const updated = await voteForIdea(serverUrl, id);
      setIdeas((prev) => prev.map((item) => (item.id === id ? updated : item)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка при голосовании');
    }
  };

  const handleStatusChange = async (id: number, newStatus: IdeaStatus) => {
    try {
      const updated = await updateIdeaStatus(serverUrl, id, newStatus);
      setIdeas((prev) => prev.map((item) => (item.id === id ? updated : item)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка при смене статуса');
    }
  };

  return (
    <div className="container">
      <header className="header">
        <h1>Сбор идей для района</h1>
        <form className="server-form" onSubmit={handleSaveServer}>
          <label htmlFor="server-url">Адрес сервера:</label>
          <input
            id="server-url"
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="http://localhost:8000"
          />
          <button type="submit">Подключиться</button>
        </form>
      </header>

      {error && <div className="error-banner">{error}</div>}

      <section className="card form-section">
        <h2>Предложить новую идею</h2>
        <form onSubmit={handleCreate} className="idea-form">
          <div className="form-row">
            <input
              type="text"
              placeholder="Заголовок идеи (от 3 символов)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              minLength={3}
              required
            />
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Ваше имя"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              minLength={2}
              required
            />
          </div>
          <textarea
            placeholder="Подробное описание инициативы (от 5 символов)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            minLength={5}
            required
          />
          <button type="submit" className="btn-primary">
            Опубликовать идею
          </button>
        </form>
      </section>

      <section className="list-section">
        <div className="filter-bar">
          <h2>Идеи жителей</h2>
          <div className="filter-controls">
            <span>Категория: </span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="Все">Все категории</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <p>Загрузка идей...</p>
        ) : ideas.length === 0 ? (
          <p className="empty-state">Идей пока нет или сервер недоступен.</p>
        ) : (
          <div className="ideas-grid">
            {ideas.map((idea) => (
              <article key={idea.id} className="card idea-card">
                <div className="idea-header">
                  <span className="badge">{idea.category}</span>
                  <select
                    className="status-select"
                    value={idea.status}
                    onChange={(e) =>
                      handleStatusChange(idea.id, e.target.value as IdeaStatus)
                    }
                  >
                    {STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <h3>{idea.title}</h3>
                <p className="idea-desc">{idea.description}</p>
                <div className="idea-footer">
                  <span className="author">Автор: {idea.author}</span>
                  <button
                    type="button"
                    className="btn-vote"
                    onClick={() => handleVote(idea.id)}
                  >
                    👍 Поддержать ({idea.votes})
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
