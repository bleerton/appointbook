export interface ClientInput {
    phone: string;
    name: string;
    email?: string;
    notes?: string;
}
export declare function getAllClients(businessId: string): Promise<({
    _count: {
        appointments: number;
    };
} & {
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
})[]>;
export declare function getClientById(id: string, businessId: string): Promise<{
    appointments: ({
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
    })[];
} & {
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
}>;
export declare function getClientByPhone(phone: string, businessId: string): Promise<({
    appointments: ({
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
    })[];
} & {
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
}) | null>;
export declare function createClient(input: ClientInput, businessId: string): Promise<{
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
}>;
export declare function updateClient(id: string, input: Partial<ClientInput>, businessId: string): Promise<{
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
}>;
export declare function deleteClient(id: string, businessId: string): Promise<{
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
}>;
export declare function getOrCreateClient(input: ClientInput, businessId: string): Promise<{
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
}>;
//# sourceMappingURL=client.service.d.ts.map