import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-[480px] flex-col items-center justify-center px-8 text-center">
      <h1 className="text-[20px] font-semibold">This page isn&apos;t here</h1>
      <p className="mt-1.5 text-[15px] text-mute">The link may be old. Your data is safe.</p>
      <Link href="/home" className="mt-6 rounded-full bg-accent-fill text-on-accent px-6 py-3 font-semibold">
        Go to Home
      </Link>
    </div>
  );
}
