import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const search = searchParams.get("search") || ""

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
    let query = supabase
      .from("users")
      .select("id, x_handle, access_key, created_at")
      .order("created_at", { ascending: false })
      .limit(50)

    if (search) {
      query = query.ilike("x_handle", `%${search}%`)
    }

    const { data: users, error } = await query

    if (error) throw error

    return NextResponse.json({ users })
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
