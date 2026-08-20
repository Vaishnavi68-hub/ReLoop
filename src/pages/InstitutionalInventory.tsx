import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Plus, Trash2, Search, CheckCircle, ArrowRight, Package } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Button, Input, Card } from '../components/ui';
import { approximateCoordinates } from '../lib/location';
import { calculateMatchScore } from '../lib/matcher';

import { MatchScore } from '../components/MatchScore';
import type { ItemCategory, ItemCondition, InventoryItem } from '../types';
import { clsx } from 'clsx';

const CATEGORIES: { value: ItemCategory; label: string }[] = [
  { value: 'Furniture', label: 'Furniture' },
  { value: 'Electronics', label: 'Electronics' },
  { value: 'Books', label: 'Books' },
  { value: 'Clothing', label: 'Clothing' },
  { value: 'Appliances', label: 'Appliances' },
  { value: 'Construction Materials', label: 'Construction Materials' },
  { value: 'Other', label: 'Other' },
];
const CONDITIONS: { value: ItemCondition; label: string }[] = [
  { value: 'Good', label: 'Good' },
  { value: 'Repairable', label: 'Repairable' },
  { value: 'Poor', label: 'Poor' },
];

type Step = 'form' | 'matching' | 'done';

interface MatchAllocation {
  orgId: string;
  orgName: string;
  orgType: string;
  quantity: number;
  score: number;
}

interface ItemWithMatches {
  item: InventoryItem;
  allocations: MatchAllocation[];
}

function newRow(): InventoryItem {
  return {
    id: `row-${Date.now()}-${Math.random()}`,
    name: '',
    category: 'Furniture',
    quantity: 1,
    condition: 'Good',
    material: '',
    availableDate: '',
    status: 'Available',
  };
}

export function InstitutionalInventory() {
  const { currentUser, recipientOrgs, addInventory, addItem } = useStore();
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('form');
  const [institution, setInstitution] = useState({
    name: currentUser?.organization || '',
    eventName: '',
    location: currentUser?.location || 'Pune, Maharashtra',
  });
  const [rows, setRows] = useState<InventoryItem[]>([newRow()]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [matches, setMatches] = useState<ItemWithMatches[]>([]);
  const [loading, setLoading] = useState(false);
  const [published, setPublished] = useState(false);

  function updateRow(id: string, field: keyof InventoryItem, value: string | number) {
    setRows(rs => rs.map(r => r.id === id ? { ...r, [field]: value } : r));
  }

  function removeRow(id: string) {
    if (rows.length === 1) return;
    setRows(rs => rs.filter(r => r.id !== id));
  }

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!institution.name.trim()) e.institution = 'Institution name is required';
    if (!institution.eventName.trim()) e.eventName = 'Event name is required';
    rows.forEach((r, i) => {
      if (!r.name.trim()) e[`row-name-${i}`] = 'Item name required';
      if (!r.quantity || r.quantity < 1) e[`row-qty-${i}`] = 'Qty required';
    });
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function findMatches() {
    if (!validate()) return;
    setLoading(true);

    setTimeout(() => {
      const coords = approximateCoordinates(institution.location);
      // For each inventory item, build a pseudo-Item and find recipient matches
      const results: ItemWithMatches[] = rows.map(invItem => {
        const pseudoItem = {
          id: invItem.id,
          ownerId: currentUser?.id || 'anon',
          ownerName: institution.name,
          name: invItem.name,
          category: invItem.category,
          quantity: invItem.quantity,
          condition: invItem.condition,
          material: invItem.material,
          location: institution.location,
          coordinates: coords,
          availableFrom: invItem.availableDate,
          description: '',
          status: 'Available' as const,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        // Find up to 3 matching orgs
        const orgMatches = recipientOrgs
          .map(org => ({ org, score: calculateMatchScore(pseudoItem, org) }))
          .filter(m => m.score.score > 0)
          .sort((a, b) => b.score.score - a.score.score)
          .slice(0, 3);

        // Allocate quantity across orgs proportionally to their need
        let remaining = invItem.quantity;
        const allocations: MatchAllocation[] = orgMatches.map(({ org, score }) => {
          const orgNeed = org.needs.find(n => n.category === invItem.category);
          const needed = orgNeed?.quantity ?? 0;
          const allocated = Math.min(needed, remaining);
          remaining -= allocated;
          return {
            orgId: org.id,
            orgName: org.name,
            orgType: org.type,
            quantity: allocated,
            score: score.score,
          };
        }).filter(a => a.quantity > 0);

        return { item: invItem, allocations };
      });

      setMatches(results);
      setLoading(false);
      setStep('matching');
    }, 1200);
  }

  function publishAll() {
    if (!currentUser) { navigate('/auth?mode=login'); return; }
    const coords = approximateCoordinates(institution.location);

    // Save institutional inventory
    addInventory({
      ownerId: currentUser.id,
      institutionName: institution.name,
      eventName: institution.eventName,
      location: institution.location,
      coordinates: coords,
      items: rows,
    });

    // Also create individual listings for each item
    rows.forEach(invItem => {
      addItem({
        ownerId: currentUser.id,
        ownerName: institution.name,
        name: invItem.name,
        category: invItem.category,
        quantity: invItem.quantity,
        condition: invItem.condition,
        material: invItem.material,
        location: institution.location,
        coordinates: coords,
        availableFrom: invItem.availableDate,
        description: `Part of ${institution.eventName} — ${institution.name}`,
        status: 'Available',
      });
    });

    setPublished(true);
    setStep('done');
  }

  // ── STEP: DONE ──
  if (step === 'done') {
    return (
      <div className="min-h-screen bg-green-50 flex items-center justify-center px-4">
        <div className="card max-w-md w-full p-8 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="h-10 w-10 text-green-primary" />
          </div>
          <h2 className="text-2xl font-bold text-charcoal-800 mb-2">Inventory Published!</h2>
          <p className="text-charcoal-500 mb-2">
            <strong>{rows.length}</strong> item type{rows.length !== 1 ? 's' : ''} from <strong>{institution.eventName}</strong> are now listed.
          </p>
          <p className="text-sm text-charcoal-400 mb-6">
            Recipients can now discover and request these resources.
          </p>
          <div className="flex gap-3 justify-center">
            <Button variant="outline" onClick={() => navigate('/find')} id="go-find-btn">Browse Resources</Button>
            <Button variant="primary" onClick={() => navigate('/activity')} id="go-activity-btn">View My Listings</Button>
          </div>
        </div>
      </div>
    );
  }

  // ── STEP: MATCHING ──
  if (step === 'matching') {
    return (
      <div className="min-h-screen bg-charcoal-50 py-8 px-4">
        <div className="container-main max-w-4xl">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-charcoal-800 mb-1">Potential Recipients Found</h1>
              <p className="text-charcoal-500 text-sm">{institution.eventName} · {institution.name}</p>
            </div>
            <Button variant="primary" onClick={publishAll} id="publish-inventory-btn">
              <CheckCircle className="h-4 w-4" />
              Publish All Listings
            </Button>
          </div>

          <div className="space-y-6">
            {matches.map(({ item, allocations }) => (
              <Card key={item.id} className="overflow-hidden">
                <div className="flex items-center gap-3 mb-4 p-5 pb-0">
                  <div className="w-10 h-10 bg-green-primary rounded-xl flex items-center justify-center flex-shrink-0">
                    <Package className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-charcoal-800">{item.name}</h3>
                    <p className="text-sm text-charcoal-400">{item.quantity} units · {item.condition} · {item.category}</p>
                  </div>
                </div>

                {allocations.length > 0 ? (
                  <div className="px-5 pb-5">
                    <p className="text-xs font-semibold text-charcoal-500 uppercase tracking-wide mb-3">
                      Suggested Allocation
                    </p>
                    <div className="space-y-3">
                      {allocations.map(a => (
                        <div key={a.orgId} className="flex items-center gap-3 bg-green-50 rounded-xl p-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-0.5">
                              <p className="font-medium text-charcoal-700 text-sm truncate">{a.orgName}</p>
                              <span className="badge-gray text-xs">{a.orgType}</span>
                            </div>
                            <p className="text-xs text-charcoal-500">
                              Needs {a.quantity} {item.category.toLowerCase()}
                            </p>
                          </div>
                          <div className="flex items-center gap-3 flex-shrink-0">
                            <span className="text-2xl font-bold text-charcoal-800">{a.quantity}</span>
                            <MatchScore score={a.score} size="sm" />
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 text-xs text-charcoal-400">
                      Total allocated: {allocations.reduce((s, a) => s + a.quantity, 0)} / {item.quantity} units
                    </div>
                  </div>
                ) : (
                  <div className="px-5 pb-5">
                    <div className="bg-charcoal-50 rounded-xl p-4 text-sm text-charcoal-500 text-center">
                      No matching recipient orgs found for this item. It will still be listed publicly.
                    </div>
                  </div>
                )}
              </Card>
            ))}
          </div>

          <div className="flex gap-3 mt-8">
            <Button variant="outline" onClick={() => setStep('form')} id="back-to-form-btn">
              ← Back to Edit
            </Button>
            <Button variant="primary" size="lg" onClick={publishAll} className="flex-1" id="publish-all-btn">
              Publish All {rows.length} Listings
              <ArrowRight className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // ── STEP: FORM ──
  return (
    <div className="min-h-screen bg-charcoal-50 py-10 px-4">
      <div className="container-main max-w-4xl">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-green-primary rounded-xl flex items-center justify-center">
              <Building2 className="h-5 w-5 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-charcoal-800">Create Institutional Inventory</h1>
          </div>
          <p className="text-charcoal-500">
            Renovating, replacing, or clearing out? Add multiple items at once and ReLoop 
            will find the best recipients for each.
          </p>
        </div>

        {/* Institution info */}
        <Card className="mb-6 p-6">
          <h2 className="text-base font-semibold text-charcoal-700 mb-4">Institution Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Institution Name"
              id="inst-name"
              value={institution.name}
              onChange={e => setInstitution(i => ({ ...i, name: e.target.value }))}
              error={errors.institution}
              placeholder="Pune Tech College"
            />
            <Input
              label="Event / Reason"
              id="inst-event"
              value={institution.eventName}
              onChange={e => setInstitution(i => ({ ...i, eventName: e.target.value }))}
              error={errors.eventName}
              placeholder="Campus Renovation 2024"
            />
            <Input
              label="Location"
              id="inst-location"
              value={institution.location}
              onChange={e => setInstitution(i => ({ ...i, location: e.target.value }))}
              placeholder="Pune, Maharashtra"
            />
          </div>
        </Card>

        {/* Item table */}
        <Card className="mb-6 overflow-hidden p-0">
          <div className="px-6 py-4 border-b border-charcoal-100 flex items-center justify-between">
            <h2 className="text-base font-semibold text-charcoal-700">Item Inventory</h2>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setRows(rs => [...rs, newRow()])}
              id="add-row-btn"
            >
              <Plus className="h-4 w-4" /> Add Item
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-charcoal-50 text-charcoal-500">
                  <th className="text-left px-4 py-3 font-medium">Item Name</th>
                  <th className="text-left px-4 py-3 font-medium">Category</th>
                  <th className="text-left px-4 py-3 font-medium w-24">Qty</th>
                  <th className="text-left px-4 py-3 font-medium">Condition</th>
                  <th className="text-left px-4 py-3 font-medium">Material</th>
                  <th className="text-left px-4 py-3 font-medium">Available</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal-100">
                {rows.map((row, idx) => (
                  <tr key={row.id} className="hover:bg-charcoal-50/50">
                    <td className="px-4 py-3">
                      <input
                        className={clsx('input text-sm', errors[`row-name-${idx}`] && 'border-red-400')}
                        placeholder="e.g. Classroom Desks"
                        value={row.name}
                        onChange={e => updateRow(row.id, 'name', e.target.value)}
                        id={`row-name-${idx}`}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <select
                        className="select text-sm"
                        value={row.category}
                        onChange={e => updateRow(row.id, 'category', e.target.value)}
                        id={`row-cat-${idx}`}
                      >
                        {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        min={1}
                        className={clsx('input text-sm', errors[`row-qty-${idx}`] && 'border-red-400')}
                        value={row.quantity}
                        onChange={e => updateRow(row.id, 'quantity', parseInt(e.target.value) || 1)}
                        id={`row-qty-${idx}`}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <select
                        className="select text-sm"
                        value={row.condition}
                        onChange={e => updateRow(row.id, 'condition', e.target.value)}
                        id={`row-cond-${idx}`}
                      >
                        {CONDITIONS.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <input
                        className="input text-sm"
                        placeholder="Wood + Metal"
                        value={row.material}
                        onChange={e => updateRow(row.id, 'material', e.target.value)}
                        id={`row-mat-${idx}`}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="date"
                        className="input text-sm"
                        value={row.availableDate}
                        onChange={e => updateRow(row.id, 'availableDate', e.target.value)}
                        id={`row-date-${idx}`}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => removeRow(row.id)}
                        disabled={rows.length === 1}
                        className="text-charcoal-300 hover:text-red-500 transition-colors disabled:opacity-30"
                        id={`remove-row-${idx}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Demo prefill */}
          <div className="px-6 py-3 bg-blue-50 border-t border-blue-100 flex items-center gap-2">
            <span className="text-xs text-blue-600">Quick demo:</span>
            <button
              type="button"
              onClick={() => setRows([
                { id: 'demo-r1', name: 'Classroom Desks', category: 'Furniture', quantity: 120, condition: 'Good', material: 'Wood + Metal', availableDate: '2024-03-01', status: 'Available' },
                { id: 'demo-r2', name: 'Plastic Chairs', category: 'Furniture', quantity: 60, condition: 'Good', material: 'Plastic', availableDate: '2024-03-01', status: 'Available' },
                { id: 'demo-r3', name: 'Library Tables', category: 'Furniture', quantity: 20, condition: 'Good', material: 'Wood', availableDate: '2024-03-01', status: 'Available' },
                { id: 'demo-r4', name: 'Fluorescent Lights', category: 'Electronics', quantity: 30, condition: 'Repairable', material: 'Glass + Plastic', availableDate: '2024-03-15', status: 'Available' },
              ])}
              id="prefill-demo-btn"
              className="text-xs text-blue-700 underline hover:text-blue-900 font-medium"
            >
              Load College Renovation Example
            </button>
          </div>
        </Card>

        <div className="flex gap-3">
          <Button variant="outline" size="lg" onClick={() => navigate(-1)}>Cancel</Button>
          <Button
            variant="primary"
            size="lg"
            loading={loading}
            onClick={findMatches}
            className="flex-1"
            id="find-recipients-btn"
          >
            <Search className="h-5 w-5" />
            Find Potential Recipients
          </Button>
        </div>
      </div>
    </div>
  );
}
