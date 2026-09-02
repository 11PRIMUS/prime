import { NextResponse } from "next/server"

const username = "aalok-p"
const baseUrl = "https://api.github.com"
const headers = {
  Accept: "application/vnd.github+json",
}
const pinnedRepos = [
  {
    id: 1,
    name: "oc-rox",
    html_url: "https://github.com/make-moneyy/oc-rox",
    description: "control your opencode session from tg bot",
    stargazers_count: 0,
    language: "Python",
    updated_at: "2026-09-02T10:22:29Z",
  },
  {
    id: 2,
    name: "watcher",
    html_url: "https://github.com/aalok-p/watcher",
    description: "watches the gpu to avoid bottleneck issues",
    stargazers_count: 0,
    language: "Python",
    updated_at: "2026-07-12T15:39:54Z",
  },
  {
    id: 3,
    name: "mini_ghost",
    html_url: "https://github.com/aalok-p/mini_ghost",
    description: "replay engine",
    stargazers_count: 0,
    language: "Python",
    updated_at: "2026-08-30T13:20:39Z",
  },
  {
    id: 4,
    name: "kernel_writer",
    html_url: "https://github.com/aalok-p/kernel_writer",
    description: "writes optimized CUDA Kernels",
    stargazers_count: 0,
    language: "Python",
    updated_at: "2026-04-23T13:46:51Z",
  },
  {
    id: 5,
    name: "meera_1",
    html_url: "https://github.com/aalok-p/meera_1",
    description: "meera the emo companion",
    stargazers_count: 0,
    language: "Python",
    updated_at: "2026-04-04T08:03:01Z",
  },
  {
    id: 6,
    name: "wordpiece_tokenizer_game",
    html_url: "https://github.com/aalok-p/wordpiece_tokenizer_game",
    description: "mutated word puzzle game",
    stargazers_count: 0,
    language: "Python",
    updated_at: "2026-03-15T08:22:48Z",
  },
]

export async function GET() {
  const [userResponse, contribResponse] = await Promise.all([
    fetch(`${baseUrl}/users/${username}`, { headers, next: { revalidate: 3600 } }),
    fetch(`https://github.com/users/${username}/contributions`, { next: { revalidate: 3600 } }),
  ])

  if (!userResponse.ok) {
    return NextResponse.json(
      { error: "Failed to fetch GitHub user." },
      { status: userResponse.status }
    )
  }

  const user = await userResponse.json()

  const contributions: { date: string; level: number }[] = []
  if (contribResponse.ok) {
    const html = await contribResponse.text()
    const matches = html.matchAll(/data-date="([^"]+)"[^<]*data-level="(\d)"/g)
    for (const m of matches) {
      contributions.push({ date: m[1], level: parseInt(m[2]) })
    }
  }

  return NextResponse.json({
    user: {
      name: user.name,
      login: user.login,
      avatar_url: user.avatar_url,
      html_url: user.html_url,
      public_repos: user.public_repos,
      followers: user.followers,
    },
    repos: pinnedRepos,
    contributions,
  })
}
