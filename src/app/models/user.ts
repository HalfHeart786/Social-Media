export interface User {
    userId: number;
    userName: string;
    email: string;
}

export interface GetUsers {
  users: User[];
}

export interface UserEngagement {
  userId: number;
  userName: string;
  engagementScore: number;
}
