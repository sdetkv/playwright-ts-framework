/** A post as returned by the JSONPlaceholder /posts resource. */
export interface Post {
  userId: number;
  id: number;
  title: string;
  body: string;
}

/** Payload for creating or replacing a post (no server-assigned id). */
export type NewPost = Omit<Post, 'id'>;
