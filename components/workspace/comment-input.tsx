"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { extractComments } from "@/lib/utils/comment-parser"
import { useToast } from "@/hooks/use-toast"

interface CommentInputProps {
  onAddMany: (comments: string[]) => void
  comments: string[]
}

export function CommentInput({ onAddMany, comments }: CommentInputProps) {
  const [input, setInput] = useState(`You are to generate bullish, positive, long-term–focused comments about a project’s growth and potential.
Rules:

1. Always respond with numbered comments only.

2. No intro, no outro, no explanation—just the comments.

3. When I type a number (e.g., ‘20’, ‘30’, ‘50’), you generate that exact number of comments.

4. Each comment should be bullish, original, and 2–4 lines long.

5. No hashtags, no emojis, no summaries.

6. Always start directly from 1 every time I request a batch.


When I type a number, immediately generate the comments in the correct format.`)
  const { toast } = useToast()

  const handleParse = () => {
    const parsed = extractComments(input)
    if (parsed.length > 0) {
      onAddMany(parsed)
      setInput("")
      toast({ title: "Comments parsed", description: `${parsed.length} ready` })
    }
  }

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader>
        <CardTitle className="text-lg">Prepared Comments</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2">
          <Textarea
            placeholder="Paste numbered comments or edit the prompt..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === "Enter" && e.ctrlKey) handleParse()
            }}
            className="h-32 sm:h-40 overflow-y-auto overflow-x-hidden break-words whitespace-pre-wrap resize-none w-full"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <Button onClick={handleParse} variant="outline" className="w-full" type="button">
              Parse Comments
            </Button>
            <Button
              onClick={() => navigator.clipboard.writeText(input)}
              variant="outline"
              className="w-full"
              type="button"
              onMouseDown={() => toast({ title: "Prompt copied" })}
            >
              Copy Prompt
            </Button>
          </div>
        </div>

        {comments.length > 0 && (
          <div className="p-3 bg-primary/10 border border-primary/20 rounded">
            <p className="text-sm font-medium text-primary">
              {comments.length} comment{comments.length !== 1 ? "s" : ""} ready
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
