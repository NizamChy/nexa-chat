"use client";

import { motion } from "framer-motion";

export default function ProductPreview() {
  return (
    <section className="px-6 pb-24">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7 }}
        className="mx-auto max-w-5xl"
      >
        <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] shadow-2xl">
          <div className="flex items-center gap-2 border-b border-white/10 px-5 py-4">
            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          </div>

          <div className="grid min-h-[420px] md:grid-cols-[280px_1fr]">
            <div className="hidden border-r border-white/10 p-5 md:block">
              <div className="mb-6 h-8 w-28 rounded bg-white/10" />

              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="mb-3 flex gap-3 rounded-xl p-3"
                >
                  <div className="h-10 w-10 rounded-full bg-white/10" />

                  <div className="flex-1">
                    <div className="h-3 w-20 rounded bg-white/10" />
                    <div className="mt-2 h-2 w-28 rounded bg-white/5" />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col p-5 md:p-8">
              <div className="border-b border-white/10 pb-5">
                <div className="h-4 w-32 rounded bg-white/10" />
                <div className="mt-2 h-2 w-16 rounded bg-white/5" />
              </div>

              <div className="flex flex-1 flex-col justify-end gap-4 py-8">
                <div className="max-w-xs rounded-2xl rounded-bl-sm bg-white/10 p-4 text-sm text-slate-300">
                  Hey! How&apos;s the new project going?
                </div>

                <div className="ml-auto max-w-xs rounded-2xl rounded-br-sm bg-white p-4 text-sm text-slate-900">
                  Pretty good. I&apos;m building the chat experience now.
                </div>

                <div className="max-w-xs rounded-2xl rounded-bl-sm bg-white/10 p-4 text-sm text-slate-300">
                  Nice. The realtime part should be interesting.
                </div>
              </div>

              <div className="h-12 rounded-xl border border-white/10 bg-white/[0.03]" />
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}