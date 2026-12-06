"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import AdminSidebar from "@/components/AdminSidebar";

function AdminGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    if (!loading && !user && !isLoginPage) {
      router.replace("/admin/login");
    }
  }, [loading, user, isLoginPage, router]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-shell">
        <div className="flex flex-col items-center gap-4">
          <p className="font-hand text-2xl text-djerba">Djerba Stays</p>
          <div className="h-px w-16 overflow-hidden rounded-full bg-djerba/15">
            <div className="h-full w-1/2 animate-shimmer rounded-full bg-djerba/50" />
          </div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink/35">Checking access</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-shell">
      <AdminSidebar />
      <div className="md:pl-[248px]">
        {user?.uid === "demo-admin" && (
          <div className="bg-sun/20 px-4 py-2 text-center text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink/60 sm:px-6 md:px-10">
            Demo mode — temporary login, secure it with Firebase before deploying
          </div>
        )}
        <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-20 sm:px-6 md:px-10 md:pt-10">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <AdminGuard>{children}</AdminGuard>
    </AuthProvider>
  );
}
