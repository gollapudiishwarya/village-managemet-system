export type Category =
  | 'General'
  | 'OBC'
  | 'SC'
  | 'ST';

export interface Citizen {
  id: string;
  fullName: string;
  fatherName: string;
  dob: string;
  gender: 'Male' | 'Female' | 'Other';
  mobile: string;
  email: string;
  houseNumber: string;
  village: string;
  ward: string;
  address: string;
  category: Category;
  password: string;
  createdAt: string;
}

export interface Household {
  id: string;
  houseNumber: string;
  headOfFamily: string;
  totalMembers: number;
  maleMembers: number;
  femaleMembers: number;
  children: number;
  category: Category;
  ward: string;
  address: string;
}

export type ComplaintStatus = 'Submitted' | 'Pending' | 'In Progress' | 'Resolved' | 'Rejected';

export const COMPLAINT_CATEGORIES = [
  'Water Supply',
  'Electricity',
  'Road Maintenance',
  'Drainage',
  'Sanitation',
  'Street Lights',
  'Garbage Collection',
  'Other Issues',
] as const;

export type ComplaintCategory = (typeof COMPLAINT_CATEGORIES)[number];

export interface Complaint {
  id: string;
  citizenId: string;
  citizenName: string;
  mobile: string;
  category: ComplaintCategory;
  description: string;
  location: string;
  submittedAt: string;
  image?: string;
  status: ComplaintStatus;
  assignedWorker: string;
  remarks: string;
  updatedAt: string;
}

export interface VillageService {
  id: string;
  name: string;
  description: string;
  worker: string;
  contact: string;
  availability: string;
}

export interface Scheme {
  id: string;
  name: string;
  description: string;
  eligibility: string;
  documents: string;
  process: string;
  lastDate: string;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  eventDate: string;
  postedAt: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  role: string;
}

export interface Session {
  role: 'citizen' | 'worker';
  id: string;
  name: string;
}

export interface ComplaintStats {
  total: number;
  submitted: number;
  pending: number;
  inProgress: number;
  resolved: number;
  rejected: number;
}
