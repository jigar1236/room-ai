"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { startTransition, Suspense, useActionState, useEffect, type FormEvent } from "react"
import { AuthField, AuthGoogle, AuthNotice, AuthPassword, AuthShell, AuthSubmit, authFormClass, authInput, authLink } from "@/components/auth-shell"
import { ERROR, SUCCESS } from "@/lib/constants"
import { actionHandleLogin, type State } from "./action"

const title = "Welcome back."
const description = "Sign in to pick up where you left off and revisit your room concepts."

export default function SignInPage() {
  return (
    <Suspense fallback={<AuthShell title={title} description={description}><AuthNotice>Loading sign-in…</AuthNotice></AuthShell>}>
      <SignInForm />
    </Suspense>
  )
}

function SignInForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [state, signIn, pending] = useActionState<State, FormData>(actionHandleLogin, { status: "" })
  const working = pending || state.status === SUCCESS

  useEffect(() => {
    if (state.status === SUCCESS) router.replace("/dashboard")
  }, [router, state.status])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (working) return
    const data = new FormData(event.currentTarget)
    startTransition(() => signIn(data))
  }

  return (
    <AuthShell
      title={title}
      description={description}
      footer={<>New to RoomAI? <Link href="/auth/signup" className={authLink}>Create an account</Link></>}
    >
      <AuthGoogle />
      <form method="post" onSubmit={submit} className={authFormClass} aria-busy={working}>
        {state.status === ERROR ? (
          <AuthNotice kind="error">{state.message || "We couldn't sign you in. Check your details and try again."}</AuthNotice>
        ) : searchParams.get("verified") === "true" ? (
          <AuthNotice kind="success">Your email is verified. You can sign in now.</AuthNotice>
        ) : searchParams.has("error") ? (
          <AuthNotice kind="error">Sign-in didn’t finish. Try Google again or continue with email.</AuthNotice>
        ) : null}

        <AuthField id="signin-email" label="Email">
          <input id="signin-email" name="email" type="email" autoComplete="username" inputMode="email" autoCapitalize="none" spellCheck={false} required className={authInput} placeholder="you@example.com" />
        </AuthField>
        <AuthField id="signin-password" label="Password" action={<Link href="/auth/forgot-password" className={`${authLink} text-sm`}>Forgot password?</Link>}>
          <AuthPassword id="signin-password" name="password" autoComplete="current-password" required placeholder="Enter your password" />
        </AuthField>
        <AuthSubmit pending={working} pendingLabel="Signing in…">Sign in</AuthSubmit>
      </form>
    </AuthShell>
  )
}
