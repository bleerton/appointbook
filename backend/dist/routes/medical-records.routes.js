"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const tenant_middleware_1 = require("../middleware/tenant.middleware");
const feature_flag_middleware_1 = require("../middleware/feature-flag.middleware");
const medical_record_service_1 = require("../services/medical-record.service");
const router = (0, express_1.Router)();
router.get('/', auth_1.authenticate, tenant_middleware_1.requireTenant, async (req, res) => {
    try {
        const records = await medical_record_service_1.medicalRecordService.getAllMedicalRecords(req.user.businessId);
        res.json(records);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch medical records' });
    }
});
router.get('/:id', auth_1.authenticate, tenant_middleware_1.requireTenant, async (req, res) => {
    try {
        const record = await medical_record_service_1.medicalRecordService.getMedicalRecordById(req.params.id, req.user.businessId);
        if (!record)
            return res.status(404).json({ error: 'Record not found' });
        res.json(record);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch record' });
    }
});
router.post('/', auth_1.authenticate, tenant_middleware_1.requireTenant, (0, feature_flag_middleware_1.requireFeature)('medical_records.create'), async (req, res) => {
    try {
        const { recordType, title, content, recordDate, clientId } = req.body;
        if (!recordType || !title || !content || !recordDate || !clientId) {
            return res.status(400).json({ error: 'Required fields missing' });
        }
        const input = {
            recordType,
            title,
            content,
            recordDate: new Date(recordDate),
            clientId,
        };
        const record = await medical_record_service_1.medicalRecordService.createMedicalRecord(input, req.user.businessId, req.user.userId);
        res.status(201).json(record);
    }
    catch (error) {
        if (error.message === 'Client not found')
            return res.status(404).json({ error: error.message });
        res.status(500).json({ error: 'Failed to create record' });
    }
});
router.put('/:id', auth_1.authenticate, tenant_middleware_1.requireTenant, (0, feature_flag_middleware_1.requireFeature)('medical_records.create'), async (req, res) => {
    try {
        const { recordType, title, content, recordDate } = req.body;
        const input = {
            recordType,
            title,
            content,
            recordDate: recordDate ? new Date(recordDate) : undefined,
        };
        const record = await medical_record_service_1.medicalRecordService.updateMedicalRecord(req.params.id, input, req.user.businessId);
        res.json(record);
    }
    catch (error) {
        if (error.message === 'Medical record not found')
            return res.status(404).json({ error: error.message });
        res.status(500).json({ error: 'Failed to update record' });
    }
});
router.delete('/:id', auth_1.authenticate, tenant_middleware_1.requireTenant, (0, feature_flag_middleware_1.requireFeature)('medical_records.create'), async (req, res) => {
    try {
        await medical_record_service_1.medicalRecordService.deleteMedicalRecord(req.params.id, req.user.businessId);
        res.status(204).send();
    }
    catch (error) {
        if (error.message === 'Medical record not found')
            return res.status(404).json({ error: error.message });
        res.status(500).json({ error: 'Failed to delete record' });
    }
});
router.get('/client/:clientId', auth_1.authenticate, tenant_middleware_1.requireTenant, async (req, res) => {
    try {
        const records = await medical_record_service_1.medicalRecordService.getMedicalRecordsByClient(req.params.clientId, req.user.businessId);
        res.json(records);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch records' });
    }
});
exports.default = router;
//# sourceMappingURL=medical-records.routes.js.map