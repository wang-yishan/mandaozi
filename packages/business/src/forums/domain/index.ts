export function canPublishForumPost(body: string): boolean {
  return body.trim().length > 0;
}
