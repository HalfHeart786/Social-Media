export interface Post {
  postId: number;
  userId: number;
  content: string;
  likesCount:number;
  commentsCount:number;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface Like {
  likeId: number;
  postId: number;
  userId: number;
}

export interface Comment {
  commentId: number;
  userId: number;
  postId: number;
  content: string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface FeedLike {
  userId: number;
  userName: string;
}

export interface FeedComment {
  userId: number;
  userName: string;
  content: string;
}

export interface FeedItem {
  postId: number;
  postContent: string;
  userId: number;
  userName: string;
  likes: FeedLike[];
  comments: FeedComment[];
}
