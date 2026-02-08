import { PlatformStats } from '../types/index.js';
export interface OwnerLoginInput {
    email: string;
    password: string;
}
export declare function ownerLogin(input: OwnerLoginInput): Promise<{
    token: string;
    user: {
        id: string;
        email: string;
        name: string;
        role: "OWNER";
        isOwner: boolean;
    };
}>;
export declare function getOwnerById(id: string): Promise<{
    id: string;
    createdAt: Date;
    name: string;
    email: string;
} | null>;
export declare function getPlatformStats(): Promise<PlatformStats>;
export declare function createOwner(email: string, password: string, name: string): Promise<{
    id: string;
    createdAt: Date;
    name: string;
    email: string;
    password: string;
    failedLoginAttempts: number;
    lockedUntil: Date | null;
    updatedAt: Date;
}>;
//# sourceMappingURL=owner.service.d.ts.map