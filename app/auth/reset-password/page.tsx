"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { startTransition, Suspense, useActionState, type FormEvent } from "react"
import { AuthField, AuthNextLink, AuthNotice, AuthPassword, AuthShell, AuthSubmit, PasswordHint, authFormClass, authLink } from "@/components/auth-shell"
import { resetPassword } from "@/lib/services/user.service"

const title = "Choose a new password."
const description = "Use a new password for your RoomAI account."

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<AuthShell title={title} description={description} eyebrow="Account recovery"><AuthNotice>Checking your link…</AuthNotice></AuthShell>}>
      <ResetPasswordContent />
    </Suspense>
  )
}

function ResetPasswordContent() {
  const token = useSearchParams().get("token")
  const [state, savePassword, pending] = useActionState(resetPassword, { success: false, error: undefined, message: undefined })

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!token || pending) return
    const data = new FormData(event.currentTarget)
    data.set("token", token)
    startTransition(() => savePassword(data))
  }

  if (!token || state.success) {
    return (
      <AuthShell
        eyebrow="Account recovery"
        title={state.success ? "Password updated." : "Reset link missing."}
        description={state.success ? "You can now sign in with your new password." : "Open the link in your reset email or request a new one below."}
      >
        <AuthNextLink href={state.success ? "/auth/signin" : "/auth/forgot-password"}>{state.success ? "Back to sign in" : "Request a new link"}</AuthNextLink>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      eyebrow="Account recovery"
      title={title}
      description={description}
      footer={<Link href="/auth/forgot-password" className={authLink}>Request a new reset link</Link>}
    >
      <form method="post" onSubmit={submit} className={authFormClass} aria-busy={pending}>
        {state.error && <AuthNotice kind="error">{state.error}</AuthNotice>}
        <AuthField id="new-password" label="New password">
          <AuthPassword id="new-password" name="password" autoComplete="new-password" required minLength={8} pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{8,}" aria-describedby="new-password-hint" placeholder="Choose a new password" />
          <PasswordHint id="new-password-hint" />
        </AuthField>
        <AuthSubmit pending={pending} pendingLabel="Updating password…">Update password</AuthSubmit>
      </form>
    </AuthShell>
  )
}
