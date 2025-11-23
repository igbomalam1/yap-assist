"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { extractTwitterUrls } from "@/lib/utils/url-parser"
import { useToast } from "@/hooks/use-toast"

interface LinkInputProps {
  onAdd: (urls: string[]) => void
  onGenerate?: () => void
  urlCount: number
}

export function LinkInput({ onAdd, onGenerate, urlCount }: LinkInputProps) {
  const [input, setInput] = useState("")
  const [error, setError] = useState("")
  const { toast } = useToast()

  const handleParse = () => {
    if (!input.trim()) {
      setError("Please paste chat logs")
      return
    }

    const urls = extractTwitterUrls(input)
    if (urls.length === 0) {
      setError("No valid X.com URLs found. Make sure you paste chat logs containing tweet links.")
      return
    }

    onAdd(urls)
    setInput("")
    setError("")
    toast({ title: "Links parsed", description: `${urls.length} ready` })
  }

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader>
        <CardTitle className="text-lg">Add Tweet Links</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2">
          <Textarea
            placeholder="Paste your chat logs here. We'll extract X.com URLs automatically..."
            value={input}
            onChange={(e) => {
              setInput(e.target.value)
              setError("")
            }}
            className="h-32 sm:h-40 overflow-y-auto overflow-x-hidden break-words whitespace-pre-wrap resize-none font-mono text-xs w-full"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <Button onClick={handleParse} variant="outline" className="w-full" type="button">
              Parse Links
            </Button>
            {onGenerate && (
              <Button onClick={onGenerate} variant="default" className="w-full" type="button">
                Generate Tasks
              </Button>
            )}
          </div>
        </div>

        {error && (
          <div className="p-3 bg-destructive/10 border border-destructive/20 rounded text-xs text-destructive">
            {error}
          </div>
        )}

        {urlCount > 0 && (
          <div className="p-3 bg-primary/10 border border-primary/20 rounded">
            <p className="text-sm font-medium text-primary">{urlCount} tweet{urlCount !== 1 ? "s" : ""} ready</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
