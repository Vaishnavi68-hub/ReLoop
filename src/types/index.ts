// ============================================================
// ReLoop — Core Type Definitions
// ============================================================

export type ItemCategory =
  | 'Furniture'
  | 'Electronics'
  | 'Books'
  | 'Clothing'
  | 'Appliances'
  | 'Construction Materials'
  | 'Other';

export type ItemCondition = 'Good' | 'Repairable' | 'Poor';

export type ItemStatus =
  | 'Available'
  | 'Requested'
  | 'Accepted'
  | 'Transfer In Progress'
  | 'Reused'
  | 'Closed';

export type RequestStatus =
  | 'Pending'
  | 'Accepted'
  | 'Rejected'
  | 'Transfer In Progress'
  | 'Completed';

export type UserRole = 'Individual' | 'Institution' | 'Recipient';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organization?: string;
  location: string;
  coordinates: { lat: number; lng: number };
  createdAt: string;
  isDemo?: boolean;
}

export interface Item {
  id: string;
  ownerId: string;
  ownerName: string;
  name: string;
  category: ItemCategory;
  quantity: number;
  condition: ItemCondition;
  material: string;
  location: string;
  coordinates: { lat: number; lng: number };
  availableFrom: string;
  description: string;
  imageUrl?: string;
  status: ItemStatus;
  createdAt: string;
  updatedAt: string;
  isDemo?: boolean;
}

export interface Request {
  id: string;
  itemId: string;
  itemName: string;
  requesterId: string;
  requesterName: string;
  requesterOrg?: string;
  ownerId: string;
  quantity: number;
  purpose: string;
  preferredPickupDate: string;
  message: string;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
}

export interface MatchResult {
  score: number;
  reasons: string[];
  distance: number;
  quantitySatisfied: boolean;
}

export interface RecipientOrg {
  id: string;
  name: string;
  type: string;
  location: string;
  coordinates: { lat: number; lng: number };
  needs: Array<{ category: ItemCategory; quantity: number; description: string }>;
  isDemo: boolean;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: ItemCategory;
  quantity: number;
  condition: ItemCondition;
  material: string;
  availableDate: string;
  status: ItemStatus;
}

export interface InstitutionalInventory {
  id: string;
  ownerId: string;
  institutionName: string;
  eventName: string;
  location: string;
  coordinates: { lat: number; lng: number };
  items: InventoryItem[];
  createdAt: string;
}

export interface ImpactMetrics {
  itemsListed: number;
  itemsMatched: number;
  itemsReused: number;
  successfulTransfers: number;
  wasteAvoidedKg: number;
  demandSatisfied: number;
}

export interface AppState {
  currentUser: User | null;
  items: Item[];
  requests: Request[];
  recipientOrgs: RecipientOrg[];
  inventories: InstitutionalInventory[];
  users: User[];
}
