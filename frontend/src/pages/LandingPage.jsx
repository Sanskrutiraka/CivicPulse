import { Link } from 'react-router-dom';
import { Zap, Shield, Brain, BarChart3, Users, ArrowRight, CheckCircle } from 'lucide-react';

export default function LandingPage() {
  const features = [
    { icon: Brain, title: 'AI-Powered Classification', desc: 'Automatic complaint categorization using advanced NLP models' },
    { icon: Shield, title: 'Human-in-the-Loop', desc: 'Officers review low-confidence AI decisions with mandatory justification' },
    { icon: BarChart3, title: 'Real-time Analytics', desc: 'Live dashboards with department-wise metrics and SLA tracking' },
    { icon: Users, title: 'Multi-role Access', desc: 'Citizen, Officer, and Admin roles with secure RBAC' },
  ];

  return (
    <div className="min-h-screen bg-surface-950 overflow-hidden">
      {/* Hero Section */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-600/20 via-transparent to-purple-600/10" />
        <div className="absolute top-20 left-20 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-20 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-32">
          <nav className="flex items-center justify-between mb-20">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg shadow-primary-600/40">
                <Zap size={22} className="text-white" />
              </div>
              <span className="text-xl font-bold text-white">CivicPulse<span className="text-primary-400">+</span></span>
            </div>
            <div className="flex items-center gap-3">
              <Link to="/login" className="btn-secondary text-sm !py-2 !px-5">Sign In</Link>
              <Link to="/register" className="btn-primary text-sm !py-2 !px-5">Get Started</Link>
            </div>
          </nav>

          <div className="text-center max-w-4xl mx-auto animate-fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-400 text-sm font-medium mb-8">
              <Zap size={14} />
              AI-Augmented GovTech Platform
            </div>
            <h1 className="text-5xl sm:text-7xl font-extrabold text-white leading-tight mb-6">
              Resolve Public
              <span className="block bg-gradient-to-r from-primary-400 via-purple-400 to-primary-300 bg-clip-text text-transparent">
                Grievances Smarter
              </span>
            </h1>
            <p className="text-xl text-white/50 max-w-2xl mx-auto mb-10 leading-relaxed">
              Enterprise-grade complaint resolution powered by AI classification,
              priority scoring, and human-in-the-loop workflows.
            </p>
            <div className="flex items-center justify-center gap-4">
              <Link to="/register" className="btn-primary text-lg !py-4 !px-8 flex items-center gap-2">
                Submit a Complaint <ArrowRight size={20} />
              </Link>
              <Link to="/login" className="btn-secondary text-lg !py-4 !px-8">
                Officer Login
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-32">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-white mb-4">Enterprise-Grade Features</h2>
          <p className="text-white/40 max-w-xl mx-auto">Built with microservices architecture, event-driven design, and production-ready security</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map(({ icon: Icon, title, desc }, i) => (
            <div key={i} className="glass-card-hover p-6 group animate-slide-up" style={{ animationDelay: `${i * 100}ms` }}>
              <div className="w-12 h-12 rounded-xl bg-primary-500/10 flex items-center justify-center mb-4 group-hover:bg-primary-500/20 transition-all">
                <Icon size={24} className="text-primary-400" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
              <p className="text-sm text-white/40 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Tech Stack */}
      <section className="border-t border-white/5 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <h3 className="text-center text-lg font-semibold text-white/30 mb-8">BUILT WITH</h3>
          <div className="flex flex-wrap items-center justify-center gap-8 text-white/20 text-sm font-medium">
            {['Spring Boot', 'React', 'FastAPI', 'PostgreSQL', 'Kafka', 'Redis', 'Docker', 'JWT + OAuth2'].map(t => (
              <div key={t} className="flex items-center gap-2"><CheckCircle size={14} className="text-primary-500/50" />{t}</div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
