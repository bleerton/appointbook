import { Role } from '@prisma/client';
export declare class FeatureFlagService {
    getAllFeatures(): Promise<{
        id: string;
        createdAt: Date;
        name: string;
        updatedAt: Date;
        description: string | null;
        key: string;
        category: string;
    }[]>;
    getFeaturesByCategory(category: string): Promise<{
        id: string;
        createdAt: Date;
        name: string;
        updatedAt: Date;
        description: string | null;
        key: string;
        category: string;
    }[]>;
    getUserFeatures(role: Role, businessId: string): Promise<string[]>;
    isFeatureEnabled(role: Role, featureKey: string, businessId: string): Promise<boolean>;
    getRoleFeatures(role: Role, businessId: string): Promise<({
        feature: {
            id: string;
            createdAt: Date;
            name: string;
            updatedAt: Date;
            description: string | null;
            key: string;
            category: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        role: import(".prisma/client").$Enums.Role;
        businessId: string;
        featureId: string;
        enabled: boolean;
    })[]>;
    updateRoleFeatures(role: Role, businessId: string, updates: Array<{
        featureId: string;
        enabled: boolean;
    }>): Promise<void>;
}
export declare const featureFlagService: FeatureFlagService;
//# sourceMappingURL=feature-flag.service.d.ts.map