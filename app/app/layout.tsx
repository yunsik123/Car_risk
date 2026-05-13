import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ClaimGuard AI · 자동차보험 청구 리스크 관리",
  description:
    "비대면 자동차보험 청구의 사고사진·정비견적서·정비업체 네트워크를 통합 분석하는 멀티모달 리스크 스코어링 데모",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[var(--background)]">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
            <Link href="/" className="flex items-center gap-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--brand)] text-white font-bold">
                CG
              </span>
              <div className="flex flex-col leading-tight">
                <span className="text-base font-semibold text-slate-900">
                  ClaimGuard AI
                </span>
                <span className="text-[11px] text-slate-500">
                  비대면 자동차보험 청구 리스크 관리 데모
                </span>
              </div>
            </Link>
            <nav className="flex items-center gap-2 text-sm">
              <Link
                href="/claim/new"
                className="rounded-md px-3 py-2 text-slate-700 hover:bg-slate-100"
              >
                사고 접수
              </Link>
              <Link
                href="/dashboard"
                className="rounded-md px-3 py-2 text-slate-700 hover:bg-slate-100"
              >
                대시보드
              </Link>
              <Link
                href="/dashboard/network"
                className="rounded-md bg-[var(--brand)] px-3 py-2 font-medium text-white hover:bg-[var(--brand-dark)]"
              >
                네트워크 사기 탐지
              </Link>
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-slate-200 bg-white">
          <div className="mx-auto max-w-6xl px-6 py-4 text-xs text-slate-500">
            본 화면은 공모전 시연용 프로토타입입니다. 실제 보험금 지급 결정에
            사용되지 않으며, AI 단독 판단은 수행하지 않습니다.
          </div>
        </footer>
      </body>
    </html>
  );
}
