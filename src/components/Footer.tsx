import React from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-charcoal-800 text-charcoal-300 mt-auto">
      <div className="container-main py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 bg-green-primary rounded-lg flex items-center justify-center">
                <RefreshCw className="h-3.5 w-3.5 text-white" />
              </div>
              <span className="text-lg font-bold text-white">
                Re<span className="text-green-400">Loop</span>
              </span>
            </div>
            <p className="text-sm text-charcoal-400 max-w-xs leading-relaxed">
              Stop useful things from becoming waste. Connecting donors with recipients 
              to prevent unnecessary disposal.
            </p>
            <p className="text-xs text-charcoal-500 mt-4">
              Built for sustainability hackathon 2024
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Platform</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/list-item" className="hover:text-green-400 transition-colors">List an Item</Link></li>
              <li><Link to="/find" className="hover:text-green-400 transition-colors">Find Resources</Link></li>
              <li><Link to="/institutional" className="hover:text-green-400 transition-colors">Institutional Mode</Link></li>
              <li><Link to="/impact" className="hover:text-green-400 transition-colors">Impact Dashboard</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-3">About</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/#how-it-works" className="hover:text-green-400 transition-colors">How it Works</Link></li>
              <li><Link to="/auth?mode=register" className="hover:text-green-400 transition-colors">Get Started</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-charcoal-700 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-charcoal-500">
            © 2024 ReLoop. All rights reserved. Built with ♻️ for a sustainable future.
          </p>
          <p className="text-xs text-charcoal-500">
            Preventing waste, one item at a time.
          </p>
        </div>
      </div>
    </footer>
  );
}
