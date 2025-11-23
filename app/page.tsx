"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"

export default function LandingPage() {
  const router = useRouter()
  const { login, userId } = useAuth()
  const [xHandle, setXHandle] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [verifyOpen, setVerifyOpen] = useState(false)
  const [keyInput, setKeyInput] = useState("")
  const [verifyError, setVerifyError] = useState("")
  const [verifyLoading, setVerifyLoading] = useState(false)

  if (userId) {
    router.push("/workspace")
    return null
  }

  const handleGetStarted = async () => {
    if (!xHandle.trim()) {
      setError("Please enter your X handle")
      return
    }

    setLoading(true)
    setError("")

    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ xHandle: xHandle.trim() }),
      })

      if (!response.ok) throw new Error("Failed to create user")

      setVerifyOpen(true)
    } catch (err) {
      setError("Failed to get started. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleVerify = async () => {
    if (!keyInput.trim()) {
      setVerifyError("Enter your key")
      return
    }
    setVerifyLoading(true)
    setVerifyError("")
    try {
      const res = await fetch("/api/auth/verify", {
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
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Your X Handle</label>
              <Input
                placeholder="@yourhandle"
                value={xHandle}
                onChange={(e) => setXHandle(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleGetStarted()}
                disabled={loading}
                className="h-10"
              />
            </div>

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
      <Dialog open={verifyOpen} onOpenChange={setVerifyOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Enter Your Key</DialogTitle>
            <DialogDescription>Verify your key for @{xHandle.trim()}</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Input
              placeholder="8-character key"
              value={keyInput}
              onChange={(e) => {
                setKeyInput(e.target.value)
                setVerifyError("")
              }}
            />
            {verifyError && (
              <div className="p-2 bg-destructive/10 border border-destructive/20 rounded text-xs text-destructive">
                {verifyError}
              </div>
            )}
            <Button onClick={handleVerify} disabled={verifyLoading} className="w-full">
              {verifyLoading ? "Verifying..." : "Verify"}
            </Button>
            <div className="p-3 bg-amber-100 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800 rounded text-xs">
              <div className="mb-2">Cannot find your key?</div>
              <a
                href={`https://wa.me/2349042714164?text=${encodeURIComponent(`Hey DevI, I'm ready to pay $0.5 or 500 naira for my YapSweep Key`)}`}
                target="_blank"
                rel="noreferrer noopener"
                className="underline"
              >
                WhatsApp
              </a>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
