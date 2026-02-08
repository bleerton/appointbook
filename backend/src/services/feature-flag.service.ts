import { prisma } from '../lib/prisma';
import { Role } from '@prisma/client';

export class FeatureFlagService {
  async getAllFeatures() {
    return await prisma.feature.findMany({
      orderBy: { category: 'asc' },
    });
  }

  async getFeaturesByCategory(category: string) {
    return await prisma.feature.findMany({
      where: { category },
      orderBy: { name: 'asc' },
    });
  }

  async getUserFeatures(role: Role, businessId: string): Promise<string[]> {
    const roleFeatures = await prisma.roleFeature.findMany({
      where: {
        role,
        businessId,
        enabled: true,
      },
      include: {
        feature: true,
      },
    });

    return roleFeatures.map((rf) => rf.feature.key);
  }

  async isFeatureEnabled(
    role: Role,
    featureKey: string,
    businessId: string
  ): Promise<boolean> {
    const feature = await prisma.feature.findUnique({
      where: { key: featureKey },
    });

    if (!feature) {
      return false;
    }

    const roleFeature = await prisma.roleFeature.findUnique({
      where: {
        role_featureId_businessId: {
          role,
          featureId: feature.id,
          businessId,
        },
      },
    });

    return roleFeature?.enabled ?? false;
  }

  async getRoleFeatures(role: Role, businessId: string) {
    return await prisma.roleFeature.findMany({
      where: {
        role,
        businessId,
      },
      include: {
        feature: true,
      },
      orderBy: {
        feature: {
          category: 'asc',
        },
      },
    });
  }

  async updateRoleFeatures(
    role: Role,
    businessId: string,
    updates: Array<{ featureId: string; enabled: boolean }>
  ) {
    const updatePromises = updates.map((update) =>
      prisma.roleFeature.update({
        where: {
          role_featureId_businessId: {
            role,
            featureId: update.featureId,
            businessId,
          },
        },
        data: {
          enabled: update.enabled,
        },
      })
    );

    await Promise.all(updatePromises);
  }
}

export const featureFlagService = new FeatureFlagService();
