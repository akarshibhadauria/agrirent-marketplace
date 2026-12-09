export type EquipmentCategory =
  | 'Tractor'
  | 'Harvester'
  | 'Tiller'
  | 'Seeder'
  | 'Sprayer'
  | 'Trolley'
  | 'Thresher'
  | 'Other';

export interface EquipmentLocation {
  villageOrCity: string;
  district: string;
  pincode: string;
}

export interface EquipmentOwner {
  _id: string;
  name: string;
  phone?: string;
}

export interface Equipment {
  _id: string;
  title: string;
  category: EquipmentCategory | string;
  description: string;
  pricePerDay: number;
  images: string[];
  location: EquipmentLocation;
  owner?: EquipmentOwner;
  isAvailable?: boolean;
  createdAt?: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  role?: 'farmer' | 'owner' | 'admin';
  token?: string;
}