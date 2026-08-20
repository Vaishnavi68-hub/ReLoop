import React, { useState, useMemo } from 'react';
import { Search, SlidersHorizontal, MapPin, Package, X, ChevronDown } from 'lucide-react';
import { useStore } from '../store/useStore';
import { ItemCard } from '../components/ItemCard';
import { Button, EmptyState } from '../components/ui';
import { haversineDistance, approximateCoordinates } from '../lib/location';
import type { ItemCategory, ItemCondition } from '../types';
import { clsx } from 'clsx';

const CATEGORIES: ItemCategory[] = ['Furniture', 'Electronics', 'Books', 'Clothing', 'Appliances', 'Construction Materials', 'Other'];
const CONDITIONS: ItemCondition[] = ['Good', 'Repairable', 'Poor'];
const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'distance', label: 'Nearest First' },
  { value: 'quantity', label: 'Most Available' },
];

const USER_COORDS = approximateCoordinates('Pune');

export function FindResources() {
  const { items } = useStore();
  const [query, setQuery] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [filters, setFilters] = useState({
    category: '' as ItemCategory | '',
    condition: '' as ItemCondition | '',
    maxDistance: 50,
    minQuantity: 1,
  });
  const [sort, setSort] = useState('newest');

  const available = useMemo(() =>
    items.filter(i => i.status === 'Available' || i.status === 'Requested'),
    [items]
  );

  const filtered = useMemo(() => {
    return available
      .filter(item => {
        if (query) {
          const q = query.toLowerCase();
          if (!item.name.toLowerCase().includes(q) &&
              !item.description.toLowerCase().includes(q) &&
              !item.category.toLowerCase().includes(q) &&
              !item.location.toLowerCase().includes(q)) return false;
        }
        if (filters.category && item.category !== filters.category) return false;
        if (filters.condition && item.condition !== filters.condition) return false;
        if (item.quantity < filters.minQuantity) return false;
        const dist = haversineDistance(USER_COORDS, item.coordinates);
        if (dist > filters.maxDistance) return false;
        return true;
      })
      .sort((a, b) => {
        if (sort === 'distance') {
          return haversineDistance(USER_COORDS, a.coordinates) - haversineDistance(USER_COORDS, b.coordinates);
        }
        if (sort === 'quantity') return b.quantity - a.quantity;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [available, query, filters, sort]);

  const hasFilters = filters.category || filters.condition || filters.maxDistance < 50 || filters.minQuantity > 1;

  function clearFilters() {
    setFilters({ category: '', condition: '', maxDistance: 50, minQuantity: 1 });
  }

  return (
    <div className="min-h-screen bg-charcoal-50">
      {/* Header */}
      <div className="bg-white border-b border-charcoal-100 py-8 px-4">
        <div className="container-main">
          <h1 className="text-3xl font-bold text-charcoal-800 mb-1">Find resources near you.</h1>
          <p className="text-charcoal-500 mb-6">Browse available items listed by institutions and individuals in Pune and nearby areas.</p>

          {/* Search bar */}
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-charcoal-400" />
              <input
                id="resource-search"
                type="text"
                className="input pl-10 h-11"
                placeholder="Search for desks, chairs, books, electronics..."
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
              {query && (
                <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal-400 hover:text-charcoal-600">
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <Button
              variant={filterOpen ? 'primary' : 'outline'}
              onClick={() => setFilterOpen(o => !o)}
              id="toggle-filters-btn"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
              {hasFilters && <span className="w-2 h-2 bg-orange-500 rounded-full" />}
            </Button>
            <div className="relative hidden sm:block">
              <select
                className="select h-11 pr-8 text-sm"
                value={sort}
                onChange={e => setSort(e.target.value)}
                id="sort-select"
              >
                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>

          {/* Filter panel */}
          {filterOpen && (
            <div className="mt-4 p-4 bg-charcoal-50 rounded-xl border border-charcoal-200 animate-slide-up">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {/* Category */}
                <div>
                  <label className="label">Category</label>
                  <select
                    className="select text-sm"
                    value={filters.category}
                    onChange={e => setFilters(f => ({ ...f, category: e.target.value as ItemCategory | '' }))}
                    id="filter-category"
                  >
                    <option value="">All Categories</option>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                {/* Condition */}
                <div>
                  <label className="label">Condition</label>
                  <select
                    className="select text-sm"
                    value={filters.condition}
                    onChange={e => setFilters(f => ({ ...f, condition: e.target.value as ItemCondition | '' }))}
                    id="filter-condition"
                  >
                    <option value="">Any Condition</option>
                    {CONDITIONS.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                {/* Distance */}
                <div>
                  <label className="label">Max Distance: {filters.maxDistance} km</label>
                  <input
                    type="range"
                    min={1}
                    max={50}
                    value={filters.maxDistance}
                    onChange={e => setFilters(f => ({ ...f, maxDistance: parseInt(e.target.value) }))}
                    className="w-full accent-green-primary"
                    id="filter-distance"
                  />
                </div>

                {/* Min quantity */}
                <div>
                  <label className="label">Min Quantity</label>
                  <input
                    type="number"
                    min={1}
                    className="input text-sm"
                    value={filters.minQuantity}
                    onChange={e => setFilters(f => ({ ...f, minQuantity: parseInt(e.target.value) || 1 }))}
                    id="filter-quantity"
                  />
                </div>
              </div>
              {hasFilters && (
                <button onClick={clearFilters} className="mt-3 text-sm text-red-500 hover:text-red-600 flex items-center gap-1" id="clear-filters-btn">
                  <X className="h-3.5 w-3.5" /> Clear all filters
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Results */}
      <div className="container-main py-8">
        {/* Result count */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-charcoal-500">
            <span className="font-semibold text-charcoal-700">{filtered.length}</span> item{filtered.length !== 1 ? 's' : ''} found
            {query && <span> for "<span className="text-green-primary">{query}</span>"</span>}
          </p>
          {/* Active filter chips */}
          <div className="flex flex-wrap gap-2">
            {filters.category && (
              <span className="badge-green flex items-center gap-1">
                {filters.category}
                <button onClick={() => setFilters(f => ({ ...f, category: '' }))}><X className="h-3 w-3" /></button>
              </span>
            )}
            {filters.condition && (
              <span className="badge-orange flex items-center gap-1">
                {filters.condition}
                <button onClick={() => setFilters(f => ({ ...f, condition: '' }))}><X className="h-3 w-3" /></button>
              </span>
            )}
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<Package className="h-12 w-12" />}
            title="No items found"
            description={query ? `No results for "${query}". Try different keywords or adjust your filters.` : "No available items match your current filters."}
            action={hasFilters || query ? (
              <Button variant="outline" onClick={() => { clearFilters(); setQuery(''); }}>Clear filters</Button>
            ) : undefined}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(item => {
              const dist = haversineDistance(USER_COORDS, item.coordinates);
              return (
                <ItemCard
                  key={item.id}
                  item={item}
                  distance={dist}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
