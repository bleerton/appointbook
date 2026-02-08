export interface LoginInput {
    email: string;
    password: string;
}
export interface RegisterInput {
    email: string;
    password: string;
    name: string;
    businessId: string;
}
export declare function login(input: LoginInput): Promise<{
    accessToken: string;
    refreshToken: string;
    user: {
        id: string;
        email: string;
        name: string;
        role: "OWNER";
        isOwner: boolean;
        businessId?: undefined;
        business?: undefined;
    };
} | {
    accessToken: string;
    refreshToken: string;
    user: {
        id: string;
        email: string;
        name: string;
        role: import(".prisma/client").$Enums.Role;
        businessId: string;
        business: {
            id: string;
            name: string;
            isActive: boolean;
            slug: string;
        };
        isOwner: boolean;
    };
}>;
export declare function register(input: RegisterInput): Promise<{
    accessToken: string;
    refreshToken: string;
    user: {
        id: string;
        email: string;
        name: string;
        role: import(".prisma/client").$Enums.Role;
        businessId: string;
        business: any;
        isOwner: boolean;
    };
}>;
export declare function getUserById(id: string): Promise<{
    role: "OWNER";
    isOwner: boolean;
    id: string;
    createdAt: Date;
    name: string;
    email: string;
} | {
    isOwner: boolean;
    business: {
        id: string;
        name: string;
        slug: string;
    };
    id: string;
    createdAt: Date;
    name: string;
    email: string;
    role: import(".prisma/client").$Enums.Role;
    businessId: string;
} | null>;
export declare function createBusinessAdmin(email: string, password: string, name: string, businessId: string): Promise<{
    id: string;
    createdAt: Date;
    name: string;
    email: string;
    password: string;
    failedLoginAttempts: number;
    lockedUntil: Date | null;
    updatedAt: Date;
    role: import(".prisma/client").$Enums.Role;
    specialization: string | null;
    licenseNumber: string | null;
    phone: string | null;
    department: string | null;
    isActive: boolean;
    businessId: string;
}>;
//# sourceMappingURL=auth.service.d.ts.map