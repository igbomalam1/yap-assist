import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { type NextRequest, NextResponse } from "next/server"
import { generateAccessKey } from "@/lib/utils/key-generator"

export async function POST(request: NextRequest) {
  const { xHandle } = await request.json()

  if (!xHandle || typeof xHandle !== "string") {
    return NextResponse.json({ error: "Invalid X handle" }, { status: 400 })
  }

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json(
      { error: "Missing Supabase configuration. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY." },
      { status: 500 },
    )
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
    // Check if user exists
    const { data: existingUser } = await supabase.from("users").select("*").eq("x_handle", xHandle).single()

    if (existingUser) {
      return NextResponse.json({
        userId: existingUser.id,
        xHandle: existingUser.x_handle,
        accessKey: existingUser.access_key,
      })
    }

    // Create new user with unique access key
    const accessKey = generateAccessKey()
    const { data: newUser, error } = await supabase
      .from("users")
      .insert([{ x_handle: xHandle, access_key: accessKey }])
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({
      userId: newUser.id,
      xHandle: newUser.x_handle,
      accessKey: newUser.access_key,
    })
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
