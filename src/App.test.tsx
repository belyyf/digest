import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import App from './App'

const news = {
  news: [
    {
      id: '1',
      date: '2026-12-01T10:00:00Z',
      source: 'Хабр',
      title: 'Новость про React',
      summary: 'Пересказ 1',
      tags: 'React, программирование',
      link: 'https://example.com/1',
    },
    {
      id: '2',
      date: '2026-12-02T12:00:00Z',
      source: '3DNews',
      title: 'Новость про видеокарту',
      summary: 'Пересказ 2',
      tags: 'железо, игры',
      link: 'https://example.com/2',
    },
  ],
}

describe('App', () => {
  it('показывает новости от свежих к старым', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(news), { status: 200 })))
    render(<App />)
    const titles = await screen.findAllByRole('heading', { level: 2 })
    expect(titles[0]).toHaveTextContent('Новость про видеокарту')
    expect(titles[1]).toHaveTextContent('Новость про React')
    vi.unstubAllGlobals()
  })

  it('показывает сообщение об ошибке', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 500 })))
    render(<App />)
    const error = await screen.findByRole('alert')
    expect(error).toHaveTextContent('Дайджест не загрузился: код 500.')
    vi.unstubAllGlobals()
  })

  it('поиск оставляет одну новость', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(news), { status: 200 })))
    const user = userEvent.setup()
    render(<App />)
    await screen.findAllByRole('heading', { level: 2 })
    await user.type(screen.getByLabelText('Поиск по заголовку'), 'React')
    expect(screen.getByText('Новость про React')).toBeInTheDocument()
    expect(screen.queryByText('Новость про видеокарту')).not.toBeInTheDocument()
    vi.unstubAllGlobals()
  })

  it('фильтр по тегу оставляет одну новость', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(news), { status: 200 })))
    const user = userEvent.setup()
    render(<App />)
    await screen.findAllByRole('heading', { level: 2 })
    await user.selectOptions(screen.getByLabelText('Тег'), 'железо')
    expect(screen.getByText('Новость про видеокарту')).toBeInTheDocument()
    expect(screen.queryByText('Новость про React')).not.toBeInTheDocument()
    vi.unstubAllGlobals()
  })

  it('показывает "Новостей не найдено", если ничего не подходит', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(news), { status: 200 })))
    const user = userEvent.setup()
    render(<App />)
    await screen.findAllByRole('heading', { level: 2 })
    await user.type(screen.getByLabelText('Поиск по заголовку'), 'несуществующая новость')
    expect(screen.getByText('Новостей не найдено')).toBeInTheDocument()
    vi.unstubAllGlobals()
  })
    it('отмечает новость прочитанной', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(news), { status: 200 })))
    const user = userEvent.setup()
    render(<App />)
    await screen.findAllByRole('heading', { level: 2 })

    const button = screen.getAllByRole('button', { name: 'Отметить прочитанным' })[0]
    await user.click(button)

    expect(screen.getAllByRole('button', { name: 'Прочитано ✓' })).toHaveLength(1)
    vi.unstubAllGlobals()
  })

  it('снимает отметку прочитанного', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(news), { status: 200 })))
    const user = userEvent.setup()
    render(<App />)
    await screen.findAllByRole('heading', { level: 2 })

    const button = screen.getAllByRole('button', { name: 'Отметить прочитанным' })[0]
    await user.click(button)
    await user.click(screen.getByRole('button', { name: 'Прочитано ✓' }))

    expect(screen.getAllByRole('button', { name: 'Отметить прочитанным' })).toHaveLength(2)
    vi.unstubAllGlobals()
  })

  it('сохраняет прочитанное в localStorage', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(news), { status: 200 })))
    const user = userEvent.setup()
    render(<App />)
    await screen.findAllByRole('heading', { level: 2 })

    const button = screen.getAllByRole('button', { name: 'Отметить прочитанным' })[0]
    await user.click(button)

    const saved = localStorage.getItem('digest-read')
    expect(saved).toBeTruthy()
    expect(saved).toContain('2')
    vi.unstubAllGlobals()
  })
})