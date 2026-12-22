import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, Mail } from "lucide-react";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Đăng nhập — Chú Tễu AI" },
      {
        name: "description",
        content:
          "Đăng nhập Chú Tễu AI để lưu lịch sử trò chuyện hoặc biên tập câu đố (dành cho thầy cô).",
      },
      { property: "og:title", content: "Đăng nhập — Chú Tễu AI" },
      {
        property: "og:description",
        content: "Đăng nhập để lưu lịch sử trò chuyện hoặc biên tập câu đố.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SignInScreen,
});

function SignInScreen() {
  const navigate = useNavigate();
  const [signedIn, setSignedIn] = useState(false);
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;

    void supabase.auth.getSession().then(({ data }) => {
      if (active) {
        setSignedIn(Boolean(data.session));
      }
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(Boolean(session));
    });

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  async function continueWith(provider: "google" | "lovable") {
    setBusy(true);
    const result = await lovable.auth.signInWithOAuth(provider, {
      redirect_uri: window.location.origin,
    });

    if (result.error) {
      setBusy(false);
      toast.error(result.error.message || "Đăng nhập chưa thành công. Bạn thử lại nhé.");
    }
  }

  async function submitEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim() || !password) {
      toast.error("Hãy nhập email và mật khẩu.");
      return;
    }

    setBusy(true);

    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });

      setBusy(false);

      if (error) {
        toast.error(error.message);
        return;
      }

      if (!data.session) {
        toast.success("Hãy mở email để xác nhận tài khoản, rồi đăng nhập.");
        setMode("signin");
        return;
      }

      await navigate({ to: "/" });
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });

    setBusy(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    await navigate({ to: "/" });
  }

  return (
    <main className="flex min-h-[calc(100dvh-4rem)] flex-col justify-center px-6 py-12">
      <div className="mx-auto w-full max-w-md">
        <Link
          to="/"
          className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          ← Về trang chủ
        </Link>
        <p className="mt-6 text-xs font-semibold tracking-[0.28em] text-primary uppercase">
          Dành cho thầy cô và bạn lớn
        </p>
        <h1 className="brand-wordmark mt-4 text-6xl leading-[0.95] text-foreground">
          Chú Tễu <span className="text-primary">AI</span>
        </h1>
        <p className="mt-5 max-w-sm text-base leading-relaxed text-muted-foreground">
          Đăng nhập để lưu lịch sử trò chuyện, hoặc để biên tập kho câu đố nếu bạn là thầy cô phụ
          trách.
        </p>

        {signedIn ? (
          <div className="mt-10">
            <Link
              to="/"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Bạn đã đăng nhập — về trang chủ
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <>
            <div className="mt-10 space-y-3">
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="w-full rounded-xl"
                disabled={busy}
                onClick={() => void continueWith("google")}
              >
                <GoogleMark />
                Tiếp tục với Google
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="w-full rounded-xl"
                disabled={busy}
                onClick={() => void continueWith("lovable")}
              >
                <Mail className="h-4 w-4" />
                Tiếp tục với Lovable
              </Button>
            </div>

            <div className="mt-8 flex items-center gap-3">
              <span className="h-px flex-1 bg-hairline" />
              <span className="text-xs tracking-wide text-muted-foreground uppercase">
                hoặc dùng email
              </span>
              <span className="h-px flex-1 bg-hairline" />
            </div>

            <form onSubmit={submitEmail} className="mt-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="thayco@truong.edu.vn"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Mật khẩu</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  placeholder="Ít nhất 6 ký tự"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="rounded-xl"
                />
              </div>

              <Button type="submit" size="lg" className="w-full rounded-xl" disabled={busy}>
                {mode === "signup" ? "Tạo tài khoản" : "Đăng nhập"}
              </Button>

              <button
                type="button"
                className="w-full text-center text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                onClick={() => setMode(mode === "signup" ? "signin" : "signup")}
              >
                {mode === "signup" ? "Đã có tài khoản? Đăng nhập" : "Chưa có tài khoản? Tạo mới"}
              </button>
            </form>
          </>
        )}
      </div>
    </main>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4">
      <path
        fill="currentColor"
        d="M23.52 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.87c2.26-2.09 3.58-5.17 3.58-8.87Z"
        opacity="0.9"
      />
      <path
        fill="currentColor"
        d="M12 24c3.24 0 5.96-1.08 7.94-2.91l-3.87-3c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A11.99 11.99 0 0 0 12 24Z"
        opacity="0.6"
      />
      <path
        fill="currentColor"
        d="M5.27 14.28a7.2 7.2 0 0 1 0-4.56V6.63H1.29a11.99 11.99 0 0 0 0 10.74l3.98-3.09Z"
        opacity="0.4"
      />
      <path
        fill="currentColor"
        d="M12 4.76c1.76 0 3.35.61 4.6 1.8l3.42-3.42A11.97 11.97 0 0 0 12 0 11.99 11.99 0 0 0 1.29 6.63l3.98 3.09C6.22 6.87 8.87 4.76 12 4.76Z"
        opacity="0.75"
      />
    </svg>
  );
}
