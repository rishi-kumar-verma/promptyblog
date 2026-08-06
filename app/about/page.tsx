"use client";

import { motion } from "framer-motion";
import { BookOpen, Heart, Users, Zap, Shield, Sparkles } from "lucide-react";

export default function AboutPage() {
  const features = [
    { icon: Zap, title: "Lightning Fast", desc: "Built with Next.js for blazing speed" },
    { icon: Shield, title: "Quality Content", desc: "Admin-reviewed posts ensure quality" },
    { icon: Heart, title: "Community Driven", desc: "Connect with readers and creators" },
    { icon: Sparkles, title: "Rich Editor", desc: "Beautiful writing experience" },
  ];

  return (
    <div className="container mx-auto px-4 md:px-6 py-12 md:py-20 max-w-4xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-16"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
          <BookOpen className="w-4 h-4" />
          About Prompty
        </div>
        <h1 className="text-4xl md:text-6xl font-bold mb-6">
          Where stories find their{" "}
          <span className="bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">
            voice
          </span>
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Prompty is a modern blog platform designed for writers and readers
          who value quality, creativity, and connection. Whether you&apos;re
          sharing your expertise or discovering new perspectives, we&apos;re
          here to help you do it beautifully.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-16">
        {features.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-card border border-border rounded-2xl p-6"
          >
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-3">
              <f.icon className="w-5 h-5" />
            </div>
            <h3 className="font-semibold mb-1">{f.title}</h3>
            <p className="text-sm text-muted-foreground">{f.desc}</p>
          </motion.div>
        ))}
      </div>

      <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-8 md:p-12 text-white text-center">
        <Users className="w-12 h-12 mx-auto mb-4" />
        <h2 className="text-2xl md:text-3xl font-bold mb-3">
          Join our community
        </h2>
        <p className="text-white/90 mb-6 max-w-md mx-auto">
          Start writing, reading, and connecting today.
        </p>
        <a
          href="/register"
          className="inline-block px-6 py-3 rounded-xl bg-white text-indigo-600 font-medium"
        >
          Get Started Free
        </a>
      </div>
    </div>
  );
}
