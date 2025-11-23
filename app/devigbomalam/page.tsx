"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface User {
  id: string
  x_handle: string
  access_key: string
  created_at: string
}

interface Stats {
  totalUsers: number
  totalClicks: number
}

export default function AdminPanel() {
  const [stats, setStats] = useState<Stats>({ totalUsers: 0, totalClicks: 0 })
  const [users, setUsers] = useState<User[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    loadStats()
    loadUsers()
  }, [])

  useEffect(() => {
    if (searchTerm.trim()) {
      loadUsers(searchTerm)
    } else {
      loadUsers()
    }
  }, [searchTerm])

  const loadStats = async () => {
    try {
      const response = await fetch("/api/analytics/stats")
      if (response.ok) {
        const data = await response.json()
        setStats(data)
      }
    } catch (err) {
      console.error("Failed to load stats")
    }
  }

  const loadUsers = async (search = "") => {
    try {
      const url = search ? `/api/analytics/users?search=${encodeURIComponent(search)}` : "/api/analytics/users"

      const response = await fetch(url)
      if (response.ok) {
        const data = await response.json()
        setUsers(data.users || [])
      }
    } catch (err) {
      console.error("Failed to load users")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">YapSweep Analytics</p>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-2 gap-4">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <p className="text-sm text-muted-foreground mb-1">Total Users</p>
              <p className="text-4xl font-bold text-foreground">{stats.totalUsers}</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <p className="text-sm text-muted-foreground mb-1">Total Task Clicks</p>
              <p className="text-4xl font-bold text-foreground">{stats.totalClicks}</p>
            </CardContent>
          </Card>
        </div>

        {/* Users Section */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle>Recent Users</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Input
                placeholder="Search by X handle..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="h-10"
              />
            </div>

            {loading ? (
              <p className="text-center text-muted-foreground py-8">Loading users...</p>
            ) : users.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No users found</p>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {users.map((user) => (
                  <div key={user.id} className="p-3 bg-muted rounded-lg flex items-center justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground truncate">@{user.x_handle}</p>
                      <p className="text-xs text-muted-foreground">
                        Key: <span className="font-mono">{user.access_key}</span>
                      </p>
                      <p className="text-xs text-muted-foreground">{new Date(user.created_at).toLocaleDateString()}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        navigator.clipboard.writeText(user.access_key)
                        toast({ title: "Key copied" })
                      }}
                    >
                      Copy Key
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
