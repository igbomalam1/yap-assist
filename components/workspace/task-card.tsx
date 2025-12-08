"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { normalizeTwitterUrl } from "@/lib/utils/url-parser"

interface TaskCardProps {
  url: string
  comment: string
  index: number
  isCompleted: boolean
  onComment: (index: number) => void
  disabled?: boolean
}

export function TaskCard({ url, comment, index, isCompleted, onComment, disabled }: TaskCardProps) {
  const [isHovered, setIsHovered] = useState(false)
  const normalizedUrl = normalizeTwitterUrl(url)
  const { toast } = useToast()

  const handleComment = () => {
    const statusMatch = normalizedUrl.match(/status\/(\d+)/)
    const intentMatch = normalizedUrl.match(/tweet_id=(\d+)/)
    const tweetId = statusMatch?.[1] || intentMatch?.[1]
    if (!tweetId) {
      toast({ title: "Invalid tweet link" })
      return
    }
    const commentText = encodeURIComponent(comment)
    const intentUrl = `https://x.com/intent/tweet?in_reply_to=${tweetId}&text=${commentText}`
    window.open(intentUrl, "_blank")
    onComment(index)
    toast({ title: "Comment opened" })
  }

  return (
    <Card
      className={`border-0 transition-all ${
        isCompleted ? "bg-green-50 dark:bg-green-950 shadow-sm" : "shadow-sm hover:shadow-md"
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <CardContent className="p-4 space-y-3">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1 flex-1 min-w-0">
              <p className="text-xs font-medium text-muted-foreground">Task {index + 1}</p>
              <p className="text-xs text-foreground truncate overflow-hidden text-ellipsis whitespace-nowrap max-w-full">{normalizedUrl}</p>
            </div>
            {isCompleted && <div className="text-xs font-semibold text-green-600 dark:text-green-400">✓ Done</div>}
          </div>

          <div className="p-2 bg-muted rounded text-xs leading-relaxed text-foreground max-h-24 overflow-auto break-words">{comment}</div>
        </div>

        <Button
          onClick={handleComment}
          disabled={isCompleted || !!disabled}
          variant={isCompleted ? "secondary" : "default"}
          size="sm"
          className="w-full"
        >
          {isCompleted ? "Completed" : "Open & Comment"}
        </Button>
      </CardContent>
    </Card>
  )
}
