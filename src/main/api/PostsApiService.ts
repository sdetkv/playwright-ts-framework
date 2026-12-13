import type { APIRequestContext } from '@playwright/test';
import { BaseApiService } from './BaseApiService';
import type { NewPost, Post } from './models';

/** Domain service for the JSONPlaceholder /posts resource. */
export class PostsApiService extends BaseApiService<Post, NewPost> {
  constructor(context: APIRequestContext) {
    super(context, '/posts');
  }
}
