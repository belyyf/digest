import type { NewsItem } from './types'

export async function loadDigest(url: string): Promise<NewsItem[]> {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Дайджест не загрузился: код ${response.status}.`)
  }
  const data = await response.json()

  return data.news
    .map((item: any) => ({
      ...item,
      tags: item.tags.split(',').map((t: string) => t.trim()),
    }))
    .sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime())
}