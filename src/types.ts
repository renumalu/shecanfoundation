/**
 * Type declarations for the She Can Foundation Portal.
 */

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  createdAt: string;
}

export interface Volunteer {
  id: string;
  name: string;
  email: string;
  phone: string;
  skills: string;
  availability: string;
  motivation: string;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'unread' | 'read' | 'replied';
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface DashboardStats {
  totalUsers: number;
  totalVolunteers: number;
  totalMessages: number;
  unreadMessages: number;
  isMongo?: boolean;
  recentActivity: Array<{
    id: string;
    type: 'user' | 'volunteer' | 'message';
    title: string;
    description: string;
    timestamp: string;
  }>;
}
