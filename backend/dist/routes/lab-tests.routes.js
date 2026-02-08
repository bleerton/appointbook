"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const tenant_middleware_1 = require("../middleware/tenant.middleware");
const feature_flag_middleware_1 = require("../middleware/feature-flag.middleware");
const lab_test_service_1 = require("../services/lab-test.service");
const router = (0, express_1.Router)();
// Get all lab tests
router.get('/', auth_1.authenticate, tenant_middleware_1.requireTenant, async (req, res) => {
    try {
        const businessId = req.user.businessId;
        const { status, priority } = req.query;
        const filters = {};
        if (status)
            filters.status = status;
        if (priority !== undefined)
            filters.priority = parseInt(priority);
        const labTests = await lab_test_service_1.labTestService.getAllLabTests(businessId, filters);
        res.json(labTests);
    }
    catch (error) {
        console.error('Error fetching lab tests:', error);
        res.status(500).json({ error: 'Failed to fetch lab tests' });
    }
});
// Get lab test by ID
router.get('/:id', auth_1.authenticate, tenant_middleware_1.requireTenant, async (req, res) => {
    try {
        const businessId = req.user.businessId;
        const { id } = req.params;
        const labTest = await lab_test_service_1.labTestService.getLabTestById(id, businessId);
        if (!labTest) {
            return res.status(404).json({ error: 'Lab test not found' });
        }
        res.json(labTest);
    }
    catch (error) {
        console.error('Error fetching lab test:', error);
        res.status(500).json({ error: 'Failed to fetch lab test' });
    }
});
// Create lab test (request)
router.post('/', auth_1.authenticate, tenant_middleware_1.requireTenant, (0, feature_flag_middleware_1.requireFeature)('labs.request'), async (req, res) => {
    try {
        const businessId = req.user.businessId;
        const doctorId = req.user.userId;
        const { testName, description, priority, notes, appointmentId } = req.body;
        if (!testName || !appointmentId) {
            return res.status(400).json({
                error: 'testName and appointmentId are required',
            });
        }
        const input = {
            testName,
            description,
            priority: priority ?? 0,
            notes,
            appointmentId,
        };
        const labTest = await lab_test_service_1.labTestService.createLabTest(input, businessId, doctorId);
        res.status(201).json(labTest);
    }
    catch (error) {
        console.error('Error creating lab test:', error);
        if (error.message === 'Appointment not found') {
            return res.status(404).json({ error: error.message });
        }
        res.status(500).json({ error: 'Failed to create lab test' });
    }
});
// Update lab test
router.put('/:id', auth_1.authenticate, tenant_middleware_1.requireTenant, async (req, res) => {
    try {
        const businessId = req.user.businessId;
        const { id } = req.params;
        const { testName, description, priority, notes, status } = req.body;
        const input = {
            testName,
            description,
            priority,
            notes,
            status,
        };
        const labTest = await lab_test_service_1.labTestService.updateLabTest(id, input, businessId);
        res.json(labTest);
    }
    catch (error) {
        console.error('Error updating lab test:', error);
        if (error.message === 'Lab test not found') {
            return res.status(404).json({ error: error.message });
        }
        res.status(500).json({ error: 'Failed to update lab test' });
    }
});
// Cancel lab test
router.post('/:id/cancel', auth_1.authenticate, tenant_middleware_1.requireTenant, async (req, res) => {
    try {
        const businessId = req.user.businessId;
        const { id } = req.params;
        const labTest = await lab_test_service_1.labTestService.cancelLabTest(id, businessId);
        res.json(labTest);
    }
    catch (error) {
        console.error('Error cancelling lab test:', error);
        if (error.message === 'Lab test not found') {
            return res.status(404).json({ error: error.message });
        }
        res.status(500).json({ error: 'Failed to cancel lab test' });
    }
});
// Get lab tests by appointment
router.get('/appointment/:appointmentId', auth_1.authenticate, tenant_middleware_1.requireTenant, async (req, res) => {
    try {
        const businessId = req.user.businessId;
        const { appointmentId } = req.params;
        const labTests = await lab_test_service_1.labTestService.getLabTestsByAppointment(appointmentId, businessId);
        res.json(labTests);
    }
    catch (error) {
        console.error('Error fetching lab tests:', error);
        res.status(500).json({ error: 'Failed to fetch lab tests' });
    }
});
// Start lab test
router.post('/:id/start', auth_1.authenticate, tenant_middleware_1.requireTenant, (0, feature_flag_middleware_1.requireFeature)('labs.manageTests'), async (req, res) => {
    try {
        const businessId = req.user.businessId;
        const { id } = req.params;
        const labTest = await lab_test_service_1.labTestService.startLabTest(id, businessId);
        res.json(labTest);
    }
    catch (error) {
        console.error('Error starting lab test:', error);
        if (error.message === 'Lab test not found') {
            return res.status(404).json({ error: error.message });
        }
        if (error.message === 'Only pending tests can be started') {
            return res.status(400).json({ error: error.message });
        }
        res.status(500).json({ error: 'Failed to start lab test' });
    }
});
// Complete lab test
router.post('/:id/complete', auth_1.authenticate, tenant_middleware_1.requireTenant, (0, feature_flag_middleware_1.requireFeature)('labs.uploadResults'), async (req, res) => {
    try {
        const businessId = req.user.businessId;
        const { id } = req.params;
        const labTest = await lab_test_service_1.labTestService.completeLabTest(id, businessId);
        res.json(labTest);
    }
    catch (error) {
        console.error('Error completing lab test:', error);
        if (error.message === 'Lab test not found') {
            return res.status(404).json({ error: error.message });
        }
        res.status(500).json({ error: 'Failed to complete lab test' });
    }
});
// Get lab tests by doctor
router.get('/doctor/:doctorId', auth_1.authenticate, tenant_middleware_1.requireTenant, async (req, res) => {
    try {
        const businessId = req.user.businessId;
        const { doctorId } = req.params;
        const labTests = await lab_test_service_1.labTestService.getLabTestsByDoctor(doctorId, businessId);
        res.json(labTests);
    }
    catch (error) {
        console.error('Error fetching lab tests:', error);
        res.status(500).json({ error: 'Failed to fetch lab tests' });
    }
});
exports.default = router;
//# sourceMappingURL=lab-tests.routes.js.map