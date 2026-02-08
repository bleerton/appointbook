"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.labResultService = exports.LabResultService = void 0;
const prisma_1 = require("../lib/prisma");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
class LabResultService {
    uploadDir = path_1.default.join(process.cwd(), 'uploads', 'lab-results');
    constructor() {
        // Ensure upload directory exists
        if (!fs_1.default.existsSync(this.uploadDir)) {
            fs_1.default.mkdirSync(this.uploadDir, { recursive: true });
        }
    }
    async getAllLabResults(businessId) {
        return await prisma_1.prisma.labResult.findMany({
            where: { businessId },
            include: {
                labTest: {
                    include: {
                        appointment: {
                            include: {
                                client: true,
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
                },
                createdByTech: {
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
    async getLabResultById(id, businessId) {
        return await prisma_1.prisma.labResult.findFirst({
            where: { id, businessId },
            include: {
                labTest: {
                    include: {
                        appointment: {
                            include: {
                                client: true,
                            },
                        },
                    },
                },
                createdByTech: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
        });
    }
    async createLabResult(input, businessId, createdByTechId) {
        // Verify lab test exists
        const labTest = await prisma_1.prisma.labTest.findFirst({
            where: { id: input.labTestId, businessId },
        });
        if (!labTest) {
            throw new Error('Lab test not found');
        }
        return await prisma_1.prisma.labResult.create({
            data: {
                testName: input.testName,
                result: input.result,
                unit: input.unit,
                referenceRange: input.referenceRange,
                status: input.status ?? 'COMPLETED',
                notes: input.notes,
                labTestId: input.labTestId,
                createdByTechId,
                businessId,
            },
        });
    }
    async updateLabResult(id, input, businessId) {
        const labResult = await prisma_1.prisma.labResult.findFirst({
            where: { id, businessId },
        });
        if (!labResult) {
            throw new Error('Lab result not found');
        }
        return await prisma_1.prisma.labResult.update({
            where: { id },
            data: {
                testName: input.testName,
                result: input.result,
                unit: input.unit,
                referenceRange: input.referenceRange,
                status: input.status,
                notes: input.notes,
            },
        });
    }
    async deleteLabResult(id, businessId) {
        const labResult = await prisma_1.prisma.labResult.findFirst({
            where: { id, businessId },
        });
        if (!labResult) {
            throw new Error('Lab result not found');
        }
        // Delete file if exists
        if (labResult.fileName) {
            const filePath = path_1.default.join(this.uploadDir, labResult.fileName);
            if (fs_1.default.existsSync(filePath)) {
                fs_1.default.unlinkSync(filePath);
            }
        }
        await prisma_1.prisma.labResult.delete({
            where: { id },
        });
    }
    async getLabResultsByTest(labTestId, businessId) {
        return await prisma_1.prisma.labResult.findMany({
            where: { labTestId, businessId },
            include: {
                createdByTech: {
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
    async uploadLabResultFile(labResultId, file, businessId) {
        const labResult = await prisma_1.prisma.labResult.findFirst({
            where: { id: labResultId, businessId },
        });
        if (!labResult) {
            throw new Error('Lab result not found');
        }
        // Delete old file if exists
        if (labResult.fileName) {
            const oldFilePath = path_1.default.join(this.uploadDir, labResult.fileName);
            if (fs_1.default.existsSync(oldFilePath)) {
                fs_1.default.unlinkSync(oldFilePath);
            }
        }
        // Save new file
        const fileName = `${labResultId}-${Date.now()}-${file.originalname}`;
        const filePath = path_1.default.join(this.uploadDir, fileName);
        fs_1.default.writeFileSync(filePath, file.buffer);
        // Update database
        return await prisma_1.prisma.labResult.update({
            where: { id: labResultId },
            data: {
                fileName,
                fileUrl: `/uploads/lab-results/${fileName}`,
            },
        });
    }
    async getLabResultsByClient(clientId, businessId) {
        return await prisma_1.prisma.labResult.findMany({
            where: {
                businessId,
                labTest: {
                    appointment: {
                        clientId,
                    },
                },
            },
            include: {
                labTest: {
                    include: {
                        appointment: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
}
exports.LabResultService = LabResultService;
exports.labResultService = new LabResultService();
//# sourceMappingURL=lab-result.service.js.map