import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Package, Calendar, ArrowRight } from 'lucide-react';
import type { Item } from '../types';
import { StatusBadge } from './StatusBadge';
import { clsx } from 'clsx';

interface ItemCardProps {
  item: Item;
  distance?: number;
  matchScore?: number;
  compact?: boolean;
}

const FALLBACK_IMAGES: Record<string, string> = {
  Furniture: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&q=75',
  Electronics: 'https://images.unsplash.com/photo-1593640408182-31c228f4a9a3?w=400&q=75',
  Books: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&q=75',
  Clothing: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=400&q=75',
  Appliances: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=75',
  'Construction Materials': 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=400&q=75',
  Other: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=75',
};

export function ItemCard({ item, distance, matchScore, compact }: ItemCardProps) {
  const imgSrc = item.imageUrl || FALLBACK_IMAGES[item.category] || FALLBACK_IMAGES.Other;

  return (
    <Link to={`/items/${item.id}`} className="block group">
      <div className="card-hover overflow-hidden h-full flex flex-col">
        {/* Image */}
        <div className="relative h-44 overflow-hidden bg-charcoal-50">
          <img
            src={imgSrc}
            alt={item.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
            onError={e => { (e.currentTarget as HTMLImageElement).src = FALLBACK_IMAGES.Other; }}
          />
          <div className="absolute top-2 left-2 flex gap-1.5">
            <StatusBadge status={item.status} size="sm" />
            {item.isDemo && (
              <span className="demo-tag">Demo</span>
            )}
          </div>
          {matchScore !== undefined && (
            <div className={clsx(
              'absolute top-2 right-2 rounded-full text-xs font-bold px-2.5 py-1 shadow-sm',
              matchScore >= 80 ? 'bg-green-primary text-white' :
              matchScore >= 60 ? 'bg-yellow-500 text-white' : 'bg-charcoal-500 text-white'
            )}>
              {matchScore}% match
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4 flex flex-col flex-1">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="font-semibold text-charcoal-800 group-hover:text-green-primary transition-colors line-clamp-1">
              {item.name}
            </h3>
            <span className="text-xs text-charcoal-400 whitespace-nowrap">{item.category}</span>
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-charcoal-500 mb-3">
            <span className="flex items-center gap-1">
              <Package className="h-3.5 w-3.5" />
              {item.quantity} available
            </span>
            <span className="flex items-center gap-1">
              <span className={clsx(
                'w-2 h-2 rounded-full',
                item.condition === 'Good' ? 'bg-green-500' :
                item.condition === 'Repairable' ? 'bg-yellow-500' : 'bg-red-400'
              )} />
              {item.condition}
            </span>
          </div>

          <div className="flex items-center gap-1 text-xs text-charcoal-400 mb-1">
            <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
            <span className="truncate">{item.location}</span>
            {distance !== undefined && (
              <span className="ml-auto whitespace-nowrap font-medium text-green-primary">
                {distance.toFixed(1)} km
              </span>
            )}
          </div>

          {!compact && (
            <p className="text-xs text-charcoal-400 line-clamp-2 mt-1 mb-3 flex-1">
              {item.description}
            </p>
          )}

          <div className="flex items-center justify-between mt-auto pt-3 border-t border-charcoal-100">
            <span className="text-xs text-charcoal-400">
              <Calendar className="h-3.5 w-3.5 inline mr-1" />
              {new Date(item.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
            </span>
            <span className="text-xs font-medium text-green-primary flex items-center gap-1 group-hover:gap-2 transition-all">
              View Details <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
