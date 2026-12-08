"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { ArrowUpRight, Bell, CircleHelp, CreditCard, LoaderCircle, LockKeyhole, LogOut, UserRound } from "lucide-react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const tabs = [
  { value: "profile", label: "Profile", icon: UserRound },
  { value: "billing", label: "Billing", icon: CreditCard },
  { value: "security", label: "Security", icon: LockKeyhole },
  { value: "notifications", label: "Notifications", icon: Bell },
];

export default function SettingsPage() {
  const { data: session, status, update } = useSession();
  const [draftName, setDraftName] = useState<string | null>(null);
  const [savedName, setSavedName] = useState<string | null>(null);
  const [nameFeedback, setNameFeedback] = useState<{ kind: "error" | "success"; message: string } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [signOutState, setSignOutState] = useState<"ready" | "busy" | "error">("ready");
  const [balance, setBalance] = useState<{ kind: "loading" | "error" } | { kind: "ready"; value: number }>({ kind: "loading" });
  const sessionName = session?.user?.name ?? "";
  const displayName = savedName ?? sessionName;
  const name = draftName ?? displayName;
  const email = session?.user?.email ?? "";
  const initials = (displayName || email || "RoomAI").trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();

  const loadCredits = useCallback(async (signal?: AbortSignal) => {
    setBalance({ kind: "loading" });
    try {
      const response = await fetch("/api/user/credits", { signal });
      const result = await response.json() as { credits?: unknown; error?: unknown };
      if (!response.ok || result.error || typeof result.credits !== "number") throw new Error("Credit estimate unavailable");
      setBalance({ kind: "ready", value: result.credits });
    } catch {
      if (!signal?.aborted) setBalance({ kind: "error" });
    }
  }, []);

  useEffect(() => {
    if (status !== "authenticated") return;
    const controller = new AbortController();
    void loadCredits(controller.signal);
    return () => controller.abort();
  }, [loadCredits, status]);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setNameFeedback({ kind: "error", message: "Enter the name you want to use in RoomAI." });
      return;
    }
    setNameFeedback(null);
    setIsSaving(true);
    try {
      const response = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      });
      if (!response.ok) throw new Error("Profile update failed");
      const result = await response.json() as { name?: unknown };
      const confirmed = typeof result.name === "string" ? result.name : trimmed;
      setSavedName(confirmed);
      setDraftName(null);
      setNameFeedback({ kind: "success", message: "Your name was saved." });
      void update({ name: confirmed }).catch(() => {});
    } catch {
      setNameFeedback({ kind: "error", message: "Your name couldn’t be saved. Try again." });
    } finally {
      setIsSaving(false);
    }
  }

  async function leaveAccount() {
    setSignOutState("busy");
    try {
      await signOut({ callbackUrl: "/auth/signin" });
    } catch {
      setSignOutState("error");
    }
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-5xl space-y-6 sm:space-y-8">
        <header className="border-b border-border pb-6 sm:pb-8">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">Your workspace</p>
          <h1 className="font-display text-4xl leading-none tracking-tight sm:text-5xl">Account settings</h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">Manage your profile and see what’s available on your account.</p>
        </header>

        {status === "loading" ? (
          <div role="status" className="flex min-h-48 items-center justify-center gap-2 rounded-2xl border border-border bg-card px-4 text-sm text-muted-foreground">
            <LoaderCircle className="size-5 animate-spin motion-reduce:animate-none" aria-hidden="true" /> Loading your settings…
          </div>
        ) : status !== "authenticated" ? (
          <section className="space-y-3 rounded-2xl border border-border bg-card p-6">
            <h2 className="font-display text-2xl">Sign in to see your settings</h2>
            <Button asChild className="mt-2 h-11"><Link href="/auth/signin">Sign in</Link></Button>
          </section>
        ) : (
          <Tabs defaultValue="profile" className="gap-5 md:grid md:grid-cols-[12rem_minmax(0,1fr)] md:items-start md:gap-6">
            <TabsList className="grid h-auto w-full grid-cols-2 gap-1 rounded-xl border border-border bg-card p-1 sm:grid-cols-4 md:grid-cols-1" aria-label="Account settings sections">
              {tabs.map(({ value, label, icon: Icon }) => (
                <TabsTrigger key={value} value={value} className="h-11 justify-start gap-2 px-3 sm:justify-center md:justify-start">
                  <Icon aria-hidden="true" className="size-4" /> {label}
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="profile" className="min-w-0 space-y-4">
              <section className="overflow-hidden rounded-2xl border border-border bg-card">
                <div className="flex min-w-0 items-center gap-4 border-b border-border px-5 py-5 sm:px-7">
                  <Avatar className="size-12 sm:size-14">
                    {session?.user?.image && <AvatarImage src={session.user.image} alt="" />}
                    <AvatarFallback className="bg-muted font-semibold text-primary">{initials}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <h2 className="font-display text-2xl">Your profile</h2>
                    <p className="mt-1 text-sm text-muted-foreground">Update your display name.</p>
                  </div>
                </div>
                <form className="space-y-5 p-5 sm:p-7" onSubmit={event => void saveProfile(event)}>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="account-name">Name</Label>
                      <Input className="h-11" id="account-name" autoComplete="name" value={name} onChange={event => { setDraftName(event.target.value); setNameFeedback(null); }} required maxLength={100} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="account-email">Email address</Label>
                      <Input className="h-11" id="account-email" type="email" autoComplete="email" value={email} readOnly aria-describedby="account-email-help" />
                      <p id="account-email-help" className="text-xs text-muted-foreground">Your sign-in email can’t be changed here.</p>
                    </div>
                  </div>
                  <Button type="submit" className="h-11 w-full sm:w-auto" disabled={isSaving || name.trim() === displayName.trim()}>
                    {isSaving ? "Saving…" : "Save changes"}
                  </Button>
                  {nameFeedback && <p role={nameFeedback.kind === "error" ? "alert" : "status"} className={nameFeedback.kind === "error" ? "text-sm text-destructive" : "text-sm text-primary"}>{nameFeedback.message}</p>}
                </form>
              </section>

              <section className="rounded-2xl border border-border bg-card p-5 sm:p-7">
                <h2 className="font-display text-2xl">Account and data</h2>
                <p className="mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
                  Self-service account deletion isn’t available here. You can remove individual redesigns from your gallery.
                </p>
                <Link href="/gallery" className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline">
                  Open gallery <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
              </section>

              <section className="rounded-2xl border border-border bg-card p-5 sm:p-7">
                <h2 className="font-display text-2xl">Sign out</h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">Leave your RoomAI workspace on this device.</p>
                <Button type="button" variant="outline" className="mt-4 h-11 gap-2" disabled={signOutState === "busy"} onClick={() => void leaveAccount()}>
                  <LogOut aria-hidden="true" className="size-4" /> {signOutState === "busy" ? "Signing out…" : "Sign out"}
                </Button>
                {signOutState === "error" && <p role="alert" className="mt-3 text-sm text-destructive">Couldn’t sign out. Try again.</p>}
              </section>
            </TabsContent>

            <TabsContent value="billing" className="min-w-0 space-y-4">
              <section className="rounded-2xl border border-border bg-card p-5 sm:p-7">
                <h2 className="font-display text-2xl">Credit balance</h2>
                {balance.kind === "ready" ? (
                  <div className="mt-4 flex flex-wrap items-baseline gap-2">
                    <p className="font-display text-5xl tabular-nums text-primary">{balance.value}</p>
                    <p className="text-sm text-muted-foreground">credits available</p>
                  </div>
                ) : balance.kind === "loading" ? (
                  <p role="status" className="mt-3 text-sm text-muted-foreground">Loading your balance…</p>
                ) : (
                  <div className="mt-3 space-y-3">
                    <p role="alert" className="text-sm text-destructive">Your balance couldn’t load.</p>
                    <Button variant="outline" className="h-11" onClick={() => void loadCredits()}>Try again</Button>
                  </div>
                )}
              </section>
              <section className="rounded-2xl border border-border bg-card p-5 sm:p-7">
                <h2 className="font-display text-2xl">Paid plans</h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">Paid plans and credit purchases are not available yet.</p>
                <Button asChild variant="outline" className="mt-4 h-11 gap-2"><Link href="/pricing">View billing availability <ArrowUpRight aria-hidden="true" className="size-4" /></Link></Button>
              </section>
            </TabsContent>

            <TabsContent value="security" className="min-w-0">
              <section className="rounded-2xl border border-border bg-card p-5 sm:p-7">
                <h2 className="font-display text-2xl">Password and sign-in</h2>
                <p className="mt-2 max-w-lg text-sm leading-6 text-muted-foreground">If you sign in with a password, request a reset link by email. If you use Google, manage your password in your Google account.</p>
                <Button asChild variant="outline" className="mt-4 h-11"><Link href="/auth/forgot-password">Request a password reset</Link></Button>
              </section>
            </TabsContent>

            <TabsContent value="notifications" className="min-w-0">
              <section className="rounded-2xl border border-border bg-card p-5 sm:p-7">
                <h2 className="font-display text-2xl">Notification preferences</h2>
                <p className="mt-2 max-w-lg text-sm leading-6 text-muted-foreground">Notification controls aren’t available in RoomAI yet.</p>
                <Link href="/help" className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary underline-offset-4 hover:underline">
                  <CircleHelp aria-hidden="true" className="size-4" /> Visit help
                </Link>
              </section>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </DashboardLayout>
  );
}
