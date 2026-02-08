import { Prescription } from '@prisma/client';
export interface CreatePrescriptionInput {
    medicationName: string;
    dosage: string;
    frequency: string;
    duration: string;
    instructions?: string;
    notes?: string;
    appointmentId?: string;
    clientId: string;
}
export interface UpdatePrescriptionInput {
    medicationName?: string;
    dosage?: string;
    frequency?: string;
    duration?: string;
    instructions?: string;
    notes?: string;
}
export declare class PrescriptionService {
    getAllPrescriptions(businessId: string): Promise<({
        client: {
            id: string;
            createdAt: Date;
            name: string;
            email: string | null;
            updatedAt: Date;
            phone: string;
            businessId: string;
            notes: string | null;
            dateOfBirth: Date | null;
            gender: string | null;
            bloodType: string | null;
            allergies: string | null;
            emergencyContact: string | null;
            emergencyPhone: string | null;
            insuranceId: string | null;
            medicalHistory: string | null;
        };
        appointment: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            businessId: string;
            status: import(".prisma/client").$Enums.AppointmentStatus;
            clientId: string;
            serviceId: string;
            date: Date;
            startTime: string;
            notes: string | null;
            endTime: string;
            appointmentType: import(".prisma/client").$Enums.AppointmentType;
            consultationNotes: string | null;
            checkedInAt: Date | null;
            completedAt: Date | null;
            actualDuration: number | null;
            rejectedAt: Date | null;
            rejectionReason: string | null;
            assignedDoctorId: string | null;
            createdByStaffId: string | null;
        } | null;
        prescribedByDoctor: {
            id: string;
            name: string;
            email: string;
            specialization: string | null;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        businessId: string;
        appointmentId: string | null;
        clientId: string;
        notes: string | null;
        duration: string;
        medicationName: string;
        dosage: string;
        frequency: string;
        instructions: string | null;
        prescribedByDoctorId: string;
    })[]>;
    getPrescriptionById(id: string, businessId: string): Promise<({
        client: {
            id: string;
            createdAt: Date;
            name: string;
            email: string | null;
            updatedAt: Date;
            phone: string;
            businessId: string;
            notes: string | null;
            dateOfBirth: Date | null;
            gender: string | null;
            bloodType: string | null;
            allergies: string | null;
            emergencyContact: string | null;
            emergencyPhone: string | null;
            insuranceId: string | null;
            medicalHistory: string | null;
        };
        appointment: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            businessId: string;
            status: import(".prisma/client").$Enums.AppointmentStatus;
            clientId: string;
            serviceId: string;
            date: Date;
            startTime: string;
            notes: string | null;
            endTime: string;
            appointmentType: import(".prisma/client").$Enums.AppointmentType;
            consultationNotes: string | null;
            checkedInAt: Date | null;
            completedAt: Date | null;
            actualDuration: number | null;
            rejectedAt: Date | null;
            rejectionReason: string | null;
            assignedDoctorId: string | null;
            createdByStaffId: string | null;
        } | null;
        prescribedByDoctor: {
            id: string;
            name: string;
            email: string;
            specialization: string | null;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        businessId: string;
        appointmentId: string | null;
        clientId: string;
        notes: string | null;
        duration: string;
        medicationName: string;
        dosage: string;
        frequency: string;
        instructions: string | null;
        prescribedByDoctorId: string;
    }) | null>;
    createPrescription(input: CreatePrescriptionInput, businessId: string, doctorId: string): Promise<Prescription>;
    updatePrescription(id: string, input: UpdatePrescriptionInput, businessId: string): Promise<Prescription>;
    deletePrescription(id: string, businessId: string): Promise<void>;
    getPrescriptionsByClient(clientId: string, businessId: string): Promise<({
        prescribedByDoctor: {
            id: string;
            name: string;
            email: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        businessId: string;
        appointmentId: string | null;
        clientId: string;
        notes: string | null;
        duration: string;
        medicationName: string;
        dosage: string;
        frequency: string;
        instructions: string | null;
        prescribedByDoctorId: string;
    })[]>;
    getPrescriptionsByAppointment(appointmentId: string, businessId: string): Promise<({
        client: {
            id: string;
            createdAt: Date;
            name: string;
            email: string | null;
            updatedAt: Date;
            phone: string;
            businessId: string;
            notes: string | null;
            dateOfBirth: Date | null;
            gender: string | null;
            bloodType: string | null;
            allergies: string | null;
            emergencyContact: string | null;
            emergencyPhone: string | null;
            insuranceId: string | null;
            medicalHistory: string | null;
        };
        prescribedByDoctor: {
            id: string;
            name: string;
            email: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        businessId: string;
        appointmentId: string | null;
        clientId: string;
        notes: string | null;
        duration: string;
        medicationName: string;
        dosage: string;
        frequency: string;
        instructions: string | null;
        prescribedByDoctorId: string;
    })[]>;
    getPrescriptionsByDoctor(doctorId: string, businessId: string): Promise<({
        client: {
            id: string;
            createdAt: Date;
            name: string;
            email: string | null;
            updatedAt: Date;
            phone: string;
            businessId: string;
            notes: string | null;
            dateOfBirth: Date | null;
            gender: string | null;
            bloodType: string | null;
            allergies: string | null;
            emergencyContact: string | null;
            emergencyPhone: string | null;
            insuranceId: string | null;
            medicalHistory: string | null;
        };
        appointment: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            businessId: string;
            status: import(".prisma/client").$Enums.AppointmentStatus;
            clientId: string;
            serviceId: string;
            date: Date;
            startTime: string;
            notes: string | null;
            endTime: string;
            appointmentType: import(".prisma/client").$Enums.AppointmentType;
            consultationNotes: string | null;
            checkedInAt: Date | null;
            completedAt: Date | null;
            actualDuration: number | null;
            rejectedAt: Date | null;
            rejectionReason: string | null;
            assignedDoctorId: string | null;
            createdByStaffId: string | null;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        businessId: string;
        appointmentId: string | null;
        clientId: string;
        notes: string | null;
        duration: string;
        medicationName: string;
        dosage: string;
        frequency: string;
        instructions: string | null;
        prescribedByDoctorId: string;
    })[]>;
}
export declare const prescriptionService: PrescriptionService;
//# sourceMappingURL=prescription.service.d.ts.map