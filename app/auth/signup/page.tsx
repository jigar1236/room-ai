"use client"

import Link from "next/link"
import { startTransition, useActionState, type FormEvent } from "react"
import { AuthField, AuthGoogle, AuthNextLink, AuthNotice, AuthPassword, AuthShell, AuthSubmit, PasswordHint, authFormClass, authInput, authLink } from "@/components/auth-shell"
import { signUp } from "@/lib/services/user.service"

const passwordPattern = "(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{8,}"

export default function SignUpPage() {
  const [state, createAccount, pending] = useActionState(signUp, { success: false, error: undefined, message: undefined })

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const data = new FormData(event.currentTarget)
    startTransition(() => createAccount(data))
  }

  if (state.success) {
    return (
      <AuthShell title="Check your inbox." description="Open the verification link in your email, then come back to sign in." eyebrow="Account created">
        <div className={authFormClass}>
          <AuthNotice kind="success">{state.message || "Your account has been created."}</AuthNotice>
          <AuthNextLink href="/auth/signin">Go to sign in</AuthNextLink>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      title="Make yourself at home."
      description="Create a RoomAI account to try out new looks for the rooms you already have."
      footer={<>Already have an account? <Link href="/auth/signin" className={authLink}>Sign in</Link></>}
    >
      <AuthGoogle />
      <form method="post" onSubmit={submit} className={authFormClass} aria-busy={pending}>
        {state.error ? <AuthNotice kind="error">{state.error}</AuthNotice> : state.message ? <AuthNotice>{state.message}</AuthNotice> : null}
        <AuthField id="signup-name" label="Full name">
          <input id="signup-name" name="name" autoComplete="name" required maxLength={100} className={authInput} placeholder="Your name" />
        </AuthField>
        <AuthField id="signup-email" label="Email">
          <input id="signup-email" name="email" type="email" autoComplete="email" inputMode="email" autoCapitalize="none" spellCheck={false} required className={authInput} placeholder="you@example.com" />
        </AuthField>
        <AuthField id="signup-password" label="Password">
          <AuthPassword id="signup-password" name="password" autoComplete="new-password" required minLength={8} pattern={passwordPattern} aria-describedby="signup-password-hint" placeholder="Choose a password" />
          <PasswordHint id="signup-password-hint" />
        </AuthField>
        <AuthSubmit pending={pending} pendingLabel="Creating your account…">Create account</AuthSubmit>
      </form>
    </AuthShell>
  )
}
