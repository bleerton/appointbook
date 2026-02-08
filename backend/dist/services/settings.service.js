"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.settingsService = exports.SettingsService = void 0;
const prisma_1 = require("../lib/prisma");
class SettingsService {
    async getSettings(businessId) {
        let settings = await prisma_1.prisma.settings.findUnique({
            where: { businessId },
        });
        // Create default settings if not exist
        if (!settings) {
            settings = await prisma_1.prisma.settings.create({
                data: {
                    businessId,
                    businessName: 'Medical Clinic',
                    workStart: '09:00',
                    workEnd: '18:00',
                    lunchStart: '13:00',
                    lunchEnd: '14:00',
                    slotDuration: 30,
                    bufferTime: 5,
                },
            });
        }
        return settings;
    }
    async updateSettings(businessId, input) {
        let settings = await prisma_1.prisma.settings.findUnique({
            where: { businessId },
        });
        if (!settings) {
            // Create if doesn't exist
            settings = await prisma_1.prisma.settings.create({
                data: {
                    businessId,
                    businessName: input.businessName || 'Medical Clinic',
                    workStart: input.workStart || '09:00',
                    workEnd: input.workEnd || '18:00',
                    lunchStart: input.lunchStart || '13:00',
                    lunchEnd: input.lunchEnd || '14:00',
                    slotDuration: input.slotDuration || 30,
                    bufferTime: input.bufferTime || 5,
                },
            });
        }
        else {
            settings = await prisma_1.prisma.settings.update({
                where: { businessId },
                data: {
                    businessName: input.businessName ?? settings.businessName,
                    workStart: input.workStart ?? settings.workStart,
                    workEnd: input.workEnd ?? settings.workEnd,
                    lunchStart: input.lunchStart ?? settings.lunchStart,
                    lunchEnd: input.lunchEnd ?? settings.lunchEnd,
                    slotDuration: input.slotDuration ?? settings.slotDuration,
                    bufferTime: input.bufferTime ?? settings.bufferTime,
                },
            });
        }
        return settings;
    }
    async getOrCreateSettings(businessId) {
        return await this.getSettings(businessId);
    }
}
exports.SettingsService = SettingsService;
exports.settingsService = new SettingsService();
//# sourceMappingURL=settings.service.js.map