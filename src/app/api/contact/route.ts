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
  hp_check?: unknown
  /** Legacy honeypot name, kept so older cached pages still work. */
  company?: unknown
}

type EmailStatus = "sent" | "failed" | "not_configured"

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
 * Email notification. Returns a status that gets written back onto the saved
 * message, so a misconfiguration is visible in Studio instead of dying in a
 * server log nobody reads.
 */
async function notifyByEmail(fields: {
  name: string
  email: string
  subject: string
  message: string
}): Promise<{ status: EmailStatus; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY
  const to = process.env.CONTACT_NOTIFY_EMAIL
  const from = process.env.CONTACT_FROM_EMAIL

  if (!apiKey || !to || !from) {
    const missing = [
      !apiKey && "RESEND_API_KEY",
      !to && "CONTACT_NOTIFY_EMAIL",
      !from && "CONTACT_FROM_EMAIL",
    ].filter(Boolean)
    const error = `Email notification is not configured. Missing: ${missing.join(", ")}`
    console.error("[contact]", error)
    return { status: "not_configured", error }
  }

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
      const body = await res.text()
      const error = `Resend returned ${res.status}: ${body.slice(0, 500)}`
      console.error("[contact] email notification failed", error)
      return { status: "failed", error }
    }

    return { status: "sent" }
  } catch (err) {
    // Never fail the submission because the notification failed —
    // the message is already saved in Sanity.
    const error = err instanceof Error ? err.message : String(err)
    console.error("[contact] email notification threw", error)
    return { status: "failed", error }
  }
}

export async function POST(req: NextRequest) {
  let body: ContactPayload
  try {
    body = (await req.json()) as ContactPayload
  } catch {
    return NextResponse.json({ message: "Invalid request body" }, { status: 400 })
  }

  // Honeypot. Bots fill every field they find. We no longer DISCARD these —
  // browser autofill used to trip the old "company" field for real people and
  // their messages were lost silently. Flagged submissions are saved with
  // spam: true so a human can check, and simply skip the email alert.
  const isSuspectedSpam = Boolean(asString(body.hp_check) || asString(body.company))

  const { fields, errors } = validate(body)
  if (Object.keys(errors).length > 0) {
    // A real bot rarely produces valid fields; a real person always should.
    // Either way, tell suspected spam nothing useful.
    if (isSuspectedSpam) return NextResponse.json({ success: true })
    return NextResponse.json({ message: "Validation failed", errors }, { status: 400 })
  }

  let createdId: string
  try {
    const client = getWriteClient()
    const doc = await client.create({
      _type: "contactMessage",
      ...fields,
      submittedAt: new Date().toISOString(),
      handled: false,
      spam: isSuspectedSpam,
      emailStatus: "pending",
    })
    createdId = doc._id
  } catch (err) {
    console.error("[contact]", err)
    return NextResponse.json(
      {
        message:
          "Could not save your message. Please try again, or email us directly at instituteforreplication@gmail.com.",
      },
      { status: 500 }
    )
  }

  if (isSuspectedSpam) {
    // Saved for review, but no alert and no reply path exercised.
    try {
      const client = getWriteClient()
      await client.patch(createdId).set({ emailStatus: "not_configured" }).commit()
    } catch (err) {
      console.error("[contact] could not record spam status", err)
    }
    return NextResponse.json({ success: true })
  }

  const result = await notifyByEmail(fields)

  try {
    const client = getWriteClient()
    await client
      .patch(createdId)
      .set({ emailStatus: result.status, emailError: result.error ?? "" })
      .commit()
  } catch (err) {
    // The message itself is safe; only the status stamp failed.
    console.error("[contact] could not record email status", err)
  }

  return NextResponse.json({ success: true })
}
