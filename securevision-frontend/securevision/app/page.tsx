import Link from 'next/link';
import { Shield, Camera, AlertTriangle, Eye, Zap, Lock } from 'lucide-react';

const features = [
  { icon: Eye, title: 'Real-Time Detection', desc: 'AI-powered object detection running at 30fps with sub-second alert response time.' },
  { icon: AlertTriangle, title: 'Instant Alerts', desc: 'Automated notifications when weapons or suspicious activity are detected with configurable cooldown periods.' },
  { icon: Camera, title: 'Multi-Camera Support', desc: 'Connect live feeds or upload recorded footage for AI analysis and threat identification.' },
  { icon: Zap, title: 'High Confidence AI', desc: 'Machine learning models trained to detect threats with >60% confidence threshold to minimize false positives.' },
  { icon: Lock, title: 'Secure Access', desc: 'JWT-based authentication ensures only authorized personnel can access the surveillance dashboard.' },
  { icon: Shield, title: 'Audit Trail', desc: 'Every alert is logged with timestamp, confidence score, and notification status for compliance.' },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#0A0A0F]">
      {/* Nav */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-[#1E1E2E] bg-[#0A0A0F]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="relative w-8 h-8">
              <div className="absolute inset-0 bg-red-600 rounded rotate-45" />
              <Shield className="relative z-10 w-5 h-5 text-white absolute top-1.5 left-1.5" />
            </div>
            <span className="font-heading text-xl font-bold tracking-widest uppercase">
              Secure<span className="text-red-500">Vision</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm text-gray-400 hover:text-white transition-colors px-4 py-2">
              Login
            </Link>
            <Link
              href="/register"
              className="text-sm font-medium bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative pt-32 pb-24 px-6 overflow-hidden">
        {/* Grid background */}
        <div className="absolute inset-0 bg-grid-pattern opacity-40" />
        {/* Red glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-red-600/5 rounded-full blur-[120px]" />

        <div className="relative max-w-5xl mx-auto text-center">
          {/* Tag */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-red-600/30 bg-red-600/10 text-red-400 text-xs font-mono tracking-widest uppercase mb-8">
            <span className="w-1.5 h-1.5 bg-red-500 rounded-full blink" />
            AI-Powered Surveillance System
          </div>

          <h1 className="font-heading text-6xl md:text-8xl font-bold uppercase tracking-tight leading-none mb-6">
            Real-Time
            <br />
            <span className="text-red-500">Threat</span> Detection
          </h1>

          <p className="text-gray-400 text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
            Advanced computer vision and machine learning to detect weapons,
            and suspicious activity — with instant alerts and a powerful analytics dashboard.
          </p>

          <div className="flex items-center justify-center gap-4">
            <Link
              href="/register"
              className="px-8 py-3.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded transition-all duration-200 hover:shadow-[0_0_30px_rgba(232,32,26,0.4)]"
            >
              Start Monitoring
            </Link>
            <Link
              href="/login"
              className="px-8 py-3.5 border border-[#1E1E2E] hover:border-red-600/50 text-gray-300 hover:text-white font-semibold rounded transition-all duration-200"
            >
              Sign In
            </Link>
          </div>
        </div>

        {/* Real Live Application Feed */}
        <div className="relative max-w-6xl mx-auto mt-20">
          <div className="rounded-2xl border border-[#1E1E2E] bg-[#12121A]/80 backdrop-blur-xl overflow-hidden shadow-2xl">
            {/* Fake browser bar */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-[#1E1E2E] bg-[#0A0A0F]">
              <div className="w-3 h-3 rounded-full bg-red-500/60" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
              <div className="w-3 h-3 rounded-full bg-green-500/60" />
              <div className="flex-1 mx-4 h-5 bg-[#1E1E2E] rounded text-[10px] font-mono text-gray-400 flex items-center px-3">
                securevision.local/live-monitoring
              </div>
            </div>

            {/* Application container */}
            <div className="p-6">

              {/* Main Surveillance Camera Feed */}
              <div className="rounded-xl border border-red-600/30 bg-[#0A0A0F]/80 p-5 shadow-[0_0_20px_rgba(220,38,38,0.15)] transition-transform hover:-translate-y-1 duration-300">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-heading font-bold uppercase text-white tracking-widest text-lg">Main Camera Feed</h3>
                  <span className="flex items-center gap-1.5 text-[10px] text-green-400 font-mono bg-green-900/20 px-3 py-1.5 rounded border border-green-500/30">
                    <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                    CONNECTION SECURE
                  </span>
                </div>
                <div className="w-full aspect-video bg-black rounded-lg border border-[#1E1E2E] overflow-hidden relative group">
                  <video
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-all duration-500"
                  >
                    <source src="/142363-780562112_medium.mp4" type="video/mp4" />
                    Your browser does not support the video element.
                  </video>
                  <div className="absolute top-4 left-4 text-[11px] text-red-500 font-mono bg-black/80 px-3 py-1.5 rounded border border-red-500/50 backdrop-blur-sm flex items-center gap-2 tracking-widest">
                    <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                    REC
                  </div>
                  <div className="absolute top-4 right-4 text-[11px] text-gray-400 font-mono bg-black/80 px-3 py-1.5 rounded border border-[#1E1E2E] backdrop-blur-sm tracking-widest">
                    CAM_01_MAIN
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-red-500 text-xs font-mono tracking-[0.3em] uppercase mb-3">Capabilities</p>
            <h2 className="font-heading text-5xl font-bold uppercase">What SecureVision Does</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, desc }, i) => (
              <div
                key={title}
                className="rounded-xl border border-[#1E1E2E] bg-[#12121A] p-6 hover:border-red-600/30 transition-all duration-300 group"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className="w-10 h-10 bg-red-600/10 rounded-lg flex items-center justify-center mb-4 group-hover:bg-red-600/20 transition-colors">
                  <Icon className="w-5 h-5 text-red-400" />
                </div>
                <h3 className="font-heading text-lg font-bold uppercase tracking-wide mb-2">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="rounded-2xl border border-red-600/20 bg-gradient-to-br from-red-600/10 to-transparent p-12">
            <h2 className="font-heading text-5xl font-bold uppercase mb-4">
              Ready to Secure <br /> Your Premises?
            </h2>
            <p className="text-gray-400 mb-8">
              Join organizations using AI-powered surveillance to protect assets and prevent threats.
            </p>
            <Link
              href="/register"
              className="inline-flex px-10 py-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded text-lg transition-all hover:shadow-[0_0_40px_rgba(232,32,26,0.5)]"
            >
              Get Started Free
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#1E1E2E] py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="relative w-6 h-6">
              <div className="absolute inset-0 bg-red-600 rounded rotate-45" />
              <Shield className="relative z-10 w-4 h-4 text-white absolute top-1 left-1" />
            </div>
            <span className="font-heading text-sm tracking-widest uppercase">
              Secure<span className="text-red-500">Vision</span>
            </span>
          </div>
          <p className="text-gray-600 text-xs font-mono">© 2024 SecureVision. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
