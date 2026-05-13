"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ACCIDENT_TYPE_LABEL, IMAGE_TYPE_LABEL } from "@/lib/mock-data";

type Step = 1 | 2 | 3 | 4 | 5;

const REQUIRED_IMAGE_TYPES = [
  "front",
  "rear",
  "left",
  "right",
  "closeup",
  "plate",
] as const;

type ImageType = (typeof REQUIRED_IMAGE_TYPES)[number];

interface UploadedFile {
  name: string;
  size: number;
}

export default function ClaimNewPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);

  const [basic, setBasic] = useState({
    user_name: "",
    vehicle_number: "",
    vehicle_model: "",
    accident_datetime: "",
    accident_location: "",
    accident_type: "rear_collision",
    police_report_id: "",
  });

  const [images, setImages] = useState<Record<ImageType, UploadedFile | null>>({
    front: null,
    rear: null,
    left: null,
    right: null,
    closeup: null,
    plate: null,
  });

  const [estimate, setEstimate] = useState<UploadedFile | null>(null);
  const [policeReport, setPoliceReport] = useState<UploadedFile | null>(null);
  const [accidentNote, setAccidentNote] = useState("");

  const missingImages = useMemo(
    () => REQUIRED_IMAGE_TYPES.filter((t) => !images[t]),
    [images],
  );

  const basicValid =
    basic.user_name.trim() &&
    basic.vehicle_number.trim() &&
    basic.accident_datetime &&
    basic.accident_location.trim();

  function handleSubmit() {
    router.push("/claim/submitted");
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <Stepper step={step} />

      {step === 1 && (
        <StepCard
          title="1. 사고 기본정보"
          description="사고 일시, 차량, 사고 유형을 입력해 주세요. 모바일 청구는 200만원 이하 건만 가능합니다."
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field
              label="가입자 성명"
              required
              value={basic.user_name}
              onChange={(v) => setBasic({ ...basic, user_name: v })}
              placeholder="홍길동"
            />
            <Field
              label="차량 번호"
              required
              value={basic.vehicle_number}
              onChange={(v) => setBasic({ ...basic, vehicle_number: v })}
              placeholder="12가3456"
            />
            <Field
              label="차량 모델"
              value={basic.vehicle_model}
              onChange={(v) => setBasic({ ...basic, vehicle_model: v })}
              placeholder="현대 쏘나타 DN8"
            />
            <Field
              label="사고 일시"
              required
              type="datetime-local"
              value={basic.accident_datetime}
              onChange={(v) => setBasic({ ...basic, accident_datetime: v })}
            />
            <Field
              label="사고 장소"
              required
              className="sm:col-span-2"
              value={basic.accident_location}
              onChange={(v) => setBasic({ ...basic, accident_location: v })}
              placeholder="서울 강남구 테헤란로 152"
            />
            <SelectField
              label="사고 유형"
              value={basic.accident_type}
              onChange={(v) => setBasic({ ...basic, accident_type: v })}
              options={Object.entries(ACCIDENT_TYPE_LABEL).map(
                ([value, label]) => ({ value, label }),
              )}
            />
            <Field
              label="경찰 접수번호 (선택)"
              value={basic.police_report_id}
              onChange={(v) => setBasic({ ...basic, police_report_id: v })}
              placeholder="2026-12345"
            />
          </div>
          <Nav
            onNext={() => setStep(2)}
            nextDisabled={!basicValid}
            nextLabel="다음 · 사고사진"
          />
        </StepCard>
      )}

      {step === 2 && (
        <StepCard
          title="2. 사고사진 업로드"
          description="차량 전·후·좌·우 사진과 손상 부위 근접 사진, 번호판 포함 사진이 필수입니다. 사진은 촬영 메타데이터(EXIF)가 보존된 상태로 제출해 주세요."
        >
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {REQUIRED_IMAGE_TYPES.map((t) => (
              <ImageDrop
                key={t}
                label={IMAGE_TYPE_LABEL[t] ?? t}
                file={images[t]}
                onFile={(f) => setImages({ ...images, [t]: f })}
              />
            ))}
          </div>
          {missingImages.length > 0 && (
            <p className="mt-3 text-xs text-rose-600">
              누락된 필수 사진:{" "}
              {missingImages.map((t) => IMAGE_TYPE_LABEL[t]).join(", ")}
            </p>
          )}
          <Nav
            onBack={() => setStep(1)}
            onNext={() => setStep(3)}
            nextDisabled={missingImages.length > 0}
            nextLabel="다음 · 정비견적서"
          />
        </StepCard>
      )}

      {step === 3 && (
        <StepCard
          title="3. 정비견적서 업로드"
          description="정비업체에서 발급한 견적서 또는 수리명세서를 PDF 또는 이미지로 제출해 주세요. OCR 로 부품·공임·도색 항목이 자동 추출됩니다."
        >
          <FileDrop
            label="정비견적서 (PDF / JPG / PNG)"
            file={estimate}
            onFile={setEstimate}
            accept=".pdf,image/*"
          />
          <Nav
            onBack={() => setStep(2)}
            onNext={() => setStep(4)}
            nextDisabled={!estimate}
            nextLabel="다음 · 추가 자료"
          />
        </StepCard>
      )}

      {step === 4 && (
        <StepCard
          title="4. 추가 자료 (선택)"
          description="경찰 신고 접수증, 블랙박스 캡처, 사고 경위서가 있으면 추가로 제출해 주세요. 추가 자료가 있을수록 정상 청구 자동 처리 가능성이 높아집니다."
        >
          <FileDrop
            label="경찰 신고 접수증 (선택)"
            file={policeReport}
            onFile={setPoliceReport}
            accept=".pdf,image/*"
          />
          <div className="mt-4">
            <label className="mb-1 block text-sm font-medium text-slate-700">
              사고 경위서 (선택)
            </label>
            <textarea
              value={accidentNote}
              onChange={(e) => setAccidentNote(e.target.value)}
              rows={4}
              placeholder="사고 당시 상황을 간단히 적어 주세요."
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[var(--brand)] focus:outline-none"
            />
          </div>
          <Nav
            onBack={() => setStep(3)}
            onNext={() => setStep(5)}
            nextLabel="다음 · 제출 전 검증"
          />
        </StepCard>
      )}

      {step === 5 && (
        <StepCard
          title="5. 제출 전 자동 검증"
          description="제출 직전, 시스템이 파일 형식·해상도·메타데이터·중복 여부를 자동 검사합니다. 검증을 통과한 청구는 리스크 분석 파이프라인으로 전송됩니다."
        >
          <ul className="space-y-2 text-sm">
            <CheckRow ok label="필수 사진 6종 모두 포함" />
            <CheckRow ok label="파일 형식 및 해상도 정상" />
            <CheckRow ok label="EXIF 메타데이터 검증 통과" />
            <CheckRow ok label="중복 파일 미탐지" />
            <CheckRow ok label="정비견적서 OCR 사전 추출 완료" />
          </ul>

          <div className="mt-5 rounded-md bg-slate-50 px-4 py-3 text-xs text-slate-600 ring-1 ring-slate-200">
            제출하시면 청구는 자동 접수되며, 시스템은 사고사진 포렌식 분석,
            정비견적서 검증, 정비업체 네트워크 분석을 수행합니다. 고객님께는
            접수 완료 안내가 표시되고, 추가 자료가 필요한 경우에만 별도로
            연락드립니다.
          </div>

          <Nav
            onBack={() => setStep(4)}
            onNext={handleSubmit}
            nextLabel="청구 제출"
            nextVariant="primary"
          />
        </StepCard>
      )}
    </div>
  );
}

function Stepper({ step }: { step: Step }) {
  const labels = ["기본정보", "사고사진", "견적서", "추가자료", "검증"];
  return (
    <ol className="mb-8 flex items-center justify-between gap-2">
      {labels.map((l, i) => {
        const n = (i + 1) as Step;
        const state =
          n < step ? "done" : n === step ? "current" : "pending";
        return (
          <li key={l} className="flex flex-1 items-center gap-2">
            <span
              className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                state === "done"
                  ? "bg-[var(--brand)] text-white"
                  : state === "current"
                    ? "bg-[var(--brand-soft)] text-[var(--brand)] ring-2 ring-[var(--brand)]"
                    : "bg-slate-200 text-slate-500"
              }`}
            >
              {n}
            </span>
            <span
              className={`text-xs ${
                state === "pending" ? "text-slate-400" : "text-slate-700"
              }`}
            >
              {l}
            </span>
            {i < labels.length - 1 && (
              <span className="ml-1 hidden h-px flex-1 bg-slate-200 sm:block" />
            )}
          </li>
        );
      })}
    </ol>
  );
}

function StepCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl bg-white p-6 ring-1 ring-slate-200">
      <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
      {description && (
        <p className="mt-1 text-sm leading-6 text-slate-600">{description}</p>
      )}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required = false,
  placeholder,
  className = "",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
  placeholder?: string;
  className?: string;
}) {
  return (
    <label className={`flex flex-col ${className}`}>
      <span className="mb-1 text-sm font-medium text-slate-700">
        {label}
        {required && <span className="ml-0.5 text-rose-500">*</span>}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[var(--brand)] focus:outline-none"
      />
    </label>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: Array<{ value: string; label: string }>;
}) {
  return (
    <label className="flex flex-col">
      <span className="mb-1 text-sm font-medium text-slate-700">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[var(--brand)] focus:outline-none"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function ImageDrop({
  label,
  file,
  onFile,
}: {
  label: string;
  file: UploadedFile | null;
  onFile: (f: UploadedFile | null) => void;
}) {
  return (
    <label className="flex h-32 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-center text-xs text-slate-600 hover:border-[var(--brand)] hover:bg-[var(--brand-soft)]">
      <input
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          onFile(f ? { name: f.name, size: f.size } : null);
        }}
      />
      <span className="font-medium text-slate-700">{label}</span>
      {file ? (
        <span className="mt-1 truncate text-[11px] text-emerald-700">
          ✓ {file.name}
        </span>
      ) : (
        <span className="mt-1 text-[11px] text-slate-400">탭하여 업로드</span>
      )}
    </label>
  );
}

function FileDrop({
  label,
  file,
  onFile,
  accept,
}: {
  label: string;
  file: UploadedFile | null;
  onFile: (f: UploadedFile | null) => void;
  accept: string;
}) {
  return (
    <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center text-sm text-slate-600 hover:border-[var(--brand)] hover:bg-[var(--brand-soft)]">
      <input
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          onFile(f ? { name: f.name, size: f.size } : null);
        }}
      />
      <span className="font-medium text-slate-700">{label}</span>
      {file ? (
        <span className="mt-1 text-xs text-emerald-700">
          ✓ {file.name} ({Math.round(file.size / 1024)} KB)
        </span>
      ) : (
        <span className="mt-1 text-xs text-slate-400">
          파일을 선택하거나 끌어다 놓으세요.
        </span>
      )}
    </label>
  );
}

function CheckRow({ ok, label }: { ok: boolean; label: string }) {
  return (
    <li className="flex items-center gap-2">
      <span
        className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] ${
          ok ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-500"
        }`}
      >
        ✓
      </span>
      <span className="text-sm text-slate-700">{label}</span>
    </li>
  );
}

function Nav({
  onBack,
  onNext,
  nextDisabled,
  nextLabel,
  nextVariant = "default",
}: {
  onBack?: () => void;
  onNext: () => void;
  nextDisabled?: boolean;
  nextLabel: string;
  nextVariant?: "default" | "primary";
}) {
  return (
    <div className="mt-6 flex items-center justify-between">
      <div>
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="rounded-md px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            ← 이전
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={onNext}
        disabled={nextDisabled}
        className={`rounded-md px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40 ${
          nextVariant === "primary"
            ? "bg-emerald-600 hover:bg-emerald-700"
            : "bg-[var(--brand)] hover:bg-[var(--brand-dark)]"
        }`}
      >
        {nextLabel}
      </button>
    </div>
  );
}
