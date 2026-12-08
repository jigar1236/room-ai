"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { startTransition, Suspense, useActionState, useEffect, useRef, type FormEvent } from "react"
import { AuthField, AuthNextLink, AuthNotice, AuthShell, AuthSubmit, authFormClass, authInput, authLink } from "@/components/auth-shell"
import { resendVerificationEmail, verifyEmail } from "@/lib/services/user.service"

const initialState = { success: false, error: undefined, message: undefined }

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<AuthShell title="Verify your email." description="Checking your verification link." eyebrow="Email verification"><AuthNotice>Checking your link…</AuthNotice></AuthShell>}>
      <VerifyEmailContent />
    </Suspense>
  )
}

function VerifyEmailContent() {
  const token = useSearchParams().get("token")
  const processed = useRef<string | null>(null)
  const [state, submitToken, pending] = useActionState(verifyEmail, initialState)
  const [resendState, resend, resending] = useActionState(resendVerificationEmail, initialState)

  useEffect(() => {
    if (!token || processed.current === token) return
    processed.current = token
    const data = new FormData()
    data.set("token", token)
    startTransition(() => submitToken(data))
  }, [token, submitToken])

  function requestNewLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (resending) return
    const data = new FormData(event.currentTarget)
    startTransition(() => resend(data))
  }

  if (token && (pending || (!state.success && !state.error))) {
    return <AuthShell title="Verify your email." description="Checking your verification link." eyebrow="Email verification"><AuthNotice>Checking your link…</AuthNotice></AuthShell>
  }

  if (token && state.success) {
    return (
      <AuthShell title="Email verified." description="Your account is ready. Sign in to get started." eyebrow="Email verification">
        <AuthNextLink href="/auth/signin?verified=true">Continue to sign in</AuthNextLink>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      eyebrow="Email verification"
      title="Need a new link?"
      description="Enter the email you used to sign up and we’ll send a new verification link if one is needed."
      footer={<Link href="/auth/signin" className={authLink}>Back to sign in</Link>}
    >
      <form method="post" onSubmit={requestNewLink} className={authFormClass} aria-busy={resending}>
        {token && state.error && <AuthNotice kind="error">{state.error}</AuthNotice>}
        {resendState.error ? <AuthNotice kind="error">{resendState.error}</AuthNotice> : resendState.message ? <AuthNotice kind={resendState.success ? "success" : "info"}>{resendState.message}</AuthNotice> : null}
        <AuthField id="verify-email" label="Email">
          <input id="verify-email" name="email" type="email" autoComplete="email" inputMode="email" autoCapitalize="none" spellCheck={false} required className={authInput} placeholder="you@example.com" />
        </AuthField>
        <AuthSubmit pending={resending} pendingLabel="Sending verification link…">Send verification link</AuthSubmit>
      </form>
    </AuthShell>
  )
}
