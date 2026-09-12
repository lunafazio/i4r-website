import { type NextRequest, NextResponse } from "next/server"
import { getWriteClient } from "@/sanity/lib/write-client"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const LIMITS = { name: 200, email: 320, subject: 300, message: 10000 } as const

interface ContactPayload {
  name?: unknown
  email?: unknown
  subject?: unknown
  message?: unknown
  /** Honeypot — real users never see or fill this. */
  company?: unknown
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : ""
}

function validate(body: ContactPayload) {
  const name = asString(body.name)
  const email = asString(body.email)
  const subject = asString(body.subject)
  const message = asString(body.message)

  const errors: Record<string, string> = {}
  if (!name) errors.name = "Name is required"
  else if (name.length > LIMITS.name) errors.name = "Name is too long"

  if (!email) errors.email = "Email is required"
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Invalid email"
  else if (email.length > LIMITS.email) errors.email = "Email is too long"

  if (!subject) errors.subject = "Subject is required"
  else if (subject.length > LIMITS.subject) errors.subject = "Subject is too long"

  if (!message) errors.message = "Message is required"
  else if (message.length > LIMITS.message) errors.message = "Message is too long"

  return { fields: { name, email, subject, message }, errors }
}

/**
 * Fire-and-forget email notification. Only runs when both env vars are set,
 * so the route works with Sanity storage alone until email is configured.
 */
async function notifyByEmail(fields: {
  name: string
  email: string
  subject: string
  message: string
}) {
  const apiKey = process.env.RESEND_API_KEY
  const to = process.env.CONTACT_NOTIFY_EMAIL
  const from = process.env.CONTACT_FROM_EMAIL
  if (!apiKey || !to || !from) return

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: to.split(",").map((address) => address.trim()),
        reply_to: fields.email,
        subject: `[i4replication.org] ${fields.subject}`,
        text: `From: ${fields.name} <${fields.email}>\n\n${fields.message}`,
      }),
    })
    if (!res.ok) {
      console.error("[contact] email notification failed", res.status, await res.text())
    }
  } catch (err) {
    // Never fail the submission because the notification failed —
    // the message is already saved in Sanity.
    console.error("[contact] email notification threw", err)
  }
}

export async function POST(req: NextRequest) {
  let body: ContactPayload
  try {
    body = (await req.json()) as ContactPayload
  } catch {
    return NextResponse.json({ message: "Invalid request body" }, { status: 400 })
  }

  // Bots fill every field they find. Accept and discard so they get no signal.
  if (asString(body.company)) {
    return NextResponse.json({ success: true })
  }

  const { fields, errors } = validate(body)
  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ message: "Validation failed", errors }, { status: 400 })
  }

  try {
    const client = getWriteClient()
    await client.create({
      _type: "contactMessage",
      ...fields,
      submittedAt: new Date().toISOString(),
      handled: false,
    })
  } catch (err) {
    console.error("[contact]", err)
    return NextResponse.json(
      { message: "Could not save your message. Please try again or email us directly." },
      { status: 500 }
    )
  }

  await notifyByEmail(fields)

  return NextResponse.json({ success: true })
}
