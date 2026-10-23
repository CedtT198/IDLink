export function toApiResponse<T>(entity: unknown): T {
    return entity as T;
}