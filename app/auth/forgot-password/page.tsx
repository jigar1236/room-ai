"use client"

import Link from "next/link"
import { startTransition, useActionState, type FormEvent } from "react"
import { AuthField, AuthNotice, AuthShell, AuthSubmit, authFormClass, authInput, authLink } from "@/components/auth-shell"
import { forgotPassword } from "@/lib/services/user.service"

export default function ForgotPasswordPage() {
  const [state, sendReset, pending] = useActionState(forgotPassword, { success: false, error: undefined, message: undefined })

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const data = new FormData(event.currentTarget)
    startTransition(() => sendReset(data))
  }

  return (
    <AuthShell
      eyebrow="Account recovery"
      title="Reset your password."
      description="Enter the email you use for RoomAI and we’ll send you a link to choose a new password."
      footer={<Link href="/auth/signin" className={authLink}>Back to sign in</Link>}
    >
      <form method="post" onSubmit={submit} className={authFormClass} aria-busy={pending}>
        {state.success && <AuthNotice kind="success">{state.message || "If that email belongs to an account, a reset link is on its way."}</AuthNotice>}
        {state.error && <AuthNotice kind="error">{state.error}</AuthNotice>}
        <AuthField id="reset-request-email" label="Email">
          <input id="reset-request-email" name="email" type="email" autoComplete="email" inputMode="email" autoCapitalize="none" spellCheck={false} required className={authInput} placeholder="you@example.com" />
        </AuthField>
        <AuthSubmit pending={pending} pendingLabel="Sending reset link…">Send reset link</AuthSubmit>
      </form>
    </AuthShell>
  )
}
