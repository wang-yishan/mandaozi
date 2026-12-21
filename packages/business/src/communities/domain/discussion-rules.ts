export function canPublishDiscussion(title: string, body: string): boolean {
  return title.trim().length >= 3 && body.trim().length >= 3;
}

export function canAddReply(body: string): boolean {
  return body.trim().length > 0;
}

export function nextLikeState(current: { liked: boolean; likes: number }) {
  const liked = !current.liked;
  const likes = Math.max(0, current.likes + (liked ? 1 : -1));
  return { liked, likes };
}

export function nextGoingState(current: {
  going: boolean;
  goingCount: number;
}) {
  const going = !current.going;
  const goingCount = Math.max(0, current.goingCount + (going ? 1 : -1));
  return { going, goingCount };
}
