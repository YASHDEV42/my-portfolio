"use client"

import Image from "next/image"
import { useState } from "react"
import { ArrowUpRight, Play } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import type { ProjectVideo } from "@/lib/site"
import { BrowserFrame, displayHost } from "./browser-frame"
import { useMediaQuery } from "./use-media-query"

const videoKey = (video: ProjectVideo) => video.file ?? video.youtubeId

export function ProjectMedia({
  name,
  image,
  videos,
  url,
}: {
  name: string
  image: string
  videos?: ProjectVideo[]
  /** Live URL — its host is shown in the frame's title bar. */
  url?: string
}) {
  const t = useTranslations("Media")
  const locale = useLocale()
  // Phones get the vertical cut, larger screens the 16:9 one.
  const vertical = useMediaQuery("(max-width: 639px)")
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null)
  const activeVideo = videos?.find((video) => videoKey(video) === activeVideoId)
  const firstVideo = videos?.[0]
  const host = url ? displayHost(url) : undefined

  if (!firstVideo) {
    return (
      <BrowserFrame label={host} className="mt-10">
        <div className="relative aspect-video overflow-hidden">
          <Image
            src={image || "/placeholder.svg"}
            alt={t("interfaceAlt", { name })}
            fill
            sizes="(max-width: 1024px) 100vw, 1024px"
            className="object-cover object-top"
            priority
          />
        </div>
      </BrowserFrame>
    )
  }

  return (
    <div className="mt-10">
      <BrowserFrame label={host}>
        <div
          className={`relative overflow-hidden ${
            activeVideo?.file ? "aspect-[9/16] sm:aspect-video" : "aspect-video"
          }`}
        >
          {activeVideo?.file ? (
            <video
              key={activeVideo.file}
              src={`${activeVideo.file}-${locale}-${vertical ? "vertical" : "wide"}.mp4`}
              aria-label={`${name} — ${activeVideo.label}`}
              className="absolute inset-0 h-full w-full object-contain"
              controls
              autoPlay
              playsInline
            />
          ) : activeVideo ? (
            <iframe
              key={activeVideo.youtubeId}
              src={`https://www.youtube-nocookie.com/embed/${activeVideo.youtubeId}`}
              title={`${name} — ${activeVideo.label}`}
              className="absolute inset-0 h-full w-full"
              loading="lazy"
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          ) : (
            <>
              <Image
                src={image || "/placeholder.svg"}
                alt={t("interfaceAlt", { name })}
                fill
                sizes="(max-width: 1024px) 100vw, 1024px"
                className="object-cover object-top"
                priority
              />
              <div className="absolute inset-0 bg-background/35" aria-hidden="true" />
              <button
                type="button"
                onClick={() => setActiveVideoId(videoKey(firstVideo))}
                className="group absolute inset-0 flex flex-col items-center justify-center gap-3 text-foreground"
                aria-label={t("load", { label: firstVideo.label, name })}
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-accent text-accent-foreground shadow-2xl transition-transform duration-300 group-hover:scale-110">
                  <Play className="ms-1 h-6 w-6 fill-current rtl:rotate-180" aria-hidden="true" />
                </span>
                <span className="rounded-full bg-background/80 px-4 py-2 text-sm font-medium leading-relaxed backdrop-blur-sm">
                  {t("play", { label: firstVideo.label })}
                </span>
              </button>
            </>
          )}
        </div>
      </BrowserFrame>

      {/* A hosted video follows the site language, so there is nothing to pick. */}
      {videos.some((video) => video.youtubeId) && <div className="mt-4 flex flex-wrap items-center gap-3">
        <span className="label me-1 text-muted-foreground">{videos.length > 1 ? t("demoVideos") : t("demoVideo")}</span>
        {videos.map((video) => (
          <button
            key={videoKey(video)}
            type="button"
            onClick={() => setActiveVideoId(videoKey(video))}
            aria-pressed={activeVideoId === videoKey(video)}
            className={`rounded-full border px-3 py-1.5 text-sm leading-relaxed transition-colors ${
              activeVideoId === videoKey(video)
                ? "border-accent bg-accent text-accent-foreground"
                : "border-border text-muted-foreground hover:border-accent hover:text-accent"
            }`}
          >
            {video.label}
          </button>
        ))}
        {videos.map((video) => video.url && (
          <a
            key={`${videoKey(video)}-fallback`}
            href={video.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-accent"
          >
            {t("watch", { label: video.label })}
            <ArrowUpRight className="h-3.5 w-3.5 rtl:rotate-[-90deg]" aria-hidden="true" />
          </a>
        ))}
      </div>}
    </div>
  )
}
