import { LabTest, TestStatus } from '@prisma/client';
export interface CreateLabTestInput {
    testName: string;
    description?: string;
    priority?: number;
    notes?: string;
    appointmentId: string;
}
export interface UpdateLabTestInput {
    testName?: string;
    description?: string;
    priority?: number;
    notes?: string;
    status?: TestStatus;
}
export interface LabTestFilters {
    status?: TestStatus;
    priority?: number;
    startDate?: Date;
    endDate?: Date;
}
export declare class LabTestService {
    getAllLabTests(businessId: string, filters?: LabTestFilters): Promise<({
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
            service: {
                id: string;
                createdAt: Date;
                name: string;
                updatedAt: Date;
                businessId: string;
                description: string | null;
                duration: number;
                price: number;
                color: string;
                active: boolean;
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
        labResults: {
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
        }[];
        requestedByDoctor: {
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
        appointmentId: string;
        status: import(".prisma/client").$Enums.TestStatus;
        notes: string | null;
        description: string | null;
        completedAt: Date | null;
        priority: number;
        testName: string;
        requestedAt: Date;
        requestedByDoctorId: string;
    })[]>;
    getLabTestById(id: string, businessId: string): Promise<({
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
            service: {
                id: string;
                createdAt: Date;
                name: string;
                updatedAt: Date;
                businessId: string;
                description: string | null;
                duration: number;
                price: number;
                color: string;
                active: boolean;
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
        labResults: ({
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
        })[];
        requestedByDoctor: {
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
        appointmentId: string;
        status: import(".prisma/client").$Enums.TestStatus;
        notes: string | null;
        description: string | null;
        completedAt: Date | null;
        priority: number;
        testName: string;
        requestedAt: Date;
        requestedByDoctorId: string;
    }) | null>;
    createLabTest(input: CreateLabTestInput, businessId: string, requestedByDoctorId: string): Promise<LabTest>;
    updateLabTest(id: string, input: UpdateLabTestInput, businessId: string): Promise<LabTest>;
    cancelLabTest(id: string, businessId: string): Promise<LabTest>;
    getLabTestsByAppointment(appointmentId: string, businessId: string): Promise<({
        labResults: ({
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
        })[];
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
    })[]>;
    startLabTest(id: string, businessId: string): Promise<LabTest>;
    completeLabTest(id: string, businessId: string): Promise<LabTest>;
    getLabTestsByDoctor(doctorId: string, businessId: string): Promise<({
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
        labResults: {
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
        }[];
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
    })[]>;
}
export declare const labTestService: LabTestService;
//# sourceMappingURL=lab-test.service.d.ts.map