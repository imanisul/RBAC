import { Model, FilterQuery } from 'mongoose';
import { PaginationMeta, PaginationQuery } from '../types';

export interface PaginatedResult<T> {
  data: T[];
  pagination: PaginationMeta;
}

export const paginate = async <T>(
  model: Model<T>,
  filter: FilterQuery<T>,
  query: PaginationQuery,
  options?: {
    populate?: string | string[];
    select?: string;
    sort?: Record<string, 1 | -1>;
  }
): Promise<PaginatedResult<T>> => {
  const page = Math.max(1, query.page);
  const limit = Math.min(Math.max(1, query.limit), 100); // cap at 100
  const skip = (page - 1) * limit;

  // Build sort
  const sortField = query.sort || 'createdAt';
  const sortOrder = query.order === 'asc' ? 1 : -1;
  const sort = options?.sort || { [sortField]: sortOrder };

  const [data, total] = await Promise.all([
    model
      .find(filter)
      .select(options?.select || '')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate(options?.populate || '')
      .lean()
      .exec(),
    model.countDocuments(filter).exec(),
  ]);

  return {
    data: data as T[],
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};
