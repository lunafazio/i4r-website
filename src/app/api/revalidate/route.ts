import { revalidateTag } from "next/cache"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(req: NextRequest) {
  try {
    const secret = req.headers.get("x-sanity-secret")
    if (secret !== process.env.SANITY_REVALIDATE_SECRET) {
      return NextResponse.json({ message: "Invalid secret" }, { status: 401 })
    }

    const body = await req.json() as { _type?: string }
    if (!body._type) {
      return NextResponse.json({ message: "Missing _type" }, { status: 400 })
    }

    revalidateTag(body._type as string, "default")
    return NextResponse.json({ revalidated: true, type: body._type })
  } catch (err) {
    console.error("[revalidate]", err)
    return NextResponse.json({ message: "Error revalidating" }, { status: 500 })
  }
}
