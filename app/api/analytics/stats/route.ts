import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const cookieStore = await cookies()
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookies) {
        cookies.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
      },
    },
  })

  try {
    const { data: users } = await supabase.from("users").select("id")
    const { data: analytics } = await supabase.from("analytics").select("click_count")

    const totalUsers = users?.length || 0
    const totalClicks = analytics?.reduce((sum, row) => sum + (row.click_count || 0), 0) || 0

    return NextResponse.json({ totalUsers, totalClicks })
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
