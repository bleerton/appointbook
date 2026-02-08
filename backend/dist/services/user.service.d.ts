import { User, Role } from '@prisma/client';
export interface CreateUserInput {
    email: string;
    password: string;
    name: string;
    role: Role;
    phone?: string;
    specialization?: string;
    licenseNumber?: string;
    department?: string;
}
export interface UpdateUserInput {
    email?: string;
    name?: string;
    role?: Role;
    phone?: string;
    specialization?: string;
    licenseNumber?: string;
    department?: string;
    isActive?: boolean;
}
export declare class UserService {
    getAllUsers(businessId: string): Promise<{
        id: string;
        createdAt: Date;
        name: string;
        email: string;
        updatedAt: Date;
        role: import(".prisma/client").$Enums.Role;
        specialization: string | null;
        licenseNumber: string | null;
        phone: string | null;
        department: string | null;
        isActive: boolean;
    }[]>;
    getUserById(id: string, businessId: string): Promise<{
        id: string;
        createdAt: Date;
        name: string;
        email: string;
        updatedAt: Date;
        role: import(".prisma/client").$Enums.Role;
        specialization: string | null;
        licenseNumber: string | null;
        phone: string | null;
        department: string | null;
        isActive: boolean;
    } | null>;
    createUser(input: CreateUserInput, businessId: string): Promise<User>;
    updateUser(id: string, input: UpdateUserInput, businessId: string): Promise<User>;
    deleteUser(id: string, businessId: string): Promise<void>;
    activateUser(id: string, businessId: string): Promise<User>;
    deactivateUser(id: string, businessId: string): Promise<User>;
    getUsersByRole(role: Role, businessId: string): Promise<{
        id: string;
        name: string;
        email: string;
        role: import(".prisma/client").$Enums.Role;
        specialization: string | null;
        licenseNumber: string | null;
        phone: string | null;
        department: string | null;
    }[]>;
}
export declare const userService: UserService;
//# sourceMappingURL=user.service.d.ts.map