export type Paginated<T> = {
    items: T[];
    count: number;
    page: number;
    limit: number;
}