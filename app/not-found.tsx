import Link from "next/link";

export default function NotFound() {
  return (
    <main className="wrap min-h-[70vh] pt-32">
      <h1 className="text-4xl">This page isn’t here</h1>
      <p className="mt-3">The home may have been taken down.</p>
      <Link href="/#homes" className="btn mt-6">See all homes</Link>
    </main>
  );
}
