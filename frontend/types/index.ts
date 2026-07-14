export interface User {
  id: string;
  _id?: string;
  name: string;
  email: string;
  role: "ADMIN" | "TEAM_LEAD" | "DEVELOPER";
  organizationId: string;
}

export interface Incident {
  id: string;
  _id?: string;
  title: string;
  description: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  status: "OPEN" | "INVESTIGATING" | "FIXED" | "CLOSED";
  createdAt: string;
  authorId: string;
}

export interface Article {
  id: string;
  _id?: string;
  title: string;
  content: string;
  tags: string[];
  categories: string[];
  authorId: string;
  createdAt: string;
}

export interface Notification {
  _id: string;
  userId: string;
  type: "COMMENT" | "MENTION" | "INVITE" | "INCIDENT_ASSIGNED" | "INCIDENT_UPDATED";
  message: string;
  resourceType: "ARTICLE" | "INCIDENT" | "COMMENT" | "INVITATION" | "ORGANIZATION";
  resourceId: string;
  organizationId: string;
  isRead: boolean;
  createdAt: string;
}

export interface ChatMessage {
  _id: string;
  content: string;
  sender: {
    _id: string;
    name: string;
    email: string;
  };
  receiver?: {
    _id: string;
    name: string;
    email: string;
  } | string | null;
  organizationId: string;
  createdAt: string;
}
