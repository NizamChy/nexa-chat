import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function CTA() {
  return (
    <section className="px-6 py-24">
      <div className="mx-auto max-w-4xl rounded-3xl border border-white/10 bg-white/[0.04] px-6 py-16 text-center md:px-12">
        <h2 className="text-3xl font-bold md:text-5xl">
          Start a better conversation.
        </h2>

        <p className="mx-auto mt-5 max-w-xl text-sm leading-6 text-slate-500 md:text-base">
          Simple enough for one-to-one conversations.
          Flexible enough for the whole team.
        </p>

        <Link
          href="/login"
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-slate-950 hover:bg-slate-200"
        >
          Open Nexa Chat
          <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
}