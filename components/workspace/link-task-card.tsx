"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { normalizeTwitterUrl } from "@/lib/utils/url-parser"

interface LinkTaskCardProps {
  url: string
  type: "like" | "retweet" | "follow"
  onCompleted?: () => void
  onAction?: () => void
  disabled?: boolean
  index?: number
}

export function LinkTaskCard({ url, type, onCompleted, onAction, disabled, index }: LinkTaskCardProps) {
  const [completed, setCompleted] = useState(false)
  const normalizedUrl = normalizeTwitterUrl(url)
  const { toast } = useToast()

  const handleAction = () => {
    if (disabled || completed) return
    let intentUrl = ""
    if (normalizedUrl.includes("/intent/")) {
      intentUrl = normalizedUrl
    } else if (type === "retweet" || type === "like") {
      const tweetId = normalizedUrl.split("/").pop()
      intentUrl =
        type === "retweet"
          ? `https://x.com/intent/retweet?tweet_id=${tweetId}`
          : `https://x.com/intent/like?tweet_id=${tweetId}`
    } else {
      const parts = normalizedUrl.split("/")
      const screenName = parts[3] || parts[parts.length - 1]
      intentUrl = `https://x.com/intent/follow?screen_name=${screenName}`
    }
    window.open(intentUrl, "_blank")
    onAction && onAction()
    setCompleted(true)
    onCompleted && onCompleted()
    toast({ title: type === "retweet" ? "Retweet opened" : type === "like" ? "Like opened" : "Follow opened" })
  }

  return (
    <Card className={`border-0 transition-all ${completed ? "bg-green-50 dark:bg-green-950 shadow-sm" : "shadow-sm"}`}>
      <CardContent className="p-4 space-y-3">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1 flex-1 min-w-0">
              <p className="text-xs font-medium text-muted-foreground">Task {typeof index === "number" ? index + 1 : ""}</p>
              <p className="text-xs text-foreground truncate overflow-hidden text-ellipsis whitespace-nowrap max-w-full">{normalizedUrl}</p>
            </div>
            {completed && <div className="text-xs font-semibold text-green-600 dark:text-green-400">✓ Done</div>}
          </div>
        </div>
        <Button
          onClick={handleAction}
          disabled={completed || !!disabled}
          variant={completed ? "secondary" : "default"}
          size="sm"
          className="w-full"
          type="button"
        >
          {completed ? "Completed" : type === "retweet" ? "Retweet" : type === "like" ? "Like" : "Follow"}
        </Button>
      </CardContent>
    </Card>
  )
}
