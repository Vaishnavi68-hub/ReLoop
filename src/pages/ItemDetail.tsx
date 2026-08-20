import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Package, Calendar, Tag, Layers, CheckCircle, AlertCircle } from 'lucide-react';
import { useStore } from '../store/useStore';
import { RequestModal } from '../components/RequestModal';
import { StatusBadge } from '../components/StatusBadge';
import { MatchScore } from '../components/MatchScore';
import { Button, EmptyState } from '../components/ui';
import { calculateMatchScore, getTopMatches } from '../lib/matcher';
import { haversineDistance, approximateCoordinates } from '../lib/location';

const FALLBACK_IMAGES: Record<string, string> = {
  Furniture: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80',
  Electronics: 'https://images.unsplash.com/photo-1593640408182-31c228f4a9a3?w=800&q=80',
  Books: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=800&q=80',
  Clothing: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=800&q=80',
  Appliances: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80',
  'Construction Materials': 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80',
  Other: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80',
};

export function ItemDetail() {
  const { id } = useParams<{ id: string }>();
  const { items, recipientOrgs, currentUser } = useStore();
  const navigate = useNavigate();
  const [requestOpen, setRequestOpen] = useState(false);

  const item = items.find(i => i.id === id);
  if (!item) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <EmptyState
          title="Item not found"
          description="This listing may have been removed or the link is incorrect."
          action={<Button variant="primary" onClick={() => navigate('/find')}>Browse Resources</Button>}
        />
      </div>
    );
  }

  const imgSrc = item.imageUrl || FALLBACK_IMAGES[item.category] || FALLBACK_IMAGES.Other;
  const topMatches = getTopMatches(item, recipientOrgs, 5);
  const isAvailable = item.status === 'Available';
  const userCoords = currentUser?.coordinates ?? approximateCoordinates('Pune');
  const distanceFromUser = haversineDistance(userCoords, item.coordinates);

  const infoRows = [
    { icon: <Package className="h-4 w-4" />, label: 'Quantity', value: `${item.quantity} units` },
    { icon: <Tag className="h-4 w-4" />, label: 'Category', value: item.category },
    { icon: <CheckCircle className="h-4 w-4" />, label: 'Condition', value: item.condition },
    { icon: <Layers className="h-4 w-4" />, label: 'Material', value: item.material || '—' },
    { icon: <MapPin className="h-4 w-4" />, label: 'Location', value: item.location },
    { icon: <Calendar className="h-4 w-4" />, label: 'Available From', value: item.availableFrom ? new Date(item.availableFrom).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '—' },
  ];

  return (
    <div className="min-h-screen bg-charcoal-50 py-8 px-4">
      <div className="container-main max-w-5xl">
        {/* Back */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm text-charcoal-500 hover:text-charcoal-700 mb-6 transition-colors"
          id="back-btn"
        >
          <ArrowLeft className="h-4 w-4" /> Back to listings
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Main content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image */}
            <div className="card overflow-hidden p-0">
              <div className="relative h-72 md:h-96 bg-charcoal-100">
                <img
                  src={imgSrc}
                  alt={item.name}
                  className="w-full h-full object-cover"
                  onError={e => { (e.currentTarget as HTMLImageElement).src = FALLBACK_IMAGES.Other; }}
                />
                <div className="absolute top-4 left-4 flex gap-2">
                  <StatusBadge status={item.status} />
                  {item.isDemo && <span className="demo-tag">Demo Item</span>}
                </div>
              </div>
              <div className="p-6">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <h1 className="text-2xl font-bold text-charcoal-800 mb-1">{item.name}</h1>
                    <p className="text-sm text-charcoal-400">Listed by <span className="font-medium text-charcoal-600">{item.ownerName}</span></p>
                  </div>
                  <span className="text-3xl font-extrabold text-green-primary whitespace-nowrap">{item.quantity}</span>
                </div>

                {/* Info grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-5">
                  {infoRows.map(row => (
                    <div key={row.label} className="bg-charcoal-50 rounded-lg p-3">
                      <div className="flex items-center gap-1.5 text-charcoal-400 mb-1">
                        {row.icon}
                        <span className="text-xs font-medium">{row.label}</span>
                      </div>
                      <p className="text-sm font-semibold text-charcoal-700">{row.value}</p>
                    </div>
                  ))}
                </div>

                {/* Description */}
                <div>
                  <h3 className="text-sm font-semibold text-charcoal-600 mb-2">Description</h3>
                  <p className="text-sm text-charcoal-600 leading-relaxed">{item.description}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Action panel + Matches */}
          <div className="space-y-5">
            {/* Action card */}
            <div className="card p-5 sticky top-20">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-green-primary rounded-xl flex items-center justify-center">
                  <MapPin className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-charcoal-700">{item.location}</p>
                  <p className="text-xs text-charcoal-400">{distanceFromUser.toFixed(1)} km from your location</p>
                </div>
              </div>

              {isAvailable ? (
                <>
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full mb-3"
                    onClick={() => {
                      if (!currentUser) { navigate('/auth?mode=login'); return; }
                      setRequestOpen(true);
                    }}
                    id="request-resource-btn"
                  >
                    Request This Resource
                  </Button>
                  <p className="text-xs text-charcoal-400 text-center">
                    The owner will review your request and respond within 24 hours.
                  </p>
                </>
              ) : (
                <div className="bg-charcoal-50 rounded-xl p-4 text-center">
                  <AlertCircle className="h-6 w-6 text-charcoal-400 mx-auto mb-2" />
                  <p className="text-sm font-medium text-charcoal-600">This item is {item.status}</p>
                  <p className="text-xs text-charcoal-400 mt-1">It is no longer available for new requests.</p>
                </div>
              )}

              <div className="mt-4 pt-4 border-t border-charcoal-100">
                <p className="text-xs text-charcoal-400">
                  Posted {new Date(item.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
              </div>
            </div>

            {/* Top matches */}
            {topMatches.length > 0 && (
              <div className="card p-5">
                <h3 className="text-sm font-semibold text-charcoal-700 mb-4">
                  Potential Recipients Nearby
                </h3>
                <div className="space-y-4">
                  {topMatches.map(({ org, match }) => (
                    <div key={org.id} className="border border-charcoal-100 rounded-xl p-3">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-charcoal-700 truncate">{org.name}</p>
                          <p className="text-xs text-charcoal-400">{org.type} · {match.distance} km away</p>
                        </div>
                        <MatchScore score={match.score} size="sm" />
                      </div>
                      {org.needs.find(n => n.category === item.category) && (
                        <div className="bg-green-50 rounded-lg px-2.5 py-1.5 text-xs text-green-700">
                          Needs: {org.needs.find(n => n.category === item.category)?.quantity} {item.category.toLowerCase()}
                        </div>
                      )}
                      <ul className="mt-2 space-y-0.5">
                        {match.reasons.slice(0, 3).map((r, i) => (
                          <li key={i} className="text-xs text-charcoal-500 flex items-center gap-1">
                            <span className="text-green-500">✓</span> {r}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <RequestModal item={item} open={requestOpen} onClose={() => setRequestOpen(false)} />
    </div>
  );
}
