import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Plus, Search, RefreshCw, CheckCircle, BarChart2, Package, Users, Recycle, TrendingDown, ChevronRight, Building2 } from 'lucide-react';
import { useStore } from '../store/useStore';
import { calculateImpactMetrics } from '../lib/impact';
import { Button } from '../components/ui';
import { ItemCard } from '../components/ItemCard';

function AnimatedNumber({ value, duration = 1500 }: { value: number; duration?: number }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (value === 0) return;
    let start = 0;
    const step = value / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= value) { setDisplay(value); clearInterval(timer); }
      else setDisplay(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [value, duration]);
  return <>{display}</>;
}

const HOW_IT_WORKS = [
  { step: '01', icon: <Package className="h-6 w-6" />, title: 'List', desc: 'An owner identifies an item about to be discarded and lists it with condition, quantity, and location.' },
  { step: '02', icon: <Search className="h-6 w-6" />, title: 'Assess', desc: 'ReLoop evaluates the item\'s reuse potential and identifies nearby organizations that need it.' },
  { step: '03', icon: <Users className="h-6 w-6" />, title: 'Match', desc: 'The system scores compatibility based on category, quantity, condition, and distance.' },
  { step: '04', icon: <RefreshCw className="h-6 w-6" />, title: 'Transfer', desc: 'The recipient requests the item. The owner reviews and accepts. Pickup is coordinated.' },
  { step: '05', icon: <BarChart2 className="h-6 w-6" />, title: 'Measure', desc: 'ReLoop tracks the transfer and calculates the estimated waste and cost avoided.' },
];

export function Home() {
  const { items } = useStore();
  const navigate = useNavigate();
  const metrics = calculateImpactMetrics(items);
  const recentItems = items.filter(i => i.status === 'Available').slice(0, 3);

  return (
    <div>
      {/* ── Hero ── */}
      <section className="hero-gradient py-20 px-4">
        <div className="container-main text-center">
          <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            <Recycle className="h-3.5 w-3.5" />
            Circular Economy Platform
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold text-charcoal-800 mb-4 leading-tight">
            Stop useful things<br />
            <span className="text-green-primary">from becoming waste.</span>
          </h1>
          <p className="text-lg text-charcoal-500 max-w-xl mx-auto mb-10 leading-relaxed">
            Give unused and replaceable resources another useful life by connecting them with 
            people and organizations that need them.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button variant="primary" size="lg" onClick={() => navigate('/list-item')} id="hero-list-btn">
              <Plus className="h-5 w-5" />
              List an Item
            </Button>
            <Button variant="outline" size="lg" onClick={() => navigate('/find')} id="hero-find-btn">
              <Search className="h-5 w-5" />
              Find Resources
            </Button>
          </div>
        </div>
      </section>

      {/* ── Concept Visual ── */}
      <section className="py-14 px-4 bg-white">
        <div className="container-main">
          <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-0">
            {/* Traditional path */}
            <div className="flex-1 text-center">
              <div className="inline-block bg-red-50 border-2 border-red-200 rounded-xl p-5 mb-2">
                <p className="text-xs font-bold text-red-500 uppercase tracking-wide mb-1">Without ReLoop</p>
                <p className="font-semibold text-charcoal-700">Useful Resource</p>
                <div className="flex items-center justify-center my-2 text-charcoal-300 text-xl">↓</div>
                <p className="text-charcoal-500 text-sm">Disposal / Landfill</p>
                <div className="flex items-center justify-center my-2 text-charcoal-300 text-xl">↓</div>
                <p className="text-xs text-red-500 font-medium">🗑️ Preventable Waste</p>
              </div>
            </div>

            <div className="flex-shrink-0 flex items-center justify-center md:px-8">
              <div className="w-12 h-12 bg-green-primary rounded-full flex items-center justify-center shadow-green-glow">
                <RefreshCw className="h-6 w-6 text-white" />
              </div>
            </div>

            {/* ReLoop path */}
            <div className="flex-1 text-center">
              <div className="inline-block bg-green-50 border-2 border-green-300 rounded-xl p-5 mb-2">
                <p className="text-xs font-bold text-green-700 uppercase tracking-wide mb-1">With ReLoop</p>
                <p className="font-semibold text-charcoal-700">Useful Resource</p>
                <div className="flex items-center justify-center my-1 gap-2 text-sm text-green-primary font-medium">
                  <span>Assess</span>
                  <ArrowRight className="h-4 w-4" />
                  <span>Match</span>
                  <ArrowRight className="h-4 w-4" />
                  <span>Reuse</span>
                </div>
                <div className="flex items-center justify-center my-1 text-charcoal-300 text-lg">↓</div>
                <p className="text-xs text-green-700 font-medium">♻️ Zero Waste Transfer</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Live Impact Stats ── */}
      <section className="py-14 px-4 bg-green-primary">
        <div className="container-main">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold text-white mb-2">Live Impact Metrics</h2>
            <p className="text-green-100 text-sm">Updated in real-time from platform activity</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { label: 'Items Listed', value: metrics.itemsListed, icon: <Package className="h-6 w-6" />, suffix: '' },
              { label: 'Successful Matches', value: metrics.itemsMatched, icon: <CheckCircle className="h-6 w-6" />, suffix: '' },
              { label: 'Items Reused', value: metrics.itemsReused, icon: <Recycle className="h-6 w-6" />, suffix: '' },
              { label: 'Waste Avoided (Est.)', value: metrics.wasteAvoidedKg, icon: <TrendingDown className="h-6 w-6" />, suffix: ' kg' },
            ].map(m => (
              <div key={m.label} className="bg-white/10 backdrop-blur rounded-2xl p-5 text-center">
                <div className="text-green-200 flex justify-center mb-3">{m.icon}</div>
                <p className="text-3xl font-extrabold text-white mb-1">
                  <AnimatedNumber value={m.value} />{m.suffix}
                </p>
                <p className="text-green-100 text-xs font-medium">{m.label}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-4">
            <p className="text-green-200 text-xs">* Waste figures are estimated based on category weights</p>
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="py-16 px-4 bg-white" id="how-it-works">
        <div className="container-main">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-charcoal-800 mb-3">How ReLoop Works</h2>
            <p className="text-charcoal-500 max-w-lg mx-auto">
              A simple 5-step process that prevents useful items from becoming unnecessary waste.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {HOW_IT_WORKS.map((step, idx) => (
              <div key={step.step} className="relative flex flex-col items-center text-center">
                {idx < HOW_IT_WORKS.length - 1 && (
                  <div className="hidden md:block absolute top-8 left-1/2 w-full h-0.5 bg-green-100 z-0" />
                )}
                <div className="relative z-10 w-16 h-16 bg-green-primary rounded-2xl flex items-center justify-center text-white mb-4 shadow-md">
                  {step.icon}
                </div>
                <span className="text-xs font-bold text-green-primary mb-1">{step.step}</span>
                <h3 className="text-base font-bold text-charcoal-800 mb-2">{step.title}</h3>
                <p className="text-xs text-charcoal-500 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Available Items Preview ── */}
      {recentItems.length > 0 && (
        <section className="py-14 px-4 bg-green-50">
          <div className="container-main">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold text-charcoal-800 mb-1">Available Resources</h2>
                <p className="text-charcoal-500 text-sm">Items ready to be reused — waiting for a recipient</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => navigate('/find')} id="viewall-btn">
                View All
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {recentItems.map(item => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Institutional CTA ── */}
      <section className="py-14 px-4 bg-charcoal-800">
        <div className="container-main">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div>
              <div className="inline-flex items-center gap-2 bg-green-primary/20 text-green-400 rounded-full px-3 py-1 text-xs font-medium mb-4">
                <Building2 className="h-3.5 w-3.5" />
                Institutional Mode
              </div>
              <h2 className="text-2xl font-bold text-white mb-3">
                Renovating or replacing equipment at scale?
              </h2>
              <p className="text-charcoal-300 text-sm max-w-lg leading-relaxed">
                Colleges, offices, hotels, and institutions can list multiple items at once. 
                ReLoop automatically finds the best recipients for your entire inventory.
              </p>
            </div>
            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate('/institutional')}
              id="institutional-cta-btn"
              className="flex-shrink-0"
            >
              Create Institutional Inventory
              <ArrowRight className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
