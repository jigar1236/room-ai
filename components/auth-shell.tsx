"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, Eye, EyeOff, LoaderCircle } from "lucide-react"
import { signIn } from "next-auth/react"
import { RoomBrand } from "@/components/room-brand"
import { useState, type ComponentProps, type ReactNode } from "react"

const focus = "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
export const authLink = `rounded-sm font-semibold text-primary underline-offset-4 hover:underline ${focus}`
const primary = `inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-center text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60 ${focus}`
export const authInput = "min-h-12 w-full rounded-xl border border-input bg-card px-3.5 text-base text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30 disabled:opacity-60"
export const authFormClass = "space-y-4"

export function AuthShell({
  title,
  description,
  eyebrow = "RoomAI Studio",
  children,
  footer,
}: {
  title: string
  description: string
  eyebrow?: string
  children: ReactNode
  footer?: ReactNode
}) {
  return (
    <div className="min-h-svh bg-background text-foreground">
      <div className="mx-auto grid min-h-svh max-w-[100rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
        <main className="flex min-w-0 flex-col px-5 pb-10 pt-6 sm:px-12 sm:pt-9 lg:px-[clamp(2.25rem,5vw,6rem)]">
          <header className="flex items-center justify-between gap-4">
            <RoomBrand />
            <Link href="/" className={`${authLink} inline-flex shrink-0 items-center gap-1 text-sm`}>
              Home <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </Link>
          </header>

          <div className="mx-auto my-auto w-full max-w-[27rem] py-12 sm:py-16">
            <p className="text-xs font-semibold uppercase tracking-[0.19em] text-primary">{eyebrow}</p>
            <h1 className="mt-3 font-display text-[clamp(2.85rem,6vw,4.4rem)] leading-[0.97] tracking-[-0.045em]">
              {title}
            </h1>
            <p className="mt-4 max-w-sm text-base leading-7 text-muted-foreground">{description}</p>

            <div className="mt-8">{children}</div>
            {footer && (
              <footer className="mt-7 border-t border-border pt-5 text-sm leading-6 text-muted-foreground">
                {footer}
              </footer>
            )}
          </div>
        </main>

        <aside className="hidden min-w-0 flex-col justify-center p-6 pl-0 lg:flex xl:p-9 xl:pl-0" aria-label="RoomAI project example">
          <figure className="overflow-hidden rounded-[2rem] border border-border bg-muted">
            <div className="relative aspect-[5/6] bg-muted">
              <Image
                src="/japanese-zen-interior.jpg"
                alt="A softly lit Japanese-inspired interior with natural wood and understated furniture"
                fill
                sizes="(min-width: 1536px) 700px, (min-width: 1024px) 45vw, 1px"
                className="object-cover object-center"
              />
            </div>
            <figcaption className="flex flex-wrap justify-between gap-2 border-t border-border px-7 py-5 text-primary">
              <span className="text-xs font-semibold uppercase tracking-[0.18em]">The inspiration edit</span>
              <span className="text-sm text-muted-foreground">Japanese Zen</span>
            </figcaption>
          </figure>
        </aside>
      </div>
    </div>
  )
}

export function AuthField({ id, label, children, action }: { id: string; label: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div>
      <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
        <label htmlFor={id} className="text-sm font-semibold">{label}</label>
        {action}
      </div>
      {children}
    </div>
  )
}

export function AuthPassword({ className, id, ...props }: ComponentProps<"input"> & { id: string }) {
  const [visible, setVisible] = useState(false)
  const Icon = visible ? EyeOff : Eye
  return (
    <div className="relative">
      <input {...props} id={id} type={visible ? "text" : "password"} className={`${authInput} pr-14 ${className ?? ""}`} />
      <button
        type="button"
        onClick={() => setVisible((previous) => !previous)}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-controls={id}
        className={`absolute inset-y-0 right-1 my-auto inline-flex size-10 items-center justify-center rounded-lg text-primary hover:bg-accent disabled:opacity-60 ${focus}`}
        disabled={props.disabled}
      >
        <Icon aria-hidden="true" className="size-[1.125rem]" />
      </button>
    </div>
  )
}

export function AuthSubmit({ pending, children, pendingLabel }: { pending: boolean; children: ReactNode; pendingLabel: string }) {
  return (
    <button type="submit" disabled={pending} className={primary}>
      {pending && <LoaderCircle aria-hidden="true" className="size-4 motion-safe:animate-spin" />}
      {pending ? pendingLabel : children}
    </button>
  )
}

export function AuthNextLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} className={primary}>{children}</Link>
}

export function AuthNotice({ children, kind = "info" }: { children: ReactNode; kind?: "info" | "error" | "success" }) {
  const style = kind === "error"
    ? "border-[#dbc0b6] bg-[#faeee9] text-[#762b22]"
    : "border-[#d0d9c7] bg-[#ecf0e6] text-[#314e39]"
  return <p role={kind === "error" ? "alert" : "status"} className={`rounded-xl border px-3.5 py-3 text-sm leading-6 ${style}`}>{children}</p>
}

function GoogleButton({ pending, connect }: { pending: boolean; connect: () => void }) {
  return (
    <button
      type="button"
      onClick={connect}
      disabled={pending}
      className={`inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-xl border border-input bg-card px-4 py-3 text-sm font-semibold hover:bg-accent disabled:opacity-60 ${focus}`}
    >
      <svg aria-hidden="true" viewBox="0 0 48 48" className="size-[18px]">
        <path fill="#ea4335" d="M24 9.5c3.54 0 6.71 1.22 9.2 3.6l6.85-6.86C35.89 2.38 30.45 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" />
        <path fill="#4285f4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.25 5.48-4.79 7.18l7.73 6c4.51-4.16 7.1-10.28 7.1-17.65Z" />
        <path fill="#fbbc05" d="M10.54 28.59a14.39 14.39 0 0 1 0-9.18l-7.98-6.19a24.01 24.01 0 0 0 0 21.56l7.98-6.19Z" />
        <path fill="#34a853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.44-4.91 2.3-8.18 2.3-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" />
      </svg>
      {pending ? "Connecting to Google…" : "Continue with Google"}
    </button>
  )
}

export function AuthGoogle() {
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)

  async function connect() {
    if (pending) return
    setPending(true)
    setFailed(false)
    try {
      await signIn("google", { redirectTo: "/dashboard" })
    } catch {
      setFailed(true)
      setPending(false)
    }
  }

  return (
    <div className="mb-6">
      <GoogleButton pending={pending} connect={connect} />
      {failed && <div className="mt-3"><AuthNotice kind="error">Couldn’t connect to Google. Please try again.</AuthNotice></div>}
      <div className="mt-5 flex items-center gap-3 text-xs font-medium text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or continue with email
        <span className="h-px flex-1 bg-border" />
      </div>
    </div>
  )
}

export function PasswordHint({ id }: { id: string }) {
  return <p id={id} className="mt-2 text-xs leading-5 text-muted-foreground">Use at least 8 characters, including an uppercase letter, a lowercase letter, and a number.</p>
}
