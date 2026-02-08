import { BusinessInput } from '../types/index.js';
export declare function getAllBusinesses(): Promise<({
    _count: {
        appointments: number;
        users: number;
        clients: number;
    };
} & {
    id: string;
    createdAt: Date;
    name: string;
    email: string;
    updatedAt: Date;
    licenseNumber: string | null;
    phone: string | null;
    isActive: boolean;
    slug: string;
    address: string | null;
    logo: string | null;
    type: string;
    registrationNumber: string | null;
})[]>;
export declare function getBusinessById(id: string): Promise<{
    settings: {
        id: string;
        businessId: string;
        businessName: string;
        workStart: string;
        workEnd: string;
        lunchStart: string;
        lunchEnd: string;
        slotDuration: number;
        bufferTime: number;
    } | null;
    _count: {
        appointments: number;
        users: number;
        clients: number;
        services: number;
    };
} & {
    id: string;
    createdAt: Date;
    name: string;
    email: string;
    updatedAt: Date;
    licenseNumber: string | null;
    phone: string | null;
    isActive: boolean;
    slug: string;
    address: string | null;
    logo: string | null;
    type: string;
    registrationNumber: string | null;
}>;
export declare function getBusinessBySlug(slug: string): Promise<{
    id: string;
    createdAt: Date;
    name: string;
    email: string;
    updatedAt: Date;
    licenseNumber: string | null;
    phone: string | null;
    isActive: boolean;
    slug: string;
    address: string | null;
    logo: string | null;
    type: string;
    registrationNumber: string | null;
}>;
export interface CreateBusinessWithAdminInput extends BusinessInput {
    adminEmail: string;
    adminPassword: string;
    adminName: string;
}
export declare function createBusiness(input: BusinessInput): Promise<{
    settings: {
        id: string;
        businessId: string;
        businessName: string;
        workStart: string;
        workEnd: string;
        lunchStart: string;
        lunchEnd: string;
        slotDuration: number;
        bufferTime: number;
    } | null;
} & {
    id: string;
    createdAt: Date;
    name: string;
    email: string;
    updatedAt: Date;
    licenseNumber: string | null;
    phone: string | null;
    isActive: boolean;
    slug: string;
    address: string | null;
    logo: string | null;
    type: string;
    registrationNumber: string | null;
}>;
export declare function createBusinessWithAdmin(input: CreateBusinessWithAdminInput): Promise<({
    settings: {
        id: string;
        businessId: string;
        businessName: string;
        workStart: string;
        workEnd: string;
        lunchStart: string;
        lunchEnd: string;
        slotDuration: number;
        bufferTime: number;
    } | null;
    users: {
        id: string;
        name: string;
        email: string;
        role: import(".prisma/client").$Enums.Role;
    }[];
    _count: {
        appointments: number;
        users: number;
        clients: number;
    };
} & {
    id: string;
    createdAt: Date;
    name: string;
    email: string;
    updatedAt: Date;
    licenseNumber: string | null;
    phone: string | null;
    isActive: boolean;
    slug: string;
    address: string | null;
    logo: string | null;
    type: string;
    registrationNumber: string | null;
}) | null>;
export declare function updateBusiness(id: string, input: Partial<BusinessInput>): Promise<{
    id: string;
    createdAt: Date;
    name: string;
    email: string;
    updatedAt: Date;
    licenseNumber: string | null;
    phone: string | null;
    isActive: boolean;
    slug: string;
    address: string | null;
    logo: string | null;
    type: string;
    registrationNumber: string | null;
}>;
export declare function toggleBusinessActive(id: string, isActive: boolean): Promise<{
    id: string;
    createdAt: Date;
    name: string;
    email: string;
    updatedAt: Date;
    licenseNumber: string | null;
    phone: string | null;
    isActive: boolean;
    slug: string;
    address: string | null;
    logo: string | null;
    type: string;
    registrationNumber: string | null;
}>;
export declare function deleteBusiness(id: string): Promise<{
    id: string;
    createdAt: Date;
    name: string;
    email: string;
    updatedAt: Date;
    licenseNumber: string | null;
    phone: string | null;
    isActive: boolean;
    slug: string;
    address: string | null;
    logo: string | null;
    type: string;
    registrationNumber: string | null;
}>;
//# sourceMappingURL=business.service.d.ts.map