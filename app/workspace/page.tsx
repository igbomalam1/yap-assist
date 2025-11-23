"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { CommentInput } from "@/components/workspace/comment-input"
import { LinkInput } from "@/components/workspace/link-input"
import { TaskCard } from "@/components/workspace/task-card"
import { Card, CardContent } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"

interface Task {
  url: string
  comment: string
  completed: boolean
}

export default function WorkspacePage() {
  const router = useRouter()
  const { userId, xHandle, isLoading } = useAuth()
  const { toast } = useToast()
  const [comments, setComments] = useState<string[]>([])
  const [urls, setUrls] = useState<string[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [followOpen, setFollowOpen] = useState(false)

  // Load from localStorage on mount
  useEffect(() => {
    if (!isLoading && !userId) {
      router.push("/")
      return
    }

    if (userId) {
      const stored = localStorage.getItem(`yapsweep_workspace_${userId}`)
      if (stored) {
        const { comments: storedComments, urls: storedUrls, tasks: storedTasks } = JSON.parse(stored)
        setComments(storedComments || [])
        setUrls(storedUrls || [])
        setTasks(storedTasks || [])
      }
      const followFlag = localStorage.getItem("yapsweep_follow_prompt_done")
      if (!followFlag) {
        setFollowOpen(true)
      }
    }
  }, [userId, isLoading, router])

  // Save to localStorage whenever state changes
  useEffect(() => {
    if (userId) {
      localStorage.setItem(`yapsweep_workspace_${userId}`, JSON.stringify({ comments, urls, tasks }))
    }
  }, [comments, urls, tasks, userId])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    )
  }

  const handleAddComments = (newComments: string[]) => {
    setComments([...comments, ...newComments])
  }

  const handleAddUrls = (newUrls: string[]) => {
    setUrls([...urls, ...newUrls])
  }

  const handleGenerateTasks = async () => {
    if (comments.length === 0 || urls.length === 0) {
      return
    }

    setIsGenerating(true)

    // Create tasks by assigning each URL one comment sequentially
    const newTasks: Task[] = urls.map((url, idx) => ({
      url,
      comment: comments[idx % comments.length],
      completed: false,
    }))

    setTasks(newTasks)

    // Log analytics
    try {
      await fetch("/api/analytics/log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      })
    } catch (err) {
      console.error("Failed to log analytics")
    }

    try {
      localStorage.setItem("yapsweep_comments", JSON.stringify(comments))
      localStorage.setItem("yapsweep_links", JSON.stringify(urls))
    } catch {}

    toast({ title: "Tasks generated", description: `${newTasks.length} ready` })

    setIsGenerating(false)
  }

  const handleCommentClick = (index: number) => {
    setTasks((prev) => prev.map((task, i) => (i === index ? { ...task, completed: true } : task)))
    toast({ title: "Task completed" })
  }

  const handleClearAll = () => {
    if (confirm("Clear all data? This cannot be undone.")) {
      setComments([])
      setUrls([])
      setTasks([])
      localStorage.removeItem(`yapsweep_workspace_${userId}`)
    }
  }

  const handleLogout = () => {
    router.push("/")
  }

  const completedCount = tasks.filter((t) => t.completed).length

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">YapSweep</h1>
            <p className="text-sm text-muted-foreground">@{xHandle}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleClearAll}>
              Clear All
            </Button>
            <Button variant="ghost" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Left Column - Inputs */}
          <div className="md:col-span-1 space-y-4">
            <Card className="border-0 shadow-sm">
              <CardContent className="p-3 text-xs text-amber-700 dark:text-amber-300">
                Please give time on each engagement to avoid suspension from X..
              </CardContent>
            </Card>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <Button onClick={() => router.push("/retweet")} variant="outline" className="w-full" size="sm">
                Do Retweet Only Tasks Here
              </Button>
              <Button onClick={() => router.push("/like")} variant="outline" className="w-full" size="sm">
                Do Like Only Tasks Here
              </Button>
            </div>
            <CommentInput onAddMany={handleAddComments} comments={comments} />
            <LinkInput onAdd={handleAddUrls} onGenerate={handleGenerateTasks} urlCount={urls.length} />
          </div>

          {/* Right Column - Tasks */}
          <div className="md:col-span-2 space-y-4">
            {/* Generate Button */}
            {tasks.length === 0 && (
              <Card className="border-0 shadow-sm">
                <CardContent className="p-6 text-center space-y-4">
                  <p className="text-sm text-muted-foreground">Add comments and paste tweet links to get started</p>
                </CardContent>
              </Card>
            )}

            {/* Tasks */}
            {tasks.length > 0 && (
              <>
                <Card className="border-0 shadow-sm">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          {completedCount} of {tasks.length} completed
                        </p>
                      </div>
                      <Button onClick={handleGenerateTasks} variant="outline" size="sm" disabled={isGenerating}>
                        Generate More Tasks
                      </Button>
                    </div>
                    <div className="mt-3 h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all"
                        style={{ width: `${(completedCount / tasks.length) * 100}%` }}
                      />
                    </div>
                  </CardContent>
                </Card>

                <div className="space-y-3">
                  {tasks.map((task, idx) => (
                    <TaskCard
                      key={idx}
                      url={task.url}
                      comment={task.comment}
                      index={idx}
                      isCompleted={task.completed}
                      onComment={handleCommentClick}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
        <Dialog open={followOpen} onOpenChange={(open) => setFollowOpen(open || !!localStorage.getItem("yapsweep_follow_prompt_done"))}>
          <DialogContent showCloseButton={false}>
            <DialogHeader>
              <DialogTitle>Follow Dev</DialogTitle>
              <DialogDescription>Support the project by following @igbomalam</DialogDescription>
            </DialogHeader>
            <div className="space-y-3">
              <Button
                className="w-full"
                onClick={() => {
                  window.open("https://x.com/intent/follow?screen_name=igbomalam", "_blank")
                  localStorage.setItem("yapsweep_follow_prompt_done", "true")
                  setFollowOpen(false)
                }}
              >
                Follow Dev
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
