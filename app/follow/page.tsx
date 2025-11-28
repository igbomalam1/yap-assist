"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
 
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { LinkTaskCard } from "@/components/workspace/link-task-card"
import { extractTwitterHandles } from "@/lib/utils/url-parser"

export default function FollowTasksPage() {
  const [input, setInput] = useState("")
  const [handles, setHandles] = useState<string[]>([])
  const [completed, setCompleted] = useState<number>(0)
  
  

  

  useEffect(() => {
    const saved = localStorage.getItem("yapsweep_follow_state")
    if (saved) {
      const s = JSON.parse(saved)
      setInput(s.input || "")
      setHandles(s.handles || [])
      setCompleted(s.completed || 0)
    }
  }, [])

  

  useEffect(() => {
    localStorage.setItem("yapsweep_follow_state", JSON.stringify({ input, handles, completed }))
  }, [input, handles, completed])

  const handleParse = () => {
    const found = extractTwitterHandles(input)
    setHandles(found)
    setCompleted(0)
  }

  const handleClearAll = () => {
    if (confirm("Clear all Follow tasks? This cannot be undone.")) {
      setInput("")
      setHandles([])
      setCompleted(0)
      localStorage.removeItem("yapsweep_follow_state")
    }
  }

  

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted p-4">
      <div className="max-w-3xl mx-auto space-y-6">
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Follow Tasks</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Textarea
              placeholder="Paste X handles (e.g. @user) or profile links (x.com/user)..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="h-32 sm:h-40 overflow-y-auto overflow-x-hidden break-words whitespace-pre-wrap resize-none font-mono text-xs w-full"
            />
            <div className="flex flex-col sm:flex-row gap-2">
              <Button onClick={handleParse} variant="outline" className="w-full bg-transparent" type="button">
                Parse Handles
              </Button>
              <Button onClick={handleClearAll} variant="outline" className="w-full bg-transparent" type="button">
                Clear All
              </Button>
            </div>
            {handles.length > 0 && (
              <div className="p-3 bg-primary/10 border border-primary/20 rounded">
                <p className="text-sm font-medium text-primary">{handles.length} handle{handles.length !== 1 ? "s" : ""} ready</p>
              </div>
            )}
            {handles.length > 0 && (
              <div className="p-4 border rounded-md bg-muted/30 space-y-2">
                <p className="text-sm font-semibold text-foreground">
                  {completed} of {handles.length} completed
                </p>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary transition-all" style={{ width: `${(completed / handles.length) * 100}%` }} />
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        

        {handles.length > 0 && (
          <div className="space-y-3">
            {handles.map((h, idx) => (
              <LinkTaskCard
                key={idx}
                url={`https://x.com/${h}`}
                type="follow"
                index={idx}
                
                onCompleted={() => setCompleted((c) => c + 1)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}