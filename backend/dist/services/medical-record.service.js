"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.medicalRecordService = exports.MedicalRecordService = void 0;
const prisma_1 = require("../lib/prisma");
class MedicalRecordService {
    async getAllMedicalRecords(businessId) {
        return await prisma_1.prisma.medicalRecord.findMany({
            where: { businessId },
            include: {
                client: true,
                createdByDoctor: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        specialization: true,
                    },
                },
            },
            orderBy: { recordDate: 'desc' },
        });
    }
    async getMedicalRecordById(id, businessId) {
        return await prisma_1.prisma.medicalRecord.findFirst({
            where: { id, businessId },
            include: {
                client: true,
                createdByDoctor: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        specialization: true,
                    },
                },
            },
        });
    }
    async createMedicalRecord(input, businessId, doctorId) {
        const client = await prisma_1.prisma.client.findFirst({
            where: { id: input.clientId, businessId },
        });
        if (!client) {
            throw new Error('Client not found');
        }
        return await prisma_1.prisma.medicalRecord.create({
            data: {
                recordType: input.recordType,
                title: input.title,
                content: input.content,
                recordDate: input.recordDate,
                clientId: input.clientId,
                createdByDoctorId: doctorId,
                businessId,
            },
        });
    }
    async updateMedicalRecord(id, input, businessId) {
        const record = await prisma_1.prisma.medicalRecord.findFirst({
            where: { id, businessId },
        });
        if (!record) {
            throw new Error('Medical record not found');
        }
        return await prisma_1.prisma.medicalRecord.update({
            where: { id },
            data: {
                recordType: input.recordType,
                title: input.title,
                content: input.content,
                recordDate: input.recordDate,
            },
        });
    }
    async deleteMedicalRecord(id, businessId) {
        const record = await prisma_1.prisma.medicalRecord.findFirst({
            where: { id, businessId },
        });
        if (!record) {
            throw new Error('Medical record not found');
        }
        await prisma_1.prisma.medicalRecord.delete({
            where: { id },
        });
    }
    async getMedicalRecordsByClient(clientId, businessId) {
        return await prisma_1.prisma.medicalRecord.findMany({
            where: { clientId, businessId },
            include: {
                createdByDoctor: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
            orderBy: { recordDate: 'desc' },
        });
    }
    async getMedicalRecordsByType(recordType, businessId) {
        return await prisma_1.prisma.medicalRecord.findMany({
            where: { recordType, businessId },
            include: {
                client: true,
            },
            orderBy: { recordDate: 'desc' },
        });
    }
    async getMedicalRecordsByDoctor(doctorId, businessId) {
        return await prisma_1.prisma.medicalRecord.findMany({
            where: {
                createdByDoctorId: doctorId,
                businessId,
            },
            include: {
                client: true,
            },
            orderBy: { recordDate: 'desc' },
        });
    }
}
exports.MedicalRecordService = MedicalRecordService;
exports.medicalRecordService = new MedicalRecordService();
//# sourceMappingURL=medical-record.service.js.map