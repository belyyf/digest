import { useEffect, useState } from 'react'
import { loadDigest } from './digest'
import type { NewsItem } from './types'

function App() {
  const [news, setNews] = useState<NewsItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTag, setSelectedTag] = useState('')
  const [readIds, setReadIds] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem('digest-read')
      return saved ? new Set(JSON.parse(saved)) : new Set()
    } catch {
      return new Set()
    }
  })

  useEffect(() => {
    let ignore = false
    async function load() {
      try {
        const list = await loadDigest(import.meta.env.VITE_DIGEST_URL || '/digest/data.json')
        if (!ignore) {
          setNews(list)
        }
      } catch (e) {
        if (!ignore) {
          setError((e as Error).message)
        }
      }
      if (!ignore) {
        setLoading(false)
      }
    }
    load()
    return () => {
      ignore = true
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('digest-read', JSON.stringify(Array.from(readIds)))
  }, [readIds])

  if (loading) {
    return <p role="status">Загрузка дайджеста…</p>
  }

  if (error !== '') {
    return <p role="alert">{error}</p>
  }

  const allTags = Array.from(new Set(news.flatMap((item) => item.tags))).sort()

  const filteredNews = news.filter((item) => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesTag = selectedTag === '' || item.tags.includes(selectedTag)
    return matchesSearch && matchesTag
  })

  function toggleRead(id: string) {
    setReadIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  return (
    <main style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      <h1>Дайджест новостей</h1>

      <div style={{ display: 'flex', gap: '16px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <label>
          Поиск по заголовку
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ display: 'block', width: '100%', padding: '8px', marginTop: '4px' }}
          />
        </label>

        <label>
          Тег
          <select
            value={selectedTag}
            onChange={(e) => setSelectedTag(e.target.value)}
            style={{ display: 'block', width: '100%', padding: '8px', marginTop: '4px' }}
          >
            <option value="">Все</option>
            {allTags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>
        </label>
      </div>

      {filteredNews.length === 0 && <p>Новостей не найдено</p>}

      <div style={{ display: 'grid', gap: '16px' }}>
        {filteredNews.map((item) => {
          const isRead = readIds.has(item.id)
          return (
            <article
              key={item.id}
              style={{
                border: '1px solid #ccc',
                padding: '16px',
                borderRadius: '8px',
                opacity: isRead ? 0.6 : 1,
                backgroundColor: isRead ? '#f9f9f9' : '#fff',
              }}
            >
              <h2>
                <a href={item.link} target="_blank" rel="noreferrer">
                  {item.title}
                </a>
              </h2>
              <p style={{ color: '#666', fontSize: '14px' }}>
                {item.source} · {new Date(item.date).toLocaleString('ru')}
              </p>
              <p>{item.summary}</p>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {item.tags.map((tag) => (
                  <span key={tag} style={{ background: '#eee', padding: '2px 8px', borderRadius: '12px', fontSize: '12px' }}>
                    {tag}
                  </span>
                ))}
              </div>
              <button
                onClick={() => toggleRead(item.id)}
                style={{ marginTop: '10px', padding: '6px 12px', cursor: 'pointer' }}
              >
                {isRead ? 'Прочитано ✓' : 'Отметить прочитанным'}
              </button>
            </article>
          )
        })}
      </div>
    </main>
  )
}

export default App