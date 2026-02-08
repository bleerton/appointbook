import { MedicalRecord } from '@prisma/client';
export interface CreateMedicalRecordInput {
    recordType: string;
    title: string;
    content: string;
    recordDate: Date;
    clientId: string;
}
export interface UpdateMedicalRecordInput {
    recordType?: string;
    title?: string;
    content?: string;
    recordDate?: Date;
}
export declare class MedicalRecordService {
    getAllMedicalRecords(businessId: string): Promise<({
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
        createdByDoctor: {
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
        clientId: string;
        content: string;
        recordType: string;
        title: string;
        recordDate: Date;
        createdByDoctorId: string;
    })[]>;
    getMedicalRecordById(id: string, businessId: string): Promise<({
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
        createdByDoctor: {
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
        clientId: string;
        content: string;
        recordType: string;
        title: string;
        recordDate: Date;
        createdByDoctorId: string;
    }) | null>;
    createMedicalRecord(input: CreateMedicalRecordInput, businessId: string, doctorId: string): Promise<MedicalRecord>;
    updateMedicalRecord(id: string, input: UpdateMedicalRecordInput, businessId: string): Promise<MedicalRecord>;
    deleteMedicalRecord(id: string, businessId: string): Promise<void>;
    getMedicalRecordsByClient(clientId: string, businessId: string): Promise<({
        createdByDoctor: {
            id: string;
            name: string;
            email: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        businessId: string;
        clientId: string;
        content: string;
        recordType: string;
        title: string;
        recordDate: Date;
        createdByDoctorId: string;
    })[]>;
    getMedicalRecordsByType(recordType: string, businessId: string): Promise<({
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
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        businessId: string;
        clientId: string;
        content: string;
        recordType: string;
        title: string;
        recordDate: Date;
        createdByDoctorId: string;
    })[]>;
    getMedicalRecordsByDoctor(doctorId: string, businessId: string): Promise<({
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
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        businessId: string;
        clientId: string;
        content: string;
        recordType: string;
        title: string;
        recordDate: Date;
        createdByDoctorId: string;
    })[]>;
}
export declare const medicalRecordService: MedicalRecordService;
//# sourceMappingURL=medical-record.service.d.ts.map