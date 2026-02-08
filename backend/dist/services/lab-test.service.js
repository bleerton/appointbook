"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.labTestService = exports.LabTestService = void 0;
const prisma_1 = require("../lib/prisma");
class LabTestService {
    async getAllLabTests(businessId, filters) {
        const where = { businessId };
        if (filters?.status) {
            where.status = filters.status;
        }
        if (filters?.priority !== undefined) {
            where.priority = filters.priority;
        }
        if (filters?.startDate || filters?.endDate) {
            where.requestedAt = {};
            if (filters.startDate) {
                where.requestedAt.$gte = filters.startDate;
            }
            if (filters.endDate) {
                where.requestedAt.$lte = filters.endDate;
            }
        }
        return await prisma_1.prisma.labTest.findMany({
            where,
            include: {
                appointment: {
                    include: {
                        client: true,
                        service: true,
                    },
                },
                requestedByDoctor: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        specialization: true,
                    },
                },
                labResults: true,
            },
            orderBy: { requestedAt: 'desc' },
        });
    }
    async getLabTestById(id, businessId) {
        return await prisma_1.prisma.labTest.findFirst({
            where: { id, businessId },
            include: {
                appointment: {
                    include: {
                        client: true,
                        service: true,
                    },
                },
                requestedByDoctor: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        specialization: true,
                    },
                },
                labResults: {
                    include: {
                        createdByTech: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                },
            },
        });
    }
    async createLabTest(input, businessId, requestedByDoctorId) {
        // Verify appointment exists and belongs to business
        const appointment = await prisma_1.prisma.appointment.findFirst({
            where: { id: input.appointmentId, businessId },
        });
        if (!appointment) {
            throw new Error('Appointment not found');
        }
        return await prisma_1.prisma.labTest.create({
            data: {
                testName: input.testName,
                description: input.description,
                priority: input.priority ?? 0,
                notes: input.notes,
                appointmentId: input.appointmentId,
                requestedByDoctorId,
                businessId,
                status: 'PENDING',
            },
        });
    }
    async updateLabTest(id, input, businessId) {
        const labTest = await prisma_1.prisma.labTest.findFirst({
            where: { id, businessId },
        });
        if (!labTest) {
            throw new Error('Lab test not found');
        }
        return await prisma_1.prisma.labTest.update({
            where: { id },
            data: {
                testName: input.testName,
                description: input.description,
                priority: input.priority,
                notes: input.notes,
                status: input.status,
            },
        });
    }
    async cancelLabTest(id, businessId) {
        const labTest = await prisma_1.prisma.labTest.findFirst({
            where: { id, businessId },
        });
        if (!labTest) {
            throw new Error('Lab test not found');
        }
        return await prisma_1.prisma.labTest.update({
            where: { id },
            data: { status: 'CANCELLED' },
        });
    }
    async getLabTestsByAppointment(appointmentId, businessId) {
        return await prisma_1.prisma.labTest.findMany({
            where: { appointmentId, businessId },
            include: {
                labResults: {
                    include: {
                        createdByTech: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                },
                requestedByDoctor: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
            orderBy: { requestedAt: 'desc' },
        });
    }
    async startLabTest(id, businessId) {
        const labTest = await prisma_1.prisma.labTest.findFirst({
            where: { id, businessId },
        });
        if (!labTest) {
            throw new Error('Lab test not found');
        }
        if (labTest.status !== 'PENDING') {
            throw new Error('Only pending tests can be started');
        }
        return await prisma_1.prisma.labTest.update({
            where: { id },
            data: { status: 'IN_PROGRESS' },
        });
    }
    async completeLabTest(id, businessId) {
        const labTest = await prisma_1.prisma.labTest.findFirst({
            where: { id, businessId },
        });
        if (!labTest) {
            throw new Error('Lab test not found');
        }
        return await prisma_1.prisma.labTest.update({
            where: { id },
            data: {
                status: 'COMPLETED',
                completedAt: new Date(),
            },
        });
    }
    async getLabTestsByDoctor(doctorId, businessId) {
        return await prisma_1.prisma.labTest.findMany({
            where: {
                requestedByDoctorId: doctorId,
                businessId,
            },
            include: {
                appointment: {
                    include: {
                        client: true,
                    },
                },
                labResults: true,
            },
            orderBy: { requestedAt: 'desc' },
        });
    }
}
exports.LabTestService = LabTestService;
exports.labTestService = new LabTestService();
//# sourceMappingURL=lab-test.service.js.map