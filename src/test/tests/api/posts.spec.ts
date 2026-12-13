import { allure } from 'allure-playwright';
import { expect, test } from '../../base/BaseApiTest';

const newPost = {
  userId: 1,
  title: 'framework created title',
  body: 'created by the TypeScript test framework',
};

test.describe('Posts API', () => {
  test.beforeEach(() => {
    allure.feature('Posts API');
  });

  test('GET /posts/1 returns the expected post', async ({ postsApi }) => {
    allure.story('Read');
    allure.severity('critical');

    const response = await postsApi.getById(1);

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ id: 1, userId: 1 });
  });

  test('GET /posts returns a non-empty collection', async ({ postsApi }) => {
    allure.story('Read');
    allure.severity('normal');

    const response = await postsApi.list();

    expect(response.status).toBe(200);
    expect(response.body.length).toBeGreaterThan(0);
  });

  test('GET /posts/{unknown id} returns 404', async ({ postsApi }) => {
    allure.story('Read');
    allure.severity('normal');

    const response = await postsApi.getById(999999);

    expect(response.status).toBe(404);
  });

  test('POST /posts creates a post', async ({ postsApi }) => {
    allure.story('Create');
    allure.severity('critical');

    const response = await postsApi.create(newPost);

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject(newPost);
    expect(response.body.id).toBeDefined();
  });

  test('PUT /posts/1 replaces the post', async ({ postsApi }) => {
    allure.story('Replace');
    allure.severity('normal');

    const response = await postsApi.replace(1, newPost);

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ id: 1, ...newPost });
  });

  test('PATCH /posts/1 updates only the title', async ({ postsApi }) => {
    allure.story('Update');
    allure.severity('normal');

    const response = await postsApi.update(1, { title: 'patched title' });

    expect(response.status).toBe(200);
    expect(response.body.title).toBe('patched title');
  });

  test('DELETE /posts/1 succeeds', async ({ postsApi }) => {
    allure.story('Delete');
    allure.severity('critical');

    const response = await postsApi.remove(1);

    expect(response.status).toBe(200);
  });
});
