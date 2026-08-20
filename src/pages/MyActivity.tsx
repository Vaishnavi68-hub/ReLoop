import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Package, Inbox, ClipboardList, CheckCircle, Truck, RefreshCw,
  ChevronRight, Plus, Eye, ThumbsUp, ThumbsDown, AlertCircle
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { StatusBadge } from '../components/StatusBadge';
import { Button, Card, EmptyState, Modal } from '../components/ui';
import type { Request, Item } from '../types';
import { clsx } from 'clsx';

type Tab = 'listings' | 'requests-received' | 'requests-sent';

export function MyActivity() {
  const { currentUser, items, requests, updateRequestStatus, updateItemStatus } = useStore();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('listings');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-charcoal-50 px-4">
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 bg-charcoal-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <ClipboardList className="h-8 w-8 text-charcoal-400" />
          </div>
          <h2 className="text-xl font-bold text-charcoal-700 mb-2">Sign in to view your activity</h2>
          <p className="text-charcoal-400 text-sm mb-6">Track your listings, requests, and transfers in one place.</p>
          <div className="flex gap-3 justify-center">
            <Button variant="outline" onClick={() => navigate('/auth?mode=login')}>Sign In</Button>
            <Button variant="primary" onClick={() => navigate('/auth?mode=register')}>Get Started</Button>
          </div>
        </div>
      </div>
    );
  }

  const myListings = items.filter(i => i.ownerId === currentUser.id);
  const requestsReceived = requests.filter(r => r.ownerId === currentUser.id);
  const requestsSent = requests.filter(r => r.requesterId === currentUser.id);

  function doAction(action: () => void, id: string) {
    setActionLoading(id);
    setTimeout(() => { action(); setActionLoading(null); }, 500);
  }

  const TABS = [
    { key: 'listings' as Tab, label: 'My Listings', count: myListings.length, icon: <Package className="h-4 w-4" /> },
    { key: 'requests-received' as Tab, label: 'Requests Received', count: requestsReceived.filter(r => r.status === 'Pending').length, icon: <Inbox className="h-4 w-4" /> },
    { key: 'requests-sent' as Tab, label: 'My Requests', count: requestsSent.length, icon: <ClipboardList className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-charcoal-50 py-8 px-4">
      <div className="container-main">
        {/* Header */}
        <div className="flex items-start justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-charcoal-800 mb-1">My Activity</h1>
            <p className="text-charcoal-500 text-sm">
              Welcome back, <span className="font-medium text-charcoal-700">{currentUser.name}</span>
              {currentUser.organization && <> · {currentUser.organization}</>}
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={() => navigate('/list-item')} id="new-listing-btn">
            <Plus className="h-4 w-4" /> New Listing
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-white rounded-xl p-1 border border-charcoal-100 mb-6 shadow-card w-fit">
          {TABS.map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              id={`tab-${t.key}`}
              className={clsx(
                'flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all',
                tab === t.key
                  ? 'bg-green-primary text-white shadow-sm'
                  : 'text-charcoal-500 hover:text-charcoal-700 hover:bg-charcoal-50'
              )}
            >
              {t.icon}
              {t.label}
              {t.count > 0 && (
                <span className={clsx(
                  'rounded-full text-xs font-bold px-1.5 py-0.5 min-w-[1.25rem] text-center',
                  tab === t.key ? 'bg-white/20 text-white' : 'bg-green-100 text-green-700'
                )}>
                  {t.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ─── MY LISTINGS ─── */}
        {tab === 'listings' && (
          <div>
            {myListings.length === 0 ? (
              <EmptyState
                icon={<Package className="h-12 w-12" />}
                title="No listings yet"
                description="Start by listing an item you no longer need."
                action={<Button variant="primary" onClick={() => navigate('/list-item')} id="first-listing-btn">List Your First Item</Button>}
              />
            ) : (
              <div className="space-y-4">
                {myListings.map(item => {
                  const itemRequests = requestsReceived.filter(r => r.itemId === item.id);
                  const pendingCount = itemRequests.filter(r => r.status === 'Pending').length;
                  return (
                    <Card key={item.id} className="overflow-hidden">
                      <div className="flex flex-col sm:flex-row gap-4">
                        {/* Image */}
                        <div className="w-full sm:w-28 h-28 rounded-lg overflow-hidden bg-charcoal-100 flex-shrink-0">
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-charcoal-300">
                              <Package className="h-8 w-8" />
                            </div>
                          )}
                        </div>

                        {/* Details */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-3 mb-2">
                            <div>
                              <h3 className="font-semibold text-charcoal-800">{item.name}</h3>
                              <p className="text-sm text-charcoal-400">{item.quantity} units · {item.condition} · {item.category}</p>
                            </div>
                            <StatusBadge status={item.status} />
                          </div>

                          {/* Requests summary */}
                          {itemRequests.length > 0 && (
                            <div className="flex items-center gap-2 mb-3">
                              <span className="text-xs text-charcoal-500">{itemRequests.length} request{itemRequests.length !== 1 ? 's' : ''}</span>
                              {pendingCount > 0 && (
                                <span className="badge-orange text-xs animate-pulse">
                                  {pendingCount} pending review
                                </span>
                              )}
                            </div>
                          )}

                          {/* Actions */}
                          <div className="flex flex-wrap gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => navigate(`/items/${item.id}`)}
                              id={`view-item-${item.id}`}
                            >
                              <Eye className="h-3.5 w-3.5" /> View
                            </Button>

                            {pendingCount > 0 && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setTab('requests-received')}
                                id={`review-requests-${item.id}`}
                              >
                                <Inbox className="h-3.5 w-3.5" />
                                Review Requests
                                <span className="badge-orange text-xs">{pendingCount}</span>
                              </Button>
                            )}

                            {item.status === 'Accepted' && (
                              <Button
                                variant="outline"
                                size="sm"
                                loading={actionLoading === `transfer-${item.id}`}
                                onClick={() => doAction(() => updateItemStatus(item.id, 'Transfer In Progress'), `transfer-${item.id}`)}
                                id={`mark-transfer-${item.id}`}
                              >
                                <Truck className="h-3.5 w-3.5" /> Mark Transferred
                              </Button>
                            )}

                            {item.status === 'Transfer In Progress' && (
                              <Button
                                variant="primary"
                                size="sm"
                                loading={actionLoading === `reused-${item.id}`}
                                onClick={() => {
                                  doAction(() => {
                                    updateItemStatus(item.id, 'Reused');
                                    const req = requestsReceived.find(r => r.itemId === item.id && r.status === 'Transfer In Progress');
                                    if (req) updateRequestStatus(req.id, 'Completed');
                                  }, `reused-${item.id}`);
                                }}
                                id={`mark-reused-${item.id}`}
                              >
                                <CheckCircle className="h-3.5 w-3.5" /> Mark Successfully Reused
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ─── REQUESTS RECEIVED ─── */}
        {tab === 'requests-received' && (
          <div>
            {requestsReceived.length === 0 ? (
              <EmptyState
                icon={<Inbox className="h-12 w-12" />}
                title="No requests yet"
                description="When someone requests one of your items, it will appear here."
              />
            ) : (
              <div className="space-y-4">
                {requestsReceived.map(req => {
                  const item = items.find(i => i.id === req.itemId);
                  return (
                    <Card key={req.id} className="overflow-hidden">
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            {req.status === 'Pending' && (
                              <span className="inline-flex items-center gap-1 text-xs bg-yellow-100 text-yellow-700 border border-yellow-200 rounded-full px-2.5 py-0.5 font-semibold animate-pulse">
                                NEW REQUEST
                              </span>
                            )}
                            <StatusBadge status={req.status} size="sm" />
                          </div>
                          <h3 className="font-semibold text-charcoal-800">
                            {req.requesterOrg || req.requesterName}
                          </h3>
                          <p className="text-sm text-charcoal-500">
                            Requesting <span className="font-medium">{req.quantity} × {req.itemName}</span>
                          </p>
                        </div>
                        <p className="text-xs text-charcoal-400 whitespace-nowrap">
                          {new Date(req.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </p>
                      </div>

                      <div className="bg-charcoal-50 rounded-lg p-3 mb-3">
                        <p className="text-xs font-medium text-charcoal-500 mb-1">Purpose</p>
                        <p className="text-sm text-charcoal-700">{req.purpose}</p>
                        {req.message && (
                          <>
                            <p className="text-xs font-medium text-charcoal-500 mt-2 mb-1">Message</p>
                            <p className="text-sm text-charcoal-600 italic">"{req.message}"</p>
                          </>
                        )}
                        <p className="text-xs text-charcoal-400 mt-2">
                          Preferred pickup: {req.preferredPickupDate ? new Date(req.preferredPickupDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' }) : '—'}
                        </p>
                      </div>

                      {req.status === 'Pending' && (
                        <div className="flex gap-3">
                          <Button
                            variant="primary"
                            size="sm"
                            loading={actionLoading === `accept-${req.id}`}
                            onClick={() => doAction(() => {
                              updateRequestStatus(req.id, 'Accepted', req.itemId);
                            }, `accept-${req.id}`)}
                            id={`accept-req-${req.id}`}
                          >
                            <ThumbsUp className="h-4 w-4" /> Accept Request
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            loading={actionLoading === `reject-${req.id}`}
                            onClick={() => doAction(() => {
                              updateRequestStatus(req.id, 'Rejected', req.itemId);
                            }, `reject-${req.id}`)}
                            id={`reject-req-${req.id}`}
                          >
                            <ThumbsDown className="h-4 w-4" /> Reject
                          </Button>
                        </div>
                      )}

                      {req.status === 'Accepted' && (
                        <Button
                          variant="orange"
                          size="sm"
                          loading={actionLoading === `transfer-req-${req.id}`}
                          onClick={() => doAction(() => {
                            updateRequestStatus(req.id, 'Transfer In Progress', req.itemId);
                          }, `transfer-req-${req.id}`)}
                          id={`transfer-req-${req.id}`}
                        >
                          <Truck className="h-4 w-4" /> Mark Transfer in Progress
                        </Button>
                      )}

                      {req.status === 'Transfer In Progress' && (
                        <Button
                          variant="primary"
                          size="sm"
                          loading={actionLoading === `complete-req-${req.id}`}
                          onClick={() => doAction(() => {
                            updateRequestStatus(req.id, 'Completed', req.itemId);
                          }, `complete-req-${req.id}`)}
                          id={`complete-req-${req.id}`}
                        >
                          <CheckCircle className="h-4 w-4" /> Mark Successfully Reused
                        </Button>
                      )}
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ─── REQUESTS SENT ─── */}
        {tab === 'requests-sent' && (
          <div>
            {requestsSent.length === 0 ? (
              <EmptyState
                icon={<ClipboardList className="h-12 w-12" />}
                title="No requests sent"
                description="Browse available resources and send your first request."
                action={<Button variant="primary" onClick={() => navigate('/find')} id="browse-resources-btn">Browse Resources</Button>}
              />
            ) : (
              <div className="space-y-4">
                {requestsSent.map(req => {
                  const item = items.find(i => i.id === req.itemId);
                  return (
                    <Card key={req.id}>
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div>
                          <h3 className="font-semibold text-charcoal-800">{req.itemName}</h3>
                          <p className="text-sm text-charcoal-500">
                            {req.quantity} units requested
                          </p>
                        </div>
                        <StatusBadge status={req.status} size="sm" />
                      </div>
                      <div className="flex items-center gap-4 text-xs text-charcoal-400">
                        <span>Requested on {new Date(req.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                        {item && (
                          <Link to={`/items/${item.id}`} className="text-green-primary hover:underline flex items-center gap-1">
                            View Item <ChevronRight className="h-3 w-3" />
                          </Link>
                        )}
                      </div>
                      {req.status === 'Accepted' && (
                        <div className="mt-3 bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-blue-500 flex-shrink-0 mt-0.5" />
                          <p className="text-sm text-blue-700">
                            Your request has been accepted! Coordinate pickup with the owner.
                          </p>
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
