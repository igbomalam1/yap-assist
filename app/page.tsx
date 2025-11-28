"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog"

export default function LandingPage() {
  const router = useRouter()
  const [xHandle, setXHandle] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [tutorialOpen, setTutorialOpen] = useState(true)

  useEffect(() => {
    const dismissed = localStorage.getItem("yapsweep_tutorial_dismissed") === "true"
    if (dismissed) setTutorialOpen(false)
  }, [])

  

  const handleGetStarted = async () => {
    router.push("/workspace")
  }

  const handleVerify = async () => {
    if (!keyInput.trim()) {
      setVerifyError("Enter your key")
      return
    }
    setVerifyLoading(true)
    setVerifyError("")
    try {
      const res = await fetch("/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ xHandle: xHandle.trim(), accessKey: keyInput.trim() }),
      })
      if (!res.ok) {
        setVerifyError("Invalid key for handle")
        return
      }
      const data = await res.json()
      login(xHandle.trim(), keyInput.trim(), data.userId)
      setVerifyOpen(false)
      router.push("/workspace")
    } catch (e) {
      setVerifyError("Verification failed")
    } finally {
      setVerifyLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="border-0 shadow-lg">
          <CardHeader className="space-y-2 text-center">
            <CardTitle className="text-3xl font-bold">YapSweep</CardTitle>
            <CardDescription className="text-base">Automate your X engagement at scale</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            

            {error && (
              <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md text-sm text-destructive">
                {error}
              </div>
            )}

            <Button onClick={handleGetStarted} disabled={loading} className="w-full h-10 font-semibold">
              {loading ? "Getting Started..." : "Get Started"}
            </Button>

            <div className="text-center text-xs text-muted-foreground">
              <a href="https://x.com/igbomalam" target="_blank" rel="noreferrer noopener" className="underline">
                developed by DevI
              </a>
              <span className="mx-2">·</span>
              <Button variant="link" className="p-0 h-auto" onClick={() => setTutorialOpen(true)}>
                Watch Tutorial
              </Button>
            </div>

            <div className="pt-4 space-y-3 border-t border-border">
              <h3 className="font-semibold text-sm">How it works:</h3>
              <ul className="text-xs text-muted-foreground space-y-2">
                <li className="flex gap-2">
                  <span className="font-bold text-primary">1</span>
                  <span>Enter your X handle and get your unique key</span>
                </li>
                <li className="flex gap-2">
                  <span className="font-bold text-primary">2</span>
                  <span>Add comments and paste tweet links</span>
                </li>
                <li className="flex gap-2">
                  <span className="font-bold text-primary">3</span>
                  <span>Click to reply to each tweet</span>
                </li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <Dialog open={tutorialOpen} onOpenChange={(o) => setTutorialOpen(o)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>How to use YapSweep</DialogTitle>
            <DialogDescription>Quick walkthrough video</DialogDescription>
          </DialogHeader>
          <p className="text-xs text-muted-foreground">Please nlarge the video to view it clearer</p>
          <div className="aspect-video w-full">
            <iframe
              className="w-full h-full rounded"
              src="https://www.youtube.com/embed/hiFhJyXSmEo"
              title="YapSweep Tutorial"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
          <div className="flex gap-2 pt-2">
            <Button className="w-full" variant="outline" onClick={() => setTutorialOpen(false)}>Close</Button>
            <Button
              className="w-full"
              variant="ghost"
              onClick={() => {
                localStorage.setItem("yapsweep_tutorial_dismissed", "true")
                setTutorialOpen(false)
              }}
            >
              Don't show again
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
