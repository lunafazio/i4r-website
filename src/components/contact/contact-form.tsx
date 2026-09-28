"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"

interface FormState {
  name: string
  email: string
  subject: string
  message: string
}

type FormErrors = Partial<Record<keyof FormState, string>>

type Status = "idle" | "sending" | "sent" | "error"

const EMPTY: FormState = { name: "", email: "", subject: "", message: "" }

export function ContactForm() {
  const [form, setForm] = useState<FormState>(EMPTY)
  const [errors, setErrors] = useState<FormErrors>({})
  const [status, setStatus] = useState<Status>("idle")
  const [errorMessage, setErrorMessage] = useState("")
  // Honeypot. Deliberately NOT named "company", "organisation", "nickname" or
  // anything else a browser or password manager recognises — autofill used to
  // fill the old "company" field for real visitors, which got their message
  // treated as spam. The server now stores flagged submissions rather than
  // discarding them, but the field still needs an unguessable name.
  const [hpCheck, setHpCheck] = useState("")

  const validate = (): boolean => {
    const errs: FormErrors = {}
    if (!form.name.trim()) errs.name = "Name is required"
    if (!form.email.trim()) errs.email = "Email is required"
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Invalid email"
    if (!form.subject.trim()) errs.subject = "Subject is required"
    if (!form.message.trim()) errs.message = "Message is required"
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (status === "sending") return
    if (!validate()) return

    setStatus("sending")
    setErrorMessage("")

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, hp_check: hpCheck }),
      })

      const data = (await res.json().catch(() => ({}))) as {
        success?: boolean
        message?: string
        errors?: FormErrors
      }

      if (!res.ok) {
        if (data.errors) setErrors(data.errors)
        setStatus("error")
        setErrorMessage(
          data.message ||
            "Something went wrong and your message was not sent. Please try again, or email us directly at instituteforreplication@gmail.com."
        )
        return
      }

      setStatus("sent")
    } catch {
      setStatus("error")
      setErrorMessage(
        "We couldn't reach the server. Please check your connection and try again, or email us at instituteforreplication@gmail.com."
      )
    }
  }

  const update = (field: keyof FormState) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setForm({ ...form, [field]: e.target.value })

  if (status === "sent") {
    return (
      <div className="bg-orange-light rounded-xl p-8 text-center">
        <h3 className="text-xl text-charcoal mb-2">Thank you!</h3>
        <p className="text-muted">
          We&apos;ll get back to you soon. If you don&apos;t hear from us within a few days,
          email{" "}
          <a href="mailto:instituteforreplication@gmail.com" className="underline break-all">
            instituteforreplication@gmail.com
          </a>
          .
        </p>
      </div>
    )
  }

  const sending = status === "sending"

  const inputClass =
    "w-full px-4 py-3 rounded-lg border border-border bg-white text-slate placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-orange/30 focus:border-orange transition-colors font-[family-name:var(--font-plus-jakarta)] text-base disabled:opacity-60"

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div>
        <label htmlFor="contact-name" className="block text-sm font-medium text-charcoal mb-1.5 font-[family-name:var(--font-plus-jakarta)]">Name</label>
        <input id="contact-name" name="name" autoComplete="name" type="text" value={form.name} onChange={update("name")} disabled={sending} aria-invalid={!!errors.name} className={inputClass} placeholder="Your name" />
        {errors.name && <p className="text-sm text-red-500 mt-1">{errors.name}</p>}
      </div>
      <div>
        <label htmlFor="contact-email" className="block text-sm font-medium text-charcoal mb-1.5 font-[family-name:var(--font-plus-jakarta)]">Email</label>
        <input id="contact-email" name="email" autoComplete="email" type="email" value={form.email} onChange={update("email")} disabled={sending} aria-invalid={!!errors.email} className={inputClass} placeholder="your@email.com" />
        {errors.email && <p className="text-sm text-red-500 mt-1">{errors.email}</p>}
      </div>
      <div>
        <label htmlFor="contact-subject" className="block text-sm font-medium text-charcoal mb-1.5 font-[family-name:var(--font-plus-jakarta)]">Subject</label>
        <input id="contact-subject" name="subject" autoComplete="off" type="text" value={form.subject} onChange={update("subject")} disabled={sending} aria-invalid={!!errors.subject} className={inputClass} placeholder="What is this about?" />
        {errors.subject && <p className="text-sm text-red-500 mt-1">{errors.subject}</p>}
      </div>
      <div>
        <label htmlFor="contact-message" className="block text-sm font-medium text-charcoal mb-1.5 font-[family-name:var(--font-plus-jakarta)]">Message</label>
        <textarea id="contact-message" name="message" value={form.message} onChange={update("message")} rows={5} disabled={sending} aria-invalid={!!errors.message} className={inputClass} placeholder="Your message..." />
        {errors.message && <p className="text-sm text-red-500 mt-1">{errors.message}</p>}
      </div>

      {/* Honeypot — no <label>, no recognisable name, hidden from people and
          from assistive tech. Bots that fill every input still trip it. */}
      <div aria-hidden="true" className="absolute left-[-9999px] top-0 w-px h-px overflow-hidden">
        <input
          id="contact-hp-check"
          name="hp_check"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          data-lpignore="true"
          data-1p-ignore="true"
          data-form-type="other"
          value={hpCheck}
          onChange={(e) => setHpCheck(e.target.value)}
        />
      </div>

      {status === "error" && errorMessage && (
        <p role="alert" className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          {errorMessage}
        </p>
      )}

      <Button type="submit" size="lg" disabled={sending}>
        {sending ? "Sending..." : "Send Message"}
      </Button>
    </form>
  )
}
