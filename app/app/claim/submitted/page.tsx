import Link from "next/link";

export default function ClaimSubmittedPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-16">
      <div className="rounded-2xl bg-white p-10 text-center ring-1 ring-slate-200">
        <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-600">
          ✓
        </div>
        <h1 className="mt-5 text-2xl font-bold text-slate-900">
          청구가 정상 접수되었습니다
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          접수번호는 SMS·앱 알림으로 안내드립니다. 시스템은 사고사진 포렌식
          분석, 정비견적서 검증, 정비업체 네트워크 분석을 자동 수행하며,
          정상 청구는 추가 절차 없이 빠르게 처리됩니다. 추가 자료가 필요한
          경우에만 담당 보상직원이 별도로 연락드립니다.
        </p>

        <dl className="mt-6 grid grid-cols-2 gap-3 rounded-lg bg-slate-50 px-4 py-3 text-left text-xs">
          <div>
            <dt className="text-slate-500">예상 처리 시간</dt>
            <dd className="font-medium text-slate-800">영업일 기준 1~3일</dd>
          </div>
          <div>
            <dt className="text-slate-500">상태 조회</dt>
            <dd className="font-medium text-slate-800">앱 · 1588-5114</dd>
          </div>
        </dl>

        <div className="mt-7 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link
            href="/"
            className="rounded-md bg-[var(--brand)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--brand-dark)]"
          >
            홈으로
          </Link>
          <Link
            href="/dashboard"
            className="rounded-md border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            (시연용) 심사자 화면 보기
          </Link>
        </div>
      </div>
    </div>
  );
}
