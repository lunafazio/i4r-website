"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"

interface FormState {
  name: string
  email: string
  subject: string
  message: string
}

interface FormErrors {
  name?: string
  email?: string
  subject?: string
  message?: string
}

export function ContactForm() {
  const [form, setForm] = useState<FormState>({ name: "", email: "", subject: "", message: "" })
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitted, setSubmitted] = useState(false)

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validate()) setSubmitted(true)
  }

  const update = (field: keyof FormState) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setForm({ ...form, [field]: e.target.value })

  if (submitted) {
    return (
      <div className="bg-orange-light rounded-xl p-8 text-center">
        <h3 className="text-xl text-charcoal mb-2">Thank you!</h3>
        <p className="text-muted">We&apos;ll get back to you soon.</p>
      </div>
    )
  }

  const inputClass =
    "w-full px-4 py-3 rounded-lg border border-border bg-white text-slate placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-orange/30 focus:border-orange transition-colors font-[family-name:var(--font-plus-jakarta)] text-base"

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="block text-sm font-medium text-charcoal mb-1.5 font-[family-name:var(--font-plus-jakarta)]">Name</label>
        <input type="text" value={form.name} onChange={update("name")} className={inputClass} placeholder="Your name" />
        {errors.name && <p className="text-sm text-red-500 mt-1">{errors.name}</p>}
      </div>
      <div>
        <label className="block text-sm font-medium text-charcoal mb-1.5 font-[family-name:var(--font-plus-jakarta)]">Email</label>
        <input type="email" value={form.email} onChange={update("email")} className={inputClass} placeholder="your@email.com" />
        {errors.email && <p className="text-sm text-red-500 mt-1">{errors.email}</p>}
      </div>
      <div>
        <label className="block text-sm font-medium text-charcoal mb-1.5 font-[family-name:var(--font-plus-jakarta)]">Subject</label>
        <input type="text" value={form.subject} onChange={update("subject")} className={inputClass} placeholder="What is this about?" />
        {errors.subject && <p className="text-sm text-red-500 mt-1">{errors.subject}</p>}
      </div>
      <div>
        <label className="block text-sm font-medium text-charcoal mb-1.5 font-[family-name:var(--font-plus-jakarta)]">Message</label>
        <textarea value={form.message} onChange={update("message")} rows={5} className={inputClass} placeholder="Your message..." />
        {errors.message && <p className="text-sm text-red-500 mt-1">{errors.message}</p>}
      </div>
      <Button type="submit" size="lg">
        Send Message
      </Button>
    </form>
  )
}
