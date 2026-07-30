export interface User {
    id: string;
    email: string;
    password: string | null;
    full_name: string | null;
    is_verified: boolean;
    created_at: Date;
    updated_at: Date;
};