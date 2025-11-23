import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  const { xHandle, accessKey } = await request.json()

  if (!xHandle || !accessKey) {
    return NextResponse.json({ error: "Missing credentials" }, { status: 400 })
  }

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
    const { data: user, error } = await supabase
      .from("users")
      .select("*")
      .eq("x_handle", xHandle)
      .eq("access_key", accessKey)
      .single()

    if (error || !user) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    return NextResponse.json({ userId: user.id, xHandle: user.x_handle })
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
