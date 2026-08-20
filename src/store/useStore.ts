// ============================================================
// ReLoop — localStorage Data Store
// ============================================================
import { useState, useEffect, useCallback } from 'react';
import type {
  AppState, User, Item, Request, RecipientOrg, InstitutionalInventory
} from '../types';
import {
  DEMO_USERS, DEMO_ITEMS, DEMO_RECIPIENT_ORGS, DEMO_REQUESTS, DEMO_INVENTORY
} from '../data/seed';

const STORAGE_KEY = 'reloop_state_v2';

function getInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      // Ensure demo orgs always exist
      const orgIds = new Set(parsed.recipientOrgs.map(o => o.id));
      const missingOrgs = DEMO_RECIPIENT_ORGS.filter(o => !orgIds.has(o.id));
      return {
        ...parsed,
        recipientOrgs: [...parsed.recipientOrgs, ...missingOrgs],
      };
    }
  } catch {
    // fall through to defaults
  }
  return {
    currentUser: null,
    items: DEMO_ITEMS,
    requests: DEMO_REQUESTS,
    recipientOrgs: DEMO_RECIPIENT_ORGS,
    inventories: [DEMO_INVENTORY],
    users: DEMO_USERS,
  };
}

function saveState(state: AppState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // quota exceeded or private mode — silent fail
  }
}

// Singleton state so multiple component instances share the same data
let globalState: AppState = getInitialState();
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach(l => l());
}

function setState(updater: (prev: AppState) => AppState) {
  globalState = updater(globalState);
  saveState(globalState);
  notifyListeners();
}

// ============================================================
// Main Hook
// ============================================================
export function useStore() {
  const [, forceRender] = useState(0);

  useEffect(() => {
    const trigger = () => forceRender(n => n + 1);
    listeners.add(trigger);
    return () => { listeners.delete(trigger); };
  }, []);

  // Auth
  const login = useCallback((user: User) => {
    setState(s => ({ ...s, currentUser: user }));
  }, []);

  const logout = useCallback(() => {
    setState(s => ({ ...s, currentUser: null }));
  }, []);

  const register = useCallback((userData: Omit<User, 'id' | 'createdAt'>) => {
    const newUser: User = {
      ...userData,
      id: `user-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setState(s => ({ ...s, users: [...s.users, newUser], currentUser: newUser }));
    return newUser;
  }, []);

  const loginDemo = useCallback((role: 'donor' | 'recipient' | 'individual' = 'donor') => {
    const map = {
      donor: DEMO_USERS[0],
      recipient: DEMO_USERS[1],
      individual: DEMO_USERS[2],
    };
    setState(s => ({ ...s, currentUser: map[role] }));
    return map[role];
  }, []);

  // Items
  const addItem = useCallback((item: Omit<Item, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newItem: Item = {
      ...item,
      id: `item-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setState(s => ({ ...s, items: [newItem, ...s.items] }));
    return newItem;
  }, []);

  const updateItemStatus = useCallback((itemId: string, status: Item['status']) => {
    setState(s => ({
      ...s,
      items: s.items.map(i =>
        i.id === itemId ? { ...i, status, updatedAt: new Date().toISOString() } : i
      ),
    }));
  }, []);

  // Requests
  const addRequest = useCallback((req: Omit<Request, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newReq: Request = {
      ...req,
      id: `req-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setState(s => ({
      ...s,
      requests: [newReq, ...s.requests],
      items: s.items.map(i =>
        i.id === req.itemId && i.status === 'Available'
          ? { ...i, status: 'Requested', updatedAt: new Date().toISOString() }
          : i
      ),
    }));
    return newReq;
  }, []);

  const updateRequestStatus = useCallback((
    reqId: string,
    status: Request['status'],
    itemId?: string
  ) => {
    setState(s => {
      let items = s.items;
      if (itemId) {
        const itemStatusMap: Record<Request['status'], Item['status']> = {
          'Pending': 'Requested',
          'Accepted': 'Accepted',
          'Rejected': 'Available',
          'Transfer In Progress': 'Transfer In Progress',
          'Completed': 'Reused',
        };
        items = s.items.map(i =>
          i.id === itemId
            ? { ...i, status: itemStatusMap[status], updatedAt: new Date().toISOString() }
            : i
        );
      }
      return {
        ...s,
        items,
        requests: s.requests.map(r =>
          r.id === reqId
            ? { ...r, status, updatedAt: new Date().toISOString() }
            : r
        ),
      };
    });
  }, []);

  // Inventories
  const addInventory = useCallback((inv: Omit<InstitutionalInventory, 'id' | 'createdAt'>) => {
    const newInv: InstitutionalInventory = {
      ...inv,
      id: `inv-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setState(s => ({ ...s, inventories: [newInv, ...s.inventories] }));
    return newInv;
  }, []);

  const resetToDemo = useCallback(() => {
    const fresh: AppState = {
      currentUser: null,
      items: DEMO_ITEMS,
      requests: DEMO_REQUESTS,
      recipientOrgs: DEMO_RECIPIENT_ORGS,
      inventories: [DEMO_INVENTORY],
      users: DEMO_USERS,
    };
    globalState = fresh;
    saveState(fresh);
    notifyListeners();
  }, []);

  return {
    state: globalState,
    currentUser: globalState.currentUser,
    items: globalState.items,
    requests: globalState.requests,
    recipientOrgs: globalState.recipientOrgs,
    inventories: globalState.inventories,
    users: globalState.users,
    login,
    logout,
    register,
    loginDemo,
    addItem,
    updateItemStatus,
    addRequest,
    updateRequestStatus,
    addInventory,
    resetToDemo,
  };
}
