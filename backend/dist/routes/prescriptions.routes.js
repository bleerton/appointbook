"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const tenant_middleware_1 = require("../middleware/tenant.middleware");
const feature_flag_middleware_1 = require("../middleware/feature-flag.middleware");
const prescription_service_1 = require("../services/prescription.service");
const router = (0, express_1.Router)();
router.get('/', auth_1.authenticate, tenant_middleware_1.requireTenant, async (req, res) => {
    try {
        const prescriptions = await prescription_service_1.prescriptionService.getAllPrescriptions(req.user.businessId);
        res.json(prescriptions);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch prescriptions' });
    }
});
router.get('/:id', auth_1.authenticate, tenant_middleware_1.requireTenant, async (req, res) => {
    try {
        const prescription = await prescription_service_1.prescriptionService.getPrescriptionById(req.params.id, req.user.businessId);
        if (!prescription)
            return res.status(404).json({ error: 'Prescription not found' });
        res.json(prescription);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch prescription' });
    }
});
router.post('/', auth_1.authenticate, tenant_middleware_1.requireTenant, (0, feature_flag_middleware_1.requireFeature)('prescriptions.create'), async (req, res) => {
    try {
        const { medicationName, dosage, frequency, duration, instructions, notes, appointmentId, clientId } = req.body;
        if (!medicationName || !dosage || !frequency || !duration || !clientId) {
            return res.status(400).json({ error: 'Required fields missing' });
        }
        const input = {
            medicationName,
            dosage,
            frequency,
            duration,
            instructions,
            notes,
            appointmentId,
            clientId,
        };
        const prescription = await prescription_service_1.prescriptionService.createPrescription(input, req.user.businessId, req.user.userId);
        res.status(201).json(prescription);
    }
    catch (error) {
        if (error.message === 'Client not found')
            return res.status(404).json({ error: error.message });
        res.status(500).json({ error: 'Failed to create prescription' });
    }
});
router.put('/:id', auth_1.authenticate, tenant_middleware_1.requireTenant, (0, feature_flag_middleware_1.requireFeature)('prescriptions.create'), async (req, res) => {
    try {
        const input = {
            medicationName: req.body.medicationName,
            dosage: req.body.dosage,
            frequency: req.body.frequency,
            duration: req.body.duration,
            instructions: req.body.instructions,
            notes: req.body.notes,
        };
        const prescription = await prescription_service_1.prescriptionService.updatePrescription(req.params.id, input, req.user.businessId);
        res.json(prescription);
    }
    catch (error) {
        if (error.message === 'Prescription not found')
            return res.status(404).json({ error: error.message });
        res.status(500).json({ error: 'Failed to update prescription' });
    }
});
router.delete('/:id', auth_1.authenticate, tenant_middleware_1.requireTenant, (0, feature_flag_middleware_1.requireFeature)('prescriptions.create'), async (req, res) => {
    try {
        await prescription_service_1.prescriptionService.deletePrescription(req.params.id, req.user.businessId);
        res.status(204).send();
    }
    catch (error) {
        if (error.message === 'Prescription not found')
            return res.status(404).json({ error: error.message });
        res.status(500).json({ error: 'Failed to delete prescription' });
    }
});
router.get('/client/:clientId', auth_1.authenticate, tenant_middleware_1.requireTenant, async (req, res) => {
    try {
        const prescriptions = await prescription_service_1.prescriptionService.getPrescriptionsByClient(req.params.clientId, req.user.businessId);
        res.json(prescriptions);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch prescriptions' });
    }
});
router.get('/appointment/:appointmentId', auth_1.authenticate, tenant_middleware_1.requireTenant, async (req, res) => {
    try {
        const prescriptions = await prescription_service_1.prescriptionService.getPrescriptionsByAppointment(req.params.appointmentId, req.user.businessId);
        res.json(prescriptions);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch prescriptions' });
    }
});
exports.default = router;
//# sourceMappingURL=prescriptions.routes.js.map