"use client"

import { useState, useEffect, useRef } from "react"
import { Moon, Sun } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

type GithubRepo = {
  id: number
  name: string
  html_url: string
  description: string | null
  stargazers_count: number
  language: string | null
  updated_at: string
}

type GithubData = {
  user: {
    name: string | null
    login: string
    avatar_url: string
    html_url: string
    public_repos: number
    followers: number
  }
  repos: GithubRepo[]
  contributions: { date: string; level: number }[]
}

const CELL = 10
const GAP = 2
const LABEL_WIDTH = 28

function ContributionGraph({ contributions, isDark }: { contributions: { date: string; level: number }[]; isDark: boolean }) {
  const today = new Date()
  const endDate = new Date(today)
  endDate.setDate(today.getDate() - today.getDay())
  const startDate = new Date(endDate)
  startDate.setDate(endDate.getDate() - 52 * 7 + 1)
  startDate.setDate(startDate.getDate() - startDate.getDay())

  const dateMap = new Map(contributions.map((c) => [c.date, c.level]))

  const cols = 53
  const rows = 7
  const cellAndGap = CELL + GAP
  const graphW = cols * cellAndGap - GAP
  const W = LABEL_WIDTH + graphW
  const H = rows * cellAndGap + 16

  const months: { label: string; x: number }[] = []
  for (let c = 0; c < cols; c++) {
    const d = new Date(startDate)
    d.setDate(d.getDate() + c * 7)
    if (d.getDate() <= 7) {
      months.push({ label: d.toLocaleString("default", { month: "short" }), x: LABEL_WIDTH + c * cellAndGap })
    }
  }

  const dayLabels = ["", "Mon", "", "Wed", "", "Fri", ""]

  const emptyColor = isDark ? "#1e2933" : "#ebedf0"
  const levelColors = isDark
    ? ["#1e2933", "#3d1f5c", "#5c2d8e", "#8b4fc4", "#b388ff"]
    : ["#ebedf0", "#9be9a8", "#40c463", "#30a14e", "#216e39"]

  function formatDate(d: Date) {
    return d.toISOString().slice(0, 10)
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-[85px] w-[300%] max-w-none">
      {months.map((m) => (
        <text key={m.label} x={m.x} y={10} className={`text-[9px] ${isDark ? "fill-[#95a089]" : "fill-[#8c8779]"}`}>
          {m.label}
        </text>
      ))}
      {dayLabels.map((label, i) => (
        <text
          key={i}
          x={0}
          y={20 + i * (CELL + GAP) + CELL / 2}
          className={`text-[9px] ${isDark ? "fill-[#95a089]" : "fill-[#8c8779]"}`}
          dominantBaseline="central"
        >
          {label}
        </text>
      ))}
      {Array.from({ length: cols }, (_, col) =>
        Array.from({ length: rows }, (_, row) => {
          const d = new Date(startDate)
          d.setDate(d.getDate() + col * 7 + row)
          const key = formatDate(d)
          const level = dateMap.get(key) ?? 0
          const x = LABEL_WIDTH + col * cellAndGap
          const y = 16 + row * cellAndGap
          return (
            <rect
              key={`${col}-${row}`}
              x={x}
              y={y}
              width={CELL}
              height={CELL}
              rx={2}
              fill={levelColors[level] ?? emptyColor}
            >
              <title>{`${level} contributions on ${key}`}</title>
            </rect>
          )
        })
      )}
    </svg>
  )
}

export default function Page() {
  const [isDark, setIsDark] = useState(() => {
    if (typeof window === "undefined") return false
    return window.localStorage.getItem("theme") === "dark"
  })
  const [githubData, setGithubData] = useState<GithubData | null>(null)
  const [githubError, setGithubError] = useState<string | null>(null)
  const contribRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    window.localStorage.setItem("theme", isDark ? "dark" : "light")
  }, [isDark])

  useEffect(() => {
    if (contribRef.current) {
      const container = contribRef.current
      container.scrollLeft = container.scrollWidth - container.clientWidth
    }
  }, [githubData])

  useEffect(() => {
    const container = contribRef.current
    if (!container) return

    const handleScroll = () => {
      const contentWidth = 85 * (LABEL_WIDTH + (53 * (CELL + GAP) - GAP)) / (7 * (CELL + GAP) + 16)
      const blankMargin = (container.scrollWidth - contentWidth) / 2
      const minScroll = blankMargin
      const maxScroll = blankMargin + contentWidth - container.clientWidth

      if (container.scrollLeft < minScroll) {
        container.scrollLeft = minScroll
      } else if (container.scrollLeft > maxScroll) {
        container.scrollLeft = maxScroll
      }
    }

    container.addEventListener("scroll", handleScroll, { passive: false })
    return () => container.removeEventListener("scroll", handleScroll)
  }, [githubData])

  useEffect(() => {
    let active = true
    const loadGithub = async () => {
      try {
        const response = await fetch("/api/github")
        if (!response.ok) {
          throw new Error("Failed to load GitHub data.")
        }
        const data = (await response.json()) as GithubData
        if (active) {
          setGithubData(data)
        }
      } catch (error) {
        if (active) {
          setGithubError(
            error instanceof Error ? error.message : "Failed to load GitHub data."
          )
        }
      }
    }
    loadGithub()
    return () => {
      active = false
    }
  }, [])

  return (
    <div
      className={`min-h-screen ${isDark ? "text-[#c8bca5]" : "bg-[#f8f4d6] text-[#2f3134]"}`}
      style={
        isDark
          ? {
              backgroundColor: "#181d22",
              backgroundImage:
                "linear-gradient(180deg, #1b2128 0%, #171d22 100%)",
              backgroundSize: "100% 100%",
            }
          : undefined
      }
    >
      <main className="px-4 py-10 md:py-14">
        <div className="mx-auto max-w-5xl">
        <header className="space-y-9">
            <nav className={`flex items-center justify-between rounded-xl px-4 py-3 text-base ${isDark ? "bg-[#12171d] text-[#c8bca5]" : "text-[#64615b]"}`}>
              <div className="flex items-center gap-6">
              <Link href="/" className={`transition-colors ${isDark ? "hover:text-[#8ed26f]" : "hover:text-[#2f3134]"}`}>
                Home
              </Link>
              <Link href="/notes" className={`transition-colors ${isDark ? "hover:text-[#8ed26f]" : "hover:text-[#2f3134]"}`}>
                Notes
              </Link>
              <Link href="/blog" className={`transition-colors ${isDark ? "hover:text-[#8ed26f]" : "hover:text-[#2f3134]"}`}>
                Blog
              </Link>
              </div>
              <button
                type="button"
                onClick={() => setIsDark((prev) => !prev)}
                className={`rounded-md p-1.5 transition-colors ${isDark ? "text-[#8ed26f] hover:bg-[#1d252d]" : "text-[#2f3134] hover:bg-[#e9e3c4]"}`}
                aria-label="Toggle theme"
              >
                {isDark ? <Sun size={14} /> : <Moon size={14} />}
              </button>
            </nav>
            <div className="flex items-center gap-5">
            <Image
              src="/nagi-hq.png"
              alt="Alok "
              width={112}
              height={112}
              quality={100}
              unoptimized
              priority
              sizes="56px"
              className="h-14 w-14 rounded-full border border-[#cfceb5] object-cover"
            />
            <h1 className="text-3xl md:text-4xl font-semibold">Alok</h1>
            </div>
        </header>

        <div className="mt-10 space-y-8">
          <section className="grid gap-4 md:grid-cols-[1.2fr,0.8fr]">
            <div className="p-1">
              <p className={`mt-2 text-lg ${isDark ? "text-[#c8bca5]" : "text-[#64615b]"}`}>
                I enjoy turning research into friendly tools, from agent workflows to applied ML systems, and I love
                reading more about tranformers, LLM training and inference optimization .
              </p>
              <div className="mt-4 flex flex-wrap gap-4 text-base">
                <a href="https://github.com/aalok-p" target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1 transition-colors ${isDark ? "text-[#8ed26f] hover:text-[#a4de8a]" : "text-blue-600 hover:text-blue-700"}`}>
                  GitHub <span aria-hidden="true">↗</span>
                </a>
                <a href="https://www.linkedin.com/in/11alok/" target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1 transition-colors ${isDark ? "text-[#8ed26f] hover:text-[#a4de8a]" : "text-blue-600 hover:text-blue-700"}`}>
                  LinkedIn <span aria-hidden="true">↗</span>
                </a>
                <a href="https://www.kaggle.com/primus11" target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1 transition-colors ${isDark ? "text-[#8ed26f] hover:text-[#a4de8a]" : "text-blue-600 hover:text-blue-700"}`}>
                  Kaggle <span aria-hidden="true">↗</span>
                </a>
                <a href="https://drive.google.com/file/d/1RJ8tCKNiMbT3FOnsGq6nE5xaWxCjjrx1/view?usp=drive_link" target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1 transition-colors ${isDark ? "text-[#8ed26f] hover:text-[#a4de8a]" : "text-blue-600 hover:text-blue-700"}`}>
                  Resume <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
            <div className={`rounded-2xl p-6 shadow-sm ${isDark ? "border border-[#2e3a31] bg-[#1a2228]" : "border border-[#cfceb5] bg-[#f5f5dc]"}`}>
              <p className={`tracking-[0.3em] ${isDark ? "text-[#8ed26f]" : "text-[#8c8779]"}`} style={{ fontSize: "0.800rem" }}>hire me, up for internship</p>
              <div
                ref={contribRef}
                className="mt-4 overflow-x-auto"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none", overscrollBehaviorX: "contain" }}
              >
                {githubData?.contributions ? (
                  <ContributionGraph
                    contributions={githubData.contributions}
                    isDark={isDark}
                  />
                ) : (
                  <p className={`text-sm ${isDark ? "text-[#95a089]" : "text-[#8c8779]"}`}>loading...</p>
                )}
              </div>
            </div>
          </section>

          <section className={`rounded-2xl p-6 shadow-sm ${isDark ? "border border-[#2e3a31] bg-[#1a2228]" : "border border-[#cfceb5] bg-[#f5f5dc]"}`}>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className={`mt-2 text-2xl font-semibold ${isDark ? "text-[#e6dcc8]" : "text-[#2f3134]"}`}>projects & activity</h2>
                <p className={`mt-1 text-base ${isDark ? "text-[#c8bca5]" : "text-[#64615b]"}`}>
                  pinned repositories for{" "}
                  <span className={`font-medium ${isDark ? "text-[#e6dcc8]" : "text-[#2f3134]"}`}>
                    {githubData?.user.login ?? "aalok-p"}
                  </span>
                  .
                </p>
              </div>
              {githubData?.user.avatar_url && (
                <a
                  href={githubData.user.html_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center gap-3 rounded-full px-4 py-2 text-base transition-colors ${isDark ? "border border-[#2e3a31] bg-[#12181d] text-[#c8bca5] hover:text-[#8ed26f]" : "border border-[#c1bda7] bg-[#f3efd5] text-[#64615b] hover:text-[#2f3134]"}`}
                >
                  <Image
                    src={githubData.user.avatar_url}
                    alt={`${githubData.user.login} avatar`}
                    width={40}
                    height={40}
                    className="h-10 w-10 rounded-full border border-[#cfceb5]"
                  />
                  <span>here I am</span>
                </a>
              )}
            </div>
            {githubError && <p className="mt-4 text-base text-rose-600">{githubError}</p>}
            {!githubError && !githubData && (
              <p className={`mt-4 text-base ${isDark ? "text-[#95a089]" : "text-[#8c8779]"}`}>getting there...</p>
            )}
            {githubData && (
              <ul className="mt-6 grid gap-4 md:grid-cols-2">
                {githubData.repos.map((repo) => (
                  <li key={repo.id} className={`rounded-xl p-4 ${isDark ? "border border-[#2e3a31] bg-[#12181d]" : "border border-[#d8d4be] bg-[#f8f4d6]"}`}>
                    <div className="flex items-start justify-between gap-3">
                      <a
                        href={repo.html_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`font-semibold transition-colors ${isDark ? "text-[#e6dcc8] hover:text-[#8ed26f]" : "text-[#2f3134] hover:text-[#7b6f57]"}`}
                      >
                        {repo.name}
                      </a>
                      <span className={`text-xs ${isDark ? "text-[#95a089]" : "text-[#a7a995]"}`}>★ {repo.stargazers_count}</span>
                    </div>
                    <p className={`mt-2 text-base ${isDark ? "text-[#c8bca5]" : "text-[#64615b]"}`}>
                      {repo.description || "No description provided yet."}
                    </p>
                    <div className={`mt-3 flex items-center gap-3 text-xs ${isDark ? "text-[#95a089]" : "text-[#a7a995]"}`}>
                      {repo.language && <span>{repo.language}</span>}
                      <span>Updated {new Date(repo.updated_at).toLocaleDateString()}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section>
            <h2 className={`text-2xl font-semibold ${isDark ? "text-[#e6dcc8]" : "text-[#2f3134]"}`}>Experience</h2>
            <ul className={`mt-4 space-y-3 ${isDark ? "text-[#c8bca5]" : "text-[#64615b]"}`}>
              <li className={`border-l-2 pl-4 transition-colors ${isDark ? "border-[#2e3a31] hover:border-[#8ed26f]" : "border-[#cfceb5] hover:border-[#8c8779]"}`}>
                <span className={`font-medium ${isDark ? "text-[#e6dcc8]" : "text-[#2f3134]"}`}>AI Engineer Intern</span> @ Oxlo.ai{" "}
                <span className={`text-lg ${isDark ? "text-[#95a089]" : "text-[#8c8779]"}`}>[april 26&apos; - july 26&apos;]</span>
              </li>
              <li className={`border-l-2 pl-4 transition-colors ${isDark ? "border-[#2e3a31] hover:border-[#8ed26f]" : "border-[#cfceb5] hover:border-[#8c8779]"}`}>
                <span className={`font-medium ${isDark ? "text-[#e6dcc8]" : "text-[#2f3134]"}`}>Machine Learning Intern</span> @ AlaricTech{" "}
                <span className={`text-lg ${isDark ? "text-[#95a089]" : "text-[#8c8779]"}`}>[oct 25&apos; - dec 25&apos;]</span>
              </li>
              <li className={`border-l-2 pl-4 transition-colors ${isDark ? "border-[#2e3a31] hover:border-[#8ed26f]" : "border-[#cfceb5] hover:border-[#8c8779]"}`}>
                <span className={`font-medium ${isDark ? "text-[#e6dcc8]" : "text-[#2f3134]"}`}>AR Developer</span> @ GDG KIET{" "}
                <span className={`text-lg ${isDark ? "text-[#95a089]" : "text-[#8c8779]"}`}>[jan 24&apos; - jan 25&apos;]</span>
              </li>
              <li className={`border-l-2 pl-4 transition-colors ${isDark ? "border-[#2e3a31] hover:border-[#8ed26f]" : "border-[#cfceb5] hover:border-[#8c8779]"}`}>
                <span className={`font-medium ${isDark ? "text-[#e6dcc8]" : "text-[#2f3134]"}`}>Intern</span> @ TBI KIET{" "}
                <span className={`text-lg ${isDark ? "text-[#95a089]" : "text-[#8c8779]"}`}>[may 24&apos; - june 24&apos;]</span>
              </li>
              <li className={`border-l-2 pl-4 transition-colors ${isDark ? "border-[#2e3a31] hover:border-[#8ed26f]" : "border-[#cfceb5] hover:border-[#8c8779]"}`}>
                <span className={`font-medium ${isDark ? "text-[#e6dcc8]" : "text-[#2f3134]"}`}>Gaudmire</span> @ buildspace{" "}
                <span className={`text-lg ${isDark ? "text-[#95a089]" : "text-[#8c8779]"}`}>[may 24&apos; - july 24&apos;]</span>
              </li>
            </ul>
          </section>

          <section>
            <h2 className={`text-2xl font-semibold ${isDark ? "text-[#e6dcc8]" : "text-[#2f3134]"}`}>Projects</h2>
            <ul className={`mt-4 space-y-4 ${isDark ? "text-[#c8bca5]" : "text-[#64615b]"}`}>
              <li>
                <a
                  href="https://pypi.org/project/oc-rox/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`font-semibold transition-colors ${isDark ? "text-[#e6dcc8] hover:text-[#8ed26f]" : "text-[#2f3134] hover:text-[#7b6f57]"}`}
                >
                  oc-rox
                </a>
                <ul className="mt-1 text-base">
                  <li>control and manage opencode sessions from your own telegram bot. </li>
                  <li>orchestrates persistent agent session inside tmux for easier control from telegram.</li>
                </ul>
              </li>
              <li>
                <a
                  href="https://aalok-p.github.io/mini_ghost/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`font-semibold transition-colors ${isDark ? "text-[#e6dcc8] hover:text-[#8ed26f]" : "text-[#2f3134] hover:text-[#7b6f57]"}`}
                >
                  mini_ghost
                </a>
                <ul className="mt-1 text-base">
                  <li>Extract production LLM prompts from SigNoz, replay them against cheaper.</li>
                  <li>mini_ghost turns SigNoz from a passive cost tracker into an active cost optimizer.</li>
                </ul>
              </li>
              <li>
                <a
                  href="https://career-compassos.lovable.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`font-semibold transition-colors ${isDark ? "text-[#e6dcc8] hover:text-[#8ed26f]" : "text-[#2f3134] hover:text-[#7b6f57]"}`}
                >
                  carrer compass OS
                </a>
                <ul className="mt-1 text-base">
                  <li>resume auditor and optimizer for a particular job description.</li>
                </ul>
              </li>
              <li>
                <a
                  href="https://aaloksan-kernel.hf.space/ui/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`font-semibold transition-colors ${isDark ? "text-[#e6dcc8] hover:text-[#8ed26f]" : "text-[#2f3134] hover:text-[#7b6f57]"}`}
                >
                  Kernel Writer
                </a>
                <ul className="mt-1 text-base">
                  <li>converts raw cuda kernel code into peak perfoming CUDA kernel code across training epsidoes.</li>
                  <li>grading framework with rule-based check for RL agent with weighted reward calculation. </li>
                </ul>
              </li>
              <li>
                <a
                  href="https://github.com/aalok-p/watcher"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`font-semibold transition-colors ${isDark ? "text-[#e6dcc8] hover:text-[#8ed26f]" : "text-[#2f3134] hover:text-[#7b6f57]"}`}
                >
                  Watcher - GPU Visualizer 
                </a>
                <ul className="mt-1 text-base">
                  <li>built for linux to visualize GPU usage (VRAM, Temperature, Gpu util and Power).</li>
                  <li>diagnoses bottlenecks, and explains fixes in plain English.</li>
                </ul>
              </li>
              <li>
                <a
                  href="https://www.meera.social/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`font-semibold transition-colors ${isDark ? "text-[#e6dcc8] hover:text-[#8ed26f]" : "text-[#2f3134] hover:text-[#7b6f57]"}`}
                >
                  MEERA - AI Companion
                </a>
                <ul className="mt-1 text-base">
                  <li>it isn&apos;t just another chatbot. It&apos;s an emotional companion made to truly listen and remembers about user.</li>
                  <li>uses fine tunned Qwen3-32B with qlora adapters for empathetic dialogue.</li>
                </ul>
              </li>
              <li>
                <a
                  href="https://github.com/aalok-p/SAR-image-Colorization"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`font-semibold transition-colors ${isDark ? "text-[#e6dcc8] hover:text-[#8ed26f]" : "text-[#2f3134] hover:text-[#7b6f57]"}`}
                >
                  SAR image Colorization
                </a>
                <ul className="mt-1 text-base">
                  <li>uses conditional GAN combining a ResUNet generator and PatchGAN discrimator to convert noisy sar(grey) images into colored rgb images.</li>
                  <li>have multi-term objective (L1 reconstruction loss with weight 100) to stabilize supervised SAR–RGB translation.</li>
                </ul>
              </li>
              <li>
                <a
                  href="https://github.com/aalok-p/Pratham"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`font-semibold transition-colors ${isDark ? "text-[#e6dcc8] hover:text-[#8ed26f]" : "text-[#2f3134] hover:text-[#7b6f57]"}`}
                >
                  Pratham
                </a>
                <ul className="mt-1 text-base">
                  <li>a custom CNN to classify MRI scans for brain tumor detection with high accuracy.</li>
                  <li>integrated grad-cam visualizer for easier interpretion, with 2d-1d transformation pipeline.</li>
                </ul>
              </li>
              <li>
                <a
                  href="https://github.com/Avdhesh-Varshney/AI-Code"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`font-semibold transition-colors ${isDark ? "text-[#e6dcc8] hover:text-[#8ed26f]" : "text-[#2f3134] hover:text-[#7b6f57]"}`}
                >
                  AI-Code
                </a>
                <p className="mt-1 text-base">an open-source project designed to help individuals learn and understand fundamental code implementations of various AI algorithms</p>
              </li>
              <li>
                <a
                  href="https://github.com/aalok-p/wordpiece_tokenizer_game"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`font-semibold transition-colors ${isDark ? "text-[#e6dcc8] hover:text-[#8ed26f]" : "text-[#2f3134] hover:text-[#7b6f57]"}`}
                >
                  wordpiece_tokenizer_game
                </a>
                <p className="mt-1 text-base">mutated word puzzle game built around tokenization concepts.</p>
              </li>
              
            </ul>
          </section>

          <section className="space-y-8">
            <div>
              <h2 className={`text-2xl font-semibold ${isDark ? "text-[#e6dcc8]" : "text-[#2f3134]"}`}>things I am learning</h2>
              <p className={`mt-2 text-base ${isDark ? "text-[#c8bca5]" : "text-[#64615b]"}`}>
                you will find me learning LLM training, inference optimization and a lot of kernel code, also learning about what a frontier labs require, If I am not learning and creating then you can find me in 9-5 lec    (ps- sed emoji).
              </p>
            </div>
            <div>
              <h2 className={`text-2xl font-semibold ${isDark ? "text-[#e6dcc8]" : "text-[#2f3134]"}`}>let&apos;s connect</h2>
              <p className={`mt-2 text-base ${isDark ? "text-[#c8bca5]" : "text-[#64615b]"}`}>
                <a
                  href="mailto:alok28pa@gmail.com"
                  className={`${isDark ? "text-[#8ed26f]" : "text-blue-600"} underline underline-offset-2`}
                >
                  email
                </a>{" "}
                or{" "}
                <a
                  href="https://x.com/the_neuralgeek"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${isDark ? "text-base text-[#8ed26f]" : "text-blue-600"} underline underline-offset-2`}
                >
                  X
                </a>{" "}
                work best for me; I&apos;ll get back to you as soon as I can.
              </p>
              <p className={`mt-2 text-base ${isDark ? "text-[#c8bca5]" : "text-[#64615b]"}`}>
                Hmm... what else?
              </p>
              <p className={`mt-2 text-base ${isDark ? "text-[#c8bca5]" : "text-[#64615b]"}`}>
                You can also check out my{" "}
                <a
                  href="#"
                  className={`${isDark ? "text-base text-[#8ed26f]" : "text-blue-600"} underline underline-offset-2`}
                >
                  blog
                </a>{" "}
                for project updates and worklogs, or just throw me a message on the aforementioned links if you wanna chat about stuff :)
              </p>
            </div>
          </section>
        </div>
        </div>
      </main>
    </div>
  )
}
