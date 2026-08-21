"use client";

import { MessageCircle, Users, Zap } from "lucide-react";
import { motion } from "framer-motion";

const features = [
  {
    icon: MessageCircle,
    title: "Focused conversations",
    description:
      "Find a person by name or phone number and start talking without unnecessary steps.",
  },
  {
    icon: Zap,
    title: "Feels instant",
    description:
      "New messages appear automatically so conversations stay in sync.",
  },
  {
    icon: Users,
    title: "Built for groups",
    description:
      "Bring multiple people into one conversation without making the interface complicated.",
  },
];

export default function Features() {
  return (
    <section
      id="features"
      className="px-6 py-24"
    >
      <div className="mx-auto max-w-5xl">
        <div className="mb-12 max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            Built around conversations
          </p>

          <h2 className="mt-4 text-3xl font-bold md:text-4xl">
            Everything important.
            <span className="text-slate-500">
              Nothing distracting.
            </span>
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.1,
                }}
                className="rounded-3xl border border-white/10 bg-white/[0.03] p-6"
              >
                <div className="mb-6 flex h-11 w-11 items-center justify-center rounded-xl bg-white text-slate-950">
                  <Icon size={20} />
                </div>

                <h3 className="font-semibold">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-slate-500">
                  {feature.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}