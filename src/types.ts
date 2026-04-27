export interface Visitor {
  id?: string;
  name: string;
  comingFrom: string;
  whomToMeet: string;
  contactNumber: string;
  email: string;
  checkInTime: any; // Firestore Timestamp
  checkOutTime?: any; // Firestore Timestamp
  status: 'checked-in' | 'checked-out';
  selfie?: string;
}

export type AppView = 'check-in' | 'check-out' | 'badge' | 'admin';
