import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Send, Calendar, MessageSquare, Package, Building2 } from 'lucide-react';
import type { Item } from '../types';
import { useStore } from '../store/useStore';
import { Button, Input, Textarea, Select, Modal } from './ui';

interface RequestModalProps {
  item: Item;
  open: boolean;
  onClose: () => void;
}

export function RequestModal({ item, open, onClose }: RequestModalProps) {
  const { currentUser, addRequest } = useStore();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    orgName: currentUser?.organization || currentUser?.name || '',
    quantity: Math.min(10, item.quantity).toString(),
    purpose: '',
    pickupDate: '',
    message: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  function validate() {
    const e: Record<string, string> = {};
    if (!form.orgName.trim()) e.orgName = 'Organization or name is required';
    const qty = parseInt(form.quantity);
    if (!form.quantity || isNaN(qty) || qty < 1) e.quantity = 'Enter a valid quantity';
    if (qty > item.quantity) e.quantity = `Only ${item.quantity} available`;
    if (!form.purpose.trim()) e.purpose = 'Please describe the purpose';
    if (!form.pickupDate) e.pickupDate = 'Please select a preferred pickup date';
    return e;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    if (!currentUser) { navigate('/auth?mode=login'); return; }

    setLoading(true);
    setTimeout(() => {
      addRequest({
        itemId: item.id,
        itemName: item.name,
        requesterId: currentUser.id,
        requesterName: currentUser.name,
        requesterOrg: form.orgName,
        ownerId: item.ownerId,
        quantity: parseInt(form.quantity),
        purpose: form.purpose,
        preferredPickupDate: form.pickupDate,
        message: form.message,
        status: 'Pending',
      });
      setLoading(false);
      setSubmitted(true);
    }, 600);
  }

  if (submitted) {
    return (
      <Modal open={open} onClose={onClose}>
        <div className="p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Send className="h-8 w-8 text-green-primary" />
          </div>
          <h3 className="text-xl font-bold text-charcoal-800 mb-2">Request Sent!</h3>
          <p className="text-charcoal-500 mb-1">Your request for <strong>{item.name}</strong> has been submitted.</p>
          <p className="text-sm text-charcoal-400 mb-6">The owner will review and respond shortly. You can track the status in <strong>My Activity</strong>.</p>
          <div className="inline-flex items-center gap-2 bg-yellow-50 text-yellow-700 border border-yellow-200 rounded-lg px-4 py-2 text-sm font-medium mb-6">
            <span className="w-2 h-2 rounded-full bg-yellow-500" />
            Status: Pending
          </div>
          <div className="flex gap-3 justify-center">
            <Button variant="outline" onClick={onClose}>Close</Button>
            <Button variant="primary" onClick={() => { onClose(); navigate('/activity'); }}>
              View My Requests
            </Button>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal open={open} onClose={onClose} title="Request This Resource" maxWidth="max-w-xl">
      <form onSubmit={handleSubmit} className="p-6 space-y-5">
        {/* Item summary */}
        <div className="bg-green-50 rounded-xl p-4 flex items-start gap-3">
          <div className="w-10 h-10 bg-green-primary rounded-lg flex items-center justify-center flex-shrink-0">
            <Package className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="font-semibold text-charcoal-800">{item.name}</p>
            <p className="text-sm text-charcoal-500">{item.quantity} available · {item.condition} · {item.location}</p>
          </div>
        </div>

        <Input
          label="Organization / Your Name"
          id="req-org"
          value={form.orgName}
          onChange={e => setForm(f => ({ ...f, orgName: e.target.value }))}
          error={errors.orgName}
          placeholder="e.g. ABC Municipal School"
          icon={<Building2 className="h-4 w-4" />}
        />

        <div>
          <label className="label" htmlFor="req-qty">Required Quantity</label>
          <input
            id="req-qty"
            type="number"
            min={1}
            max={item.quantity}
            className="input"
            value={form.quantity}
            onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))}
          />
          {errors.quantity && <p className="mt-1 text-xs text-red-500">{errors.quantity}</p>}
          <p className="mt-1 text-xs text-charcoal-400">Max available: {item.quantity}</p>
        </div>

        <Textarea
          label="Purpose"
          id="req-purpose"
          value={form.purpose}
          onChange={e => setForm(f => ({ ...f, purpose: e.target.value }))}
          error={errors.purpose}
          placeholder="Describe how you will use this resource..."
          rows={3}
        />

        <Input
          label="Preferred Pickup Date"
          id="req-pickup"
          type="date"
          value={form.pickupDate}
          onChange={e => setForm(f => ({ ...f, pickupDate: e.target.value }))}
          error={errors.pickupDate}
          icon={<Calendar className="h-4 w-4" />}
        />

        <Textarea
          label="Message to Owner (optional)"
          id="req-message"
          value={form.message}
          onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
          placeholder="Any additional notes for the item owner..."
          rows={2}
          icon={<MessageSquare className="h-4 w-4" />}
        />

        {!currentUser && (
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 text-sm text-orange-700">
            You need to be signed in to send a request.{' '}
            <button type="button" onClick={() => navigate('/auth?mode=login')} className="underline font-medium">Sign in</button>
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <Button variant="outline" type="button" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button variant="primary" type="submit" loading={loading} className="flex-1" id="submit-request-btn">
            <Send className="h-4 w-4" />
            Send Request
          </Button>
        </div>
      </form>
    </Modal>
  );
}
