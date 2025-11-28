"use client"

import { useState, useEffect } from "react"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
 
import { extractTwitterUrls } from "@/lib/utils/url-parser"
import { LinkTaskCard } from "@/components/workspace/link-task-card"

export default function RetweetTasksPage() {
  const [input, setInput] = useState("")
  const [urls, setUrls] = useState<string[]>([])
  const [completed, setCompleted] = useState<number>(0)
  
  

  

  useEffect(() => {
    const saved = localStorage.getItem("yapsweep_retweet_state")
    if (saved) {
      const s = JSON.parse(saved)
      setInput(s.input || "")
      setUrls(s.urls || [])
      setCompleted(s.completed || 0)
    }
  }, [])

  

  useEffect(() => {
    localStorage.setItem("yapsweep_retweet_state", JSON.stringify({ input, urls, completed }))
  }, [input, urls, completed])

  const handleParse = () => {
    const found = extractTwitterUrls(input)
    setUrls(found)
    setCompleted(0)
  }

  const handleClearAll = () => {
    if (confirm("Clear all Retweet tasks? This cannot be undone.")) {
      setInput("")
      setUrls([])
      setCompleted(0)
      localStorage.removeItem("yapsweep_retweet_state")
    }
  }

  

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted p-4">
      <div className="max-w-3xl mx-auto space-y-6">
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Retweet Tasks</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Textarea
              placeholder="Paste links here. We'll extract X.com URLs automatically..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="h-32 sm:h-40 overflow-y-auto overflow-x-hidden break-words whitespace-pre-wrap resize-none font-mono text-xs w-full"
            />
            <div className="flex flex-col sm:flex-row gap-2">
              <Button onClick={handleParse} variant="outline" className="w-full bg-transparent" type="button">
                Parse Links
              </Button>
              <Button onClick={handleClearAll} variant="outline" className="w-full bg-transparent" type="button">
                Clear All
              </Button>
            </div>
            {urls.length > 0 && (
              <div className="p-3 bg-primary/10 border border-primary/20 rounded">
                <p className="text-sm font-medium text-primary">{urls.length} tweet{urls.length !== 1 ? "s" : ""} ready</p>
              </div>
            )}
            {urls.length > 0 && (
              <div className="p-4 border rounded-md bg-muted/30 space-y-2">
                <p className="text-sm font-semibold text-foreground">
                  {completed} of {urls.length} completed
                </p>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary transition-all" style={{ width: `${(completed / urls.length) * 100}%` }} />
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        

        {urls.length > 0 && (
          <div className="space-y-3">
            {urls.map((url, idx) => (
              <LinkTaskCard
                key={idx}
                url={url}
                type="retweet"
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