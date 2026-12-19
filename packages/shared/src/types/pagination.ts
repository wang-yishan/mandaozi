/** Platform-neutral pagination DTOs. */

export type PageRequest = {
  page: number;
  pageSize: number;
};

export type PageInfo = {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

export type PageResult<T> = {
  items: T[];
  pageInfo: PageInfo;
};

export type CursorRequest = {
  cursor?: string | null;
  limit: number;
};

export type CursorPage<T> = {
  items: T[];
  nextCursor: string | null;
};
