import { LabResult, TestStatus } from '@prisma/client';
export interface CreateLabResultInput {
    testName: string;
    result: string;
    unit?: string;
    referenceRange?: string;
    status?: TestStatus;
    notes?: string;
    labTestId: string;
}
export interface UpdateLabResultInput {
    testName?: string;
    result?: string;
    unit?: string;
    referenceRange?: string;
    status?: TestStatus;
    notes?: string;
}
export declare class LabResultService {
    private uploadDir;
    constructor();
    getAllLabResults(businessId: string): Promise<({
        labTest: {
            appointment: {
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
            };
            requestedByDoctor: {
                id: string;
                name: string;
                email: string;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            businessId: string;
            appointmentId: string;
            status: import(".prisma/client").$Enums.TestStatus;
            notes: string | null;
            description: string | null;
            completedAt: Date | null;
            priority: number;
            testName: string;
            requestedAt: Date;
            requestedByDoctorId: string;
        };
        createdByTech: {
            id: string;
            name: string;
            email: string;
        };
    } & {
        id: string;
        createdAt: Date;
        result: string;
        updatedAt: Date;
        businessId: string;
        status: import(".prisma/client").$Enums.TestStatus;
        notes: string | null;
        testName: string;
        unit: string | null;
        referenceRange: string | null;
        fileName: string | null;
        fileUrl: string | null;
        labTestId: string;
        createdByTechId: string;
    })[]>;
    getLabResultById(id: string, businessId: string): Promise<({
        labTest: {
            appointment: {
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
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            businessId: string;
            appointmentId: string;
            status: import(".prisma/client").$Enums.TestStatus;
            notes: string | null;
            description: string | null;
            completedAt: Date | null;
            priority: number;
            testName: string;
            requestedAt: Date;
            requestedByDoctorId: string;
        };
        createdByTech: {
            id: string;
            name: string;
            email: string;
        };
    } & {
        id: string;
        createdAt: Date;
        result: string;
        updatedAt: Date;
        businessId: string;
        status: import(".prisma/client").$Enums.TestStatus;
        notes: string | null;
        testName: string;
        unit: string | null;
        referenceRange: string | null;
        fileName: string | null;
        fileUrl: string | null;
        labTestId: string;
        createdByTechId: string;
    }) | null>;
    createLabResult(input: CreateLabResultInput, businessId: string, createdByTechId: string): Promise<LabResult>;
    updateLabResult(id: string, input: UpdateLabResultInput, businessId: string): Promise<LabResult>;
    deleteLabResult(id: string, businessId: string): Promise<void>;
    getLabResultsByTest(labTestId: string, businessId: string): Promise<({
        createdByTech: {
            id: string;
            name: string;
            email: string;
        };
    } & {
        id: string;
        createdAt: Date;
        result: string;
        updatedAt: Date;
        businessId: string;
        status: import(".prisma/client").$Enums.TestStatus;
        notes: string | null;
        testName: string;
        unit: string | null;
        referenceRange: string | null;
        fileName: string | null;
        fileUrl: string | null;
        labTestId: string;
        createdByTechId: string;
    })[]>;
    uploadLabResultFile(labResultId: string, file: Express.Multer.File, businessId: string): Promise<LabResult>;
    getLabResultsByClient(clientId: string, businessId: string): Promise<({
        labTest: {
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
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            businessId: string;
            appointmentId: string;
            status: import(".prisma/client").$Enums.TestStatus;
            notes: string | null;
            description: string | null;
            completedAt: Date | null;
            priority: number;
            testName: string;
            requestedAt: Date;
            requestedByDoctorId: string;
        };
    } & {
        id: string;
        createdAt: Date;
        result: string;
        updatedAt: Date;
        businessId: string;
        status: import(".prisma/client").$Enums.TestStatus;
        notes: string | null;
        testName: string;
        unit: string | null;
        referenceRange: string | null;
        fileName: string | null;
        fileUrl: string | null;
        labTestId: string;
        createdByTechId: string;
    })[]>;
}
export declare const labResultService: LabResultService;
//# sourceMappingURL=lab-result.service.d.ts.map