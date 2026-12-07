import type {
  Announcement,
  Citizen,
  Complaint,
  EmergencyContact,
  Household,
  Scheme,
  Session,
  VillageService,
} from './types';

const PREFIX = 'vms:';

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T): void {
  localStorage.setItem(PREFIX + key, JSON.stringify(value));
}

let seeded = false;

export const SEED_WORKER_ID = 'W001';
export const SEED_WORKER_PASSWORD = 'worker123';

function iso(date: Date): string {
  return date.toISOString();
}

export function seedDatabase(): void {
  if (seeded) return;
  seeded = true;

  if (localStorage.getItem(PREFIX + 'citizens') === null) {
    const base = new Date('2026-01-10T09:00:00');
    const mk = (n: number): string => iso(new Date(base.getTime() + n * 86400000));
    const citizens: Citizen[] = [
      {
        id: 'CIT001',
        fullName: 'Ravi Kumar',
        fatherName: 'Mohan Lal',
        dob: '1988-04-12',
        gender: 'Male',
        mobile: '9876500001',
        email: 'ravi.kumar@example.com',
        houseNumber: '101',
        village: 'Rampur',
        ward: '1',
        address: 'House 101, Ward 1, Rampur',
        category: 'General',
        password: 'ravi123',
        createdAt: mk(0),
      },
      {
        id: 'CIT002',
        fullName: 'Lakshmi Devi',
        fatherName: 'Shiv Prasad',
        dob: '1992-08-25',
        gender: 'Female',
        mobile: '9876500002',
        email: 'lakshmi.devi@example.com',
        houseNumber: '102',
        village: 'Rampur',
        ward: '2',
        address: 'House 102, Ward 2, Rampur',
        category: 'OBC',
        password: 'lakshmi123',
        createdAt: mk(1),
      },
      {
        id: 'CIT003',
        fullName: 'Suresh Babu',
        fatherName: 'Ramesh Babu',
        dob: '1985-01-30',
        gender: 'Male',
        mobile: '9876500003',
        email: 'suresh.babu@example.com',
        houseNumber: '103',
        village: 'Rampur',
        ward: '3',
        address: 'House 103, Ward 3, Rampur',
        category: 'SC',
        password: 'suresh123',
        createdAt: mk(2),
      },
      {
        id: 'CIT004',
        fullName: 'Padma',
        fatherName: 'Gopal Das',
        dob: '1996-11-05',
        gender: 'Female',
        mobile: '9876500004',
        email: 'padma@example.com',
        houseNumber: '104',
        village: 'Rampur',
        ward: '1',
        address: 'House 104, Ward 1, Rampur',
        category: 'ST',
        password: 'padma123',
        createdAt: mk(3),
      },
      {
        id: 'CIT005',
        fullName: 'Krishna Rao',
        fatherName: 'Venkat Rao',
        dob: '1979-06-18',
        gender: 'Male',
        mobile: '9876500005',
        email: 'krishna.rao@example.com',
        houseNumber: '105',
        village: 'Rampur',
        ward: '4',
        address: 'House 105, Ward 4, Rampur',
        category: 'General',
        password: 'krishna123',
        createdAt: mk(4),
      },
    ];
    write('citizens', citizens);
  }

  if (localStorage.getItem(PREFIX + 'households') === null) {
    const households: Household[] = [
      {
        id: 'H001',
        houseNumber: '101',
        headOfFamily: 'Ravi Kumar',
        totalMembers: 4,
        maleMembers: 2,
        femaleMembers: 2,
        children: 1,
        category: 'General',
        ward: '1',
        address: 'House 101, Ward 1, Rampur',
      },
      {
        id: 'H002',
        houseNumber: '102',
        headOfFamily: 'Lakshmi Devi',
        totalMembers: 5,
        maleMembers: 3,
        femaleMembers: 2,
        children: 2,
        category: 'OBC',
        ward: '2',
        address: 'House 102, Ward 2, Rampur',
      },
      {
        id: 'H003',
        houseNumber: '103',
        headOfFamily: 'Suresh Babu',
        totalMembers: 3,
        maleMembers: 1,
        femaleMembers: 2,
        children: 1,
        category: 'SC',
        ward: '3',
        address: 'House 103, Ward 3, Rampur',
      },
    ];
    write('households', households);
  }

  if (localStorage.getItem(PREFIX + 'complaints') === null) {
    const complaints: Complaint[] = [
      {
        id: 'C001',
        citizenId: 'CIT001',
        citizenName: 'Ravi Kumar',
        mobile: '9876500001',
        category: 'Water Supply',
        description: 'No water supply in our street for the last three days. Families are struggling for drinking water.',
        location: 'Ward 1, Main Street',
        submittedAt: iso(new Date('2026-11-20T10:15:00')),
        status: 'Pending',
        assignedWorker: '',
        remarks: 'Verified with the water department. Awaiting tanker schedule.',
        updatedAt: iso(new Date('2026-11-21T09:00:00')),
      },
      {
        id: 'C002',
        citizenId: 'CIT002',
        citizenName: 'Lakshmi Devi',
        mobile: '9876500002',
        category: 'Electricity',
        description: 'Frequent power cuts between 6 PM and 10 PM every day. Transformer near the school is faulty.',
        location: 'Ward 2, Near Government School',
        submittedAt: iso(new Date('2026-11-22T18:40:00')),
        status: 'In Progress',
        assignedWorker: 'Worker W001',
        remarks: 'Repair team assigned. Transformer part ordered.',
        updatedAt: iso(new Date('2026-11-24T11:20:00')),
      },
      {
        id: 'C003',
        citizenId: 'CIT003',
        citizenName: 'Suresh Babu',
        mobile: '9876500003',
        category: 'Road Maintenance',
        description: 'Main road to the bus stop has large potholes. Two-wheelers are slipping during rains.',
        location: 'Ward 3, Bus Stop Road',
        submittedAt: iso(new Date('2026-11-15T08:05:00')),
        status: 'Resolved',
        assignedWorker: 'Worker W001',
        remarks: 'Road repaired and levelled on 22 Nov. Request citizens to review.',
        updatedAt: iso(new Date('2026-11-22T16:30:00')),
      },
    ];
    write('complaints', complaints);
  }

  if (localStorage.getItem(PREFIX + 'services') === null) {
    const services: VillageService[] = [
      {
        id: 'S001',
        name: 'Drinking Water Supply',
        description: 'Daily piped water supply and public tap maintenance across all wards.',
        worker: 'Mohan Naik',
        contact: '9440000001',
        availability: 'Mon-Sat, 6:00 AM - 10:00 AM',
      },
      {
        id: 'S002',
        name: 'Sanitation Services',
        description: 'Street cleaning, drain clearing and public toilet maintenance.',
        worker: 'Anita Sharma',
        contact: '9440000002',
        availability: 'Daily, 5:00 AM - 9:00 AM',
      },
      {
        id: 'S003',
        name: 'Street Light Maintenance',
        description: 'Installation and repair of street lights and reporting of faulty poles.',
        worker: 'Prakash Verma',
        contact: '9440000003',
        availability: 'Mon-Fri, 9:00 AM - 5:00 PM',
      },
      {
        id: 'S004',
        name: 'Road Maintenance',
        description: 'Repair of village roads, pothole filling and culvert upkeep.',
        worker: 'Jagdish Patel',
        contact: '9440000004',
        availability: 'Mon-Sat, 8:00 AM - 4:00 PM',
      },
      {
        id: 'S005',
        name: 'Waste Management',
        description: 'Door-to-door garbage collection and compost yard operation.',
        worker: 'Sita Bai',
        contact: '9440000005',
        availability: 'Daily, 6:00 AM - 8:00 AM',
      },
      {
        id: 'S006',
        name: 'Birth and Death Registration Assistance',
        description: 'Help with applying for birth and death certificates at the panchayat office.',
        worker: 'Ravi Kumar (Office)',
        contact: '9440000006',
        availability: 'Mon-Fri, 10:00 AM - 4:00 PM',
      },
      {
        id: 'S007',
        name: 'General Village Assistance',
        description: 'Support for certificates, land records queries and panchayat applications.',
        worker: 'Panchayat Front Desk',
        contact: '9440000007',
        availability: 'Mon-Sat, 9:00 AM - 5:00 PM',
      },
    ];
    write('services', services);
  }

  if (localStorage.getItem(PREFIX + 'schemes') === null) {
    const schemes: Scheme[] = [
      {
        id: 'GS001',
        name: 'Pradhan Mantri Awas Yojana (Rural)',
        description: 'Financial assistance to build pucca houses for homeless families and households in kutcha houses.',
        eligibility: 'BPL families, no pucca house anywhere in India, priority to SC/ST/widows.',
        documents: 'Aadhaar card, ration card, income certificate, bank passbook.',
        process: 'Apply through the Panchayat office with a Gram Sabha recommendation.',
        lastDate: '2027-03-31',
      },
      {
        id: 'GS002',
        name: 'National Rural Drinking Water Mission',
        description: 'Funding for functional household tap connections and village water schemes.',
        eligibility: 'All rural households in the village without tap water.',
        documents: 'Aadhaar card, property tax receipt, water connection request letter.',
        process: 'Submit an application at the Panchayat water department counter.',
        lastDate: '2027-01-31',
      },
      {
        id: 'GS003',
        name: 'MGNREGA Job Guarantee',
        description: '100 days of guaranteed paid work per household per year for unskilled rural labour.',
        eligibility: 'Adult members of rural households willing to do unskilled manual work.',
        documents: 'Aadhaar card, job card, bank account details, photograph.',
        process: 'Apply for a job card at the Panchayat office; work is allotted within 15 days of demand.',
        lastDate: 'Open all year',
      },
      {
        id: 'GS004',
        name: 'PM Kisan Samman Nidhi',
        description: 'Income support of Rs. 6,000 per year in three instalments for eligible farmer families.',
        eligibility: 'Landholding farmer families with cultivable land.',
        documents: 'Aadhaar card, land record (7/12), bank passbook.',
        process: 'Register at the village seva kendra or through the PM-Kisan portal with worker help.',
        lastDate: 'Open all year',
      },
    ];
    write('schemes', schemes);
  }

  if (localStorage.getItem(PREFIX + 'announcements') === null) {
    const announcements: Announcement[] = [
      {
        id: 'A001',
        title: 'Gram Sabha Meeting - December',
        body: 'The quarterly Gram Sabha meeting will be held at the Panchayat hall. Agenda: water supply upgrades, road tender approval and budget review. All villagers are requested to attend.',
        eventDate: '2026-12-14',
        postedAt: iso(new Date('2026-11-28T09:00:00')),
      },
      {
        id: 'A002',
        title: 'Free Health Check-up Camp',
        body: 'A free medical camp with doctor consultation, blood tests and medicine distribution will be organised at the village community centre from 9 AM to 4 PM.',
        eventDate: '2026-12-20',
        postedAt: iso(new Date('2026-11-30T10:30:00')),
      },
      {
        id: 'A003',
        title: 'Garbage Collection Schedule Change',
        body: 'From next week, morning garbage collection will start at 6 AM in Wards 1 and 2. Please keep waste bins outside your homes by 5:45 AM.',
        eventDate: '',
        postedAt: iso(new Date('2026-12-01T08:00:00')),
      },
    ];
    write('announcements', announcements);
  }

  if (localStorage.getItem(PREFIX + 'emergency') === null) {
    const contacts: EmergencyContact[] = [
      { id: 'E001', name: 'Village Panchayat Office', phone: '9440100001', role: 'General administration' },
      { id: 'E002', name: 'Ambulance (108)', phone: '108', role: 'Medical emergency' },
      { id: 'E003', name: 'Police Station', phone: '100', role: 'Law and order' },
      { id: 'E004', name: 'Fire Station', phone: '101', role: 'Fire emergency' },
      { id: 'E005', name: 'Village Hospital', phone: '9440100002', role: 'Health services' },
      { id: 'E006', name: 'Electricity Department', phone: '9440100003', role: 'Power supply complaints' },
      { id: 'E007', name: 'Water Supply Department', phone: '9440100004', role: 'Water complaints' },
    ];
    write('emergency', contacts);
  }

  if (localStorage.getItem(PREFIX + 'nextIds') === null) {
    write('nextIds', { citizen: 6, household: 4, complaint: 4, service: 8, scheme: 5, announcement: 4 });
  }
}

export function getSession(): Session | null {
  return read<Session | null>('session', null);
}

export function setSession(session: Session): void {
  write('session', session);
}

export function clearSession(): void {
  localStorage.removeItem(PREFIX + 'session');
}

export function nextId(key: 'citizen' | 'household' | 'complaint' | 'service' | 'scheme' | 'announcement', prefix: string, pad = 3): string {
  const ids = read<Record<string, number>>('nextIds', {});
  const n = (ids[key] ?? 1);
  ids[key] = n + 1;
  write('nextIds', ids);
  return `${prefix}${String(n).padStart(pad, '0')}`;
}

export function loadCitizens(): Citizen[] {
  return read<Citizen[]>('citizens', []);
}
export function saveCitizens(list: Citizen[]): void {
  write('citizens', list);
}

export function loadHouseholds(): Household[] {
  return read<Household[]>('households', []);
}
export function saveHouseholds(list: Household[]): void {
  write('households', list);
}

export function loadComplaints(): Complaint[] {
  return read<Complaint[]>('complaints', []);
}
export function saveComplaints(list: Complaint[]): void {
  write('complaints', list);
}

export function loadServices(): VillageService[] {
  return read<VillageService[]>('services', []);
}
export function saveServices(list: VillageService[]): void {
  write('services', list);
}

export function loadSchemes(): Scheme[] {
  return read<Scheme[]>('schemes', []);
}
export function saveSchemes(list: Scheme[]): void {
  write('schemes', list);
}

export function loadAnnouncements(): Announcement[] {
  return read<Announcement[]>('announcements', []);
}
export function saveAnnouncements(list: Announcement[]): void {
  write('announcements', list);
}

export function loadEmergency(): EmergencyContact[] {
  return read<EmergencyContact[]>('emergency', []);
}
export function saveEmergency(list: EmergencyContact[]): void {
  write('emergency', list);
}
