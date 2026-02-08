"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const tenant_middleware_1 = require("../middleware/tenant.middleware");
const feature_flag_middleware_1 = require("../middleware/feature-flag.middleware");
const lab_result_service_1 = require("../services/lab-result.service");
const multer_1 = __importDefault(require("multer"));
const router = (0, express_1.Router)();
// Configure multer for file uploads
const storage = multer_1.default.memoryStorage();
const upload = (0, multer_1.default)({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
    fileFilter: (req, file, cb) => {
        // Accept PDF, images, and common document formats
        const allowedMimes = [
            'application/pdf',
            'image/jpeg',
            'image/png',
            'image/jpg',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        ];
        if (allowedMimes.includes(file.mimetype)) {
            cb(null, true);
        }
        else {
            cb(new Error('Invalid file type. Only PDF, images, and Word documents are allowed.'));
        }
    },
});
// Get all lab results
router.get('/', auth_1.authenticate, tenant_middleware_1.requireTenant, async (req, res) => {
    try {
        const businessId = req.user.businessId;
        const labResults = await lab_result_service_1.labResultService.getAllLabResults(businessId);
        res.json(labResults);
    }
    catch (error) {
        console.error('Error fetching lab results:', error);
        res.status(500).json({ error: 'Failed to fetch lab results' });
    }
});
// Get lab result by ID
router.get('/:id', auth_1.authenticate, tenant_middleware_1.requireTenant, async (req, res) => {
    try {
        const businessId = req.user.businessId;
        const { id } = req.params;
        const labResult = await lab_result_service_1.labResultService.getLabResultById(id, businessId);
        if (!labResult) {
            return res.status(404).json({ error: 'Lab result not found' });
        }
        res.json(labResult);
    }
    catch (error) {
        console.error('Error fetching lab result:', error);
        res.status(500).json({ error: 'Failed to fetch lab result' });
    }
});
// Create lab result
router.post('/', auth_1.authenticate, tenant_middleware_1.requireTenant, (0, feature_flag_middleware_1.requireFeature)('labs.uploadResults'), async (req, res) => {
    try {
        const businessId = req.user.businessId;
        const techId = req.user.userId;
        const { testName, result, unit, referenceRange, notes, labTestId } = req.body;
        if (!testName || !result || !labTestId) {
            return res.status(400).json({
                error: 'testName, result, and labTestId are required',
            });
        }
        const input = {
            testName,
            result,
            unit,
            referenceRange,
            notes,
            labTestId,
        };
        const labResult = await lab_result_service_1.labResultService.createLabResult(input, businessId, techId);
        res.status(201).json(labResult);
    }
    catch (error) {
        console.error('Error creating lab result:', error);
        if (error.message === 'Lab test not found') {
            return res.status(404).json({ error: error.message });
        }
        res.status(500).json({ error: 'Failed to create lab result' });
    }
});
// Update lab result
router.put('/:id', auth_1.authenticate, tenant_middleware_1.requireTenant, (0, feature_flag_middleware_1.requireFeature)('labs.uploadResults'), async (req, res) => {
    try {
        const businessId = req.user.businessId;
        const { id } = req.params;
        const { testName, result, unit, referenceRange, status, notes } = req.body;
        const input = {
            testName,
            result,
            unit,
            referenceRange,
            status,
            notes,
        };
        const labResult = await lab_result_service_1.labResultService.updateLabResult(id, input, businessId);
        res.json(labResult);
    }
    catch (error) {
        console.error('Error updating lab result:', error);
        if (error.message === 'Lab result not found') {
            return res.status(404).json({ error: error.message });
        }
        res.status(500).json({ error: 'Failed to update lab result' });
    }
});
// Delete lab result
router.delete('/:id', auth_1.authenticate, tenant_middleware_1.requireTenant, (0, feature_flag_middleware_1.requireFeature)('labs.uploadResults'), async (req, res) => {
    try {
        const businessId = req.user.businessId;
        const { id } = req.params;
        await lab_result_service_1.labResultService.deleteLabResult(id, businessId);
        res.status(204).send();
    }
    catch (error) {
        console.error('Error deleting lab result:', error);
        if (error.message === 'Lab result not found') {
            return res.status(404).json({ error: error.message });
        }
        res.status(500).json({ error: 'Failed to delete lab result' });
    }
});
// Get lab results by lab test
router.get('/lab-test/:labTestId', auth_1.authenticate, tenant_middleware_1.requireTenant, async (req, res) => {
    try {
        const businessId = req.user.businessId;
        const { labTestId } = req.params;
        const labResults = await lab_result_service_1.labResultService.getLabResultsByTest(labTestId, businessId);
        res.json(labResults);
    }
    catch (error) {
        console.error('Error fetching lab results:', error);
        res.status(500).json({ error: 'Failed to fetch lab results' });
    }
});
// Upload lab result file
router.post('/:id/upload', auth_1.authenticate, tenant_middleware_1.requireTenant, (0, feature_flag_middleware_1.requireFeature)('labs.uploadResults'), upload.single('file'), async (req, res) => {
    try {
        const businessId = req.user.businessId;
        const { id } = req.params;
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }
        const labResult = await lab_result_service_1.labResultService.uploadLabResultFile(id, req.file, businessId);
        res.json(labResult);
    }
    catch (error) {
        console.error('Error uploading file:', error);
        if (error.message === 'Lab result not found') {
            return res.status(404).json({ error: error.message });
        }
        if (error.message.includes('Invalid file type')) {
            return res.status(400).json({ error: error.message });
        }
        res.status(500).json({ error: 'Failed to upload file' });
    }
});
// Get lab results by client
router.get('/client/:clientId', auth_1.authenticate, tenant_middleware_1.requireTenant, async (req, res) => {
    try {
        const businessId = req.user.businessId;
        const { clientId } = req.params;
        const labResults = await lab_result_service_1.labResultService.getLabResultsByClient(clientId, businessId);
        res.json(labResults);
    }
    catch (error) {
        console.error('Error fetching lab results:', error);
        res.status(500).json({ error: 'Failed to fetch lab results' });
    }
});
exports.default = router;
//# sourceMappingURL=lab-results.routes.js.map