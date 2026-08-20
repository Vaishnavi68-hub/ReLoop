import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, X, Image, MapPin, Calendar, Package, FileText, Layers, AlertCircle } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Button, Input, Select, Textarea } from '../components/ui';
import { AIAnalyzer } from '../components/AIAnalyzer';
import { approximateCoordinates } from '../lib/location';
import type { ItemCategory, ItemCondition } from '../types';

const CATEGORIES: { value: ItemCategory; label: string }[] = [
  { value: 'Furniture', label: 'Furniture' },
  { value: 'Electronics', label: 'Electronics' },
  { value: 'Books', label: 'Books' },
  { value: 'Clothing', label: 'Clothing' },
  { value: 'Appliances', label: 'Appliances' },
  { value: 'Construction Materials', label: 'Construction Materials' },
  { value: 'Other', label: 'Other' },
];

const CONDITIONS: { value: ItemCondition; label: string; desc: string }[] = [
  { value: 'Good', label: 'Good', desc: 'Fully functional, minor cosmetic wear only' },
  { value: 'Repairable', label: 'Repairable', desc: 'Functional with minor repairs or cleaning' },
  { value: 'Poor', label: 'Poor', desc: 'Needs significant repair but has reuse potential' },
];

interface FormState {
  name: string;
  category: ItemCategory | '';
  quantity: string;
  condition: ItemCondition | '';
  material: string;
  location: string;
  availableFrom: string;
  description: string;
}

const EMPTY_FORM: FormState = {
  name: '', category: '', quantity: '1', condition: '',
  material: '', location: 'Pune, Maharashtra', availableFrom: '', description: '',
};

export function ListItem() {
  const { currentUser, addItem } = useStore();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<{ id: string } | null>(null);

  function handleImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = ev => setImagePreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = ev => setImagePreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  }

  function handleAIResult(result: { category: ItemCategory; condition: ItemCondition; material: string; name?: string }) {
    setForm(f => ({
      ...f,
      category: result.category,
      condition: result.condition,
      material: result.material,
      ...(result.name && !f.name ? { name: result.name } : {}),
    }));
    setErrors(prev => {
      const next = { ...prev };
      delete next.category;
      delete next.condition;
      return next;
    });
  }

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Item name is required';
    if (!form.category) e.category = 'Please select a category';
    const qty = parseInt(form.quantity);
    if (!form.quantity || isNaN(qty) || qty < 1) e.quantity = 'Enter a valid quantity (min 1)';
    if (!form.condition) e.condition = 'Please select a condition';
    if (!form.location.trim()) e.location = 'Location is required';
    if (!form.availableFrom) e.availableFrom = 'Please enter an availability date';
    if (!form.description.trim()) e.description = 'Please add a description';
    if (form.description.trim().length < 20) e.description = 'Description should be at least 20 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    if (!currentUser) { navigate('/auth?mode=login'); return; }

    setLoading(true);
    setTimeout(() => {
      const coords = approximateCoordinates(form.location);
      const newItem = addItem({
        ownerId: currentUser.id,
        ownerName: currentUser.organization || currentUser.name,
        name: form.name,
        category: form.category as ItemCategory,
        quantity: parseInt(form.quantity),
        condition: form.condition as ItemCondition,
        material: form.material,
        location: form.location,
        coordinates: coords,
        availableFrom: form.availableFrom,
        description: form.description,
        imageUrl: imagePreview || undefined,
        status: 'Available',
      });
      setLoading(false);
      setSuccess({ id: newItem.id });
    }, 700);
  }

  if (success) {
    return (
      <div className="min-h-screen bg-green-50 flex items-center justify-center p-4">
        <div className="card max-w-md w-full p-8 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="h-10 w-10 text-green-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-charcoal-800 mb-2">Item Listed Successfully!</h2>
          <p className="text-charcoal-500 mb-2">Your item is now visible to nearby recipients.</p>
          <div className="inline-flex items-center gap-2 bg-charcoal-50 rounded-lg px-4 py-2 text-sm text-charcoal-500 mb-6 font-mono">
            ID: <span className="font-bold text-charcoal-700">{success.id}</span>
          </div>
          <div className="flex gap-3 justify-center">
            <Button variant="outline" onClick={() => { setForm(EMPTY_FORM); setImageFile(null); setImagePreview(''); setSuccess(null); }} id="list-another-btn">
              List Another
            </Button>
            <Button variant="primary" onClick={() => navigate('/activity')} id="go-to-activity-btn">
              View My Listings
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-charcoal-50 py-10 px-4">
      <div className="container-main max-w-3xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-charcoal-800 mb-2">Give your item another life.</h1>
          <p className="text-charcoal-500">List an item that would otherwise be discarded and connect it with someone who needs it.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Photo upload */}
          <div className="card p-6">
            <h2 className="text-base font-semibold text-charcoal-700 mb-4 flex items-center gap-2">
              <Image className="h-4 w-4 text-green-primary" />
              Item Photo
            </h2>

            {imagePreview ? (
              <div className="relative rounded-xl overflow-hidden h-52 bg-charcoal-100 mb-4">
                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => { setImageFile(null); setImagePreview(''); }}
                  className="absolute top-2 right-2 w-7 h-7 bg-white/90 rounded-full flex items-center justify-center text-charcoal-600 hover:bg-white shadow"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div
                className="border-2 border-dashed border-charcoal-200 rounded-xl h-40 flex flex-col items-center justify-center cursor-pointer hover:border-green-primary hover:bg-green-50 transition-all mb-4"
                onClick={() => fileRef.current?.click()}
                onDragOver={e => e.preventDefault()}
                onDrop={handleDrop}
                id="image-upload-zone"
              >
                <Upload className="h-8 w-8 text-charcoal-300 mb-2" />
                <p className="text-sm text-charcoal-400">Click to upload or drag & drop</p>
                <p className="text-xs text-charcoal-300 mt-1">PNG, JPG up to 10MB</p>
              </div>
            )}
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageSelect} id="image-file-input" />

            {!imagePreview && (
              <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()} id="upload-photo-btn">
                <Upload className="h-4 w-4" /> Upload Photo
              </Button>
            )}

            {/* AI Analyzer */}
            <div className="mt-4">
              <AIAnalyzer onResult={handleAIResult} imageFile={imageFile} />
            </div>
          </div>

          {/* Item Details */}
          <div className="card p-6">
            <h2 className="text-base font-semibold text-charcoal-700 mb-4 flex items-center gap-2">
              <Package className="h-4 w-4 text-green-primary" />
              Item Details
            </h2>
            <div className="space-y-4">
              <Input
                label="Item Name"
                id="item-name"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                error={errors.name}
                placeholder="e.g. Wooden Desks, Office Chairs, Engineering Books"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label" htmlFor="item-category">Category</label>
                  <select
                    id="item-category"
                    className={`select ${errors.category ? 'border-red-400' : ''}`}
                    value={form.category}
                    onChange={e => setForm(f => ({ ...f, category: e.target.value as ItemCategory }))}
                  >
                    <option value="">Select category...</option>
                    {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                  {errors.category && <p className="mt-1 text-xs text-red-500">{errors.category}</p>}
                </div>
                <Input
                  label="Quantity"
                  id="item-quantity"
                  type="number"
                  min="1"
                  value={form.quantity}
                  onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))}
                  error={errors.quantity}
                  placeholder="e.g. 20"
                />
              </div>

              {/* Condition selector */}
              <div>
                <label className="label">Condition</label>
                <div className="grid grid-cols-3 gap-3">
                  {CONDITIONS.map(c => (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => setForm(f => ({ ...f, condition: c.value }))}
                      className={`rounded-xl p-3 text-left border-2 transition-all ${
                        form.condition === c.value
                          ? 'border-green-primary bg-green-50'
                          : 'border-charcoal-200 hover:border-charcoal-300'
                      }`}
                      id={`condition-${c.value.toLowerCase()}-btn`}
                    >
                      <p className="text-sm font-semibold text-charcoal-700">{c.label}</p>
                      <p className="text-xs text-charcoal-400 mt-0.5 leading-tight">{c.desc}</p>
                    </button>
                  ))}
                </div>
                {errors.condition && <p className="mt-1 text-xs text-red-500">{errors.condition}</p>}
              </div>

              <Input
                label="Material"
                id="item-material"
                value={form.material}
                onChange={e => setForm(f => ({ ...f, material: e.target.value }))}
                placeholder="e.g. Wood + Metal, Plastic, Fabric"
                hint="What is the item made of?"
              />
            </div>
          </div>

          {/* Location & Availability */}
          <div className="card p-6">
            <h2 className="text-base font-semibold text-charcoal-700 mb-4 flex items-center gap-2">
              <MapPin className="h-4 w-4 text-green-primary" />
              Location & Availability
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Location"
                id="item-location"
                value={form.location}
                onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                error={errors.location}
                placeholder="Pune, Maharashtra"
                icon={<MapPin className="h-4 w-4" />}
              />
              <Input
                label="Available From"
                id="item-available-from"
                type="date"
                value={form.availableFrom}
                onChange={e => setForm(f => ({ ...f, availableFrom: e.target.value }))}
                error={errors.availableFrom}
                icon={<Calendar className="h-4 w-4" />}
              />
            </div>
          </div>

          {/* Description */}
          <div className="card p-6">
            <h2 className="text-base font-semibold text-charcoal-700 mb-4 flex items-center gap-2">
              <FileText className="h-4 w-4 text-green-primary" />
              Description
            </h2>
            <Textarea
              label="Item Description"
              id="item-description"
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              error={errors.description}
              placeholder="Describe the item, its history, current state, any known issues, dimensions, or other details that would help a recipient decide..."
              rows={5}
              hint={`${form.description.length} characters (minimum 20)`}
            />
          </div>

          {!currentUser && (
            <div className="flex items-start gap-3 bg-orange-50 border border-orange-200 rounded-xl p-4">
              <AlertCircle className="h-5 w-5 text-orange-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-orange-700">Sign in required</p>
                <p className="text-sm text-orange-600">You'll need to <button type="button" onClick={() => navigate('/auth?mode=login')} className="underline font-medium">sign in</button> or <button type="button" onClick={() => navigate('/auth?mode=register')} className="underline font-medium">create an account</button> to list an item.</p>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            <Button type="button" variant="outline" size="lg" onClick={() => navigate(-1)} id="cancel-list-btn">
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="lg" loading={loading} className="flex-1" id="submit-list-btn">
              <Layers className="h-5 w-5" />
              List Item
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
