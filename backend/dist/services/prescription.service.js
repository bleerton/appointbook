"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.prescriptionService = exports.PrescriptionService = void 0;
const prisma_1 = require("../lib/prisma");
class PrescriptionService {
    async getAllPrescriptions(businessId) {
        return await prisma_1.prisma.prescription.findMany({
            where: { businessId },
            include: {
                client: true,
                appointment: true,
                prescribedByDoctor: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        specialization: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async getPrescriptionById(id, businessId) {
        return await prisma_1.prisma.prescription.findFirst({
            where: { id, businessId },
            include: {
                client: true,
                appointment: true,
                prescribedByDoctor: {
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
    async createPrescription(input, businessId, doctorId) {
        // Verify client exists
        const client = await prisma_1.prisma.client.findFirst({
            where: { id: input.clientId, businessId },
        });
        if (!client) {
            throw new Error('Client not found');
        }
        // Verify appointment if provided
        if (input.appointmentId) {
            const appointment = await prisma_1.prisma.appointment.findFirst({
                where: { id: input.appointmentId, businessId },
            });
            if (!appointment) {
                throw new Error('Appointment not found');
            }
        }
        return await prisma_1.prisma.prescription.create({
            data: {
                medicationName: input.medicationName,
                dosage: input.dosage,
                frequency: input.frequency,
                duration: input.duration,
                instructions: input.instructions,
                notes: input.notes,
                clientId: input.clientId,
                appointmentId: input.appointmentId,
                prescribedByDoctorId: doctorId,
                businessId,
            },
        });
    }
    async updatePrescription(id, input, businessId) {
        const prescription = await prisma_1.prisma.prescription.findFirst({
            where: { id, businessId },
        });
        if (!prescription) {
            throw new Error('Prescription not found');
        }
        return await prisma_1.prisma.prescription.update({
            where: { id },
            data: {
                medicationName: input.medicationName,
                dosage: input.dosage,
                frequency: input.frequency,
                duration: input.duration,
                instructions: input.instructions,
                notes: input.notes,
            },
        });
    }
    async deletePrescription(id, businessId) {
        const prescription = await prisma_1.prisma.prescription.findFirst({
            where: { id, businessId },
        });
        if (!prescription) {
            throw new Error('Prescription not found');
        }
        await prisma_1.prisma.prescription.delete({
            where: { id },
        });
    }
    async getPrescriptionsByClient(clientId, businessId) {
        return await prisma_1.prisma.prescription.findMany({
            where: { clientId, businessId },
            include: {
                prescribedByDoctor: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async getPrescriptionsByAppointment(appointmentId, businessId) {
        return await prisma_1.prisma.prescription.findMany({
            where: { appointmentId, businessId },
            include: {
                client: true,
                prescribedByDoctor: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async getPrescriptionsByDoctor(doctorId, businessId) {
        return await prisma_1.prisma.prescription.findMany({
            where: {
                prescribedByDoctorId: doctorId,
                businessId,
            },
            include: {
                client: true,
                appointment: true,
            },
            orderBy: { createdAt: 'desc' },
        });
    }
}
exports.PrescriptionService = PrescriptionService;
exports.prescriptionService = new PrescriptionService();
//# sourceMappingURL=prescription.service.js.map