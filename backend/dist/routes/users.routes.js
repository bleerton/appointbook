"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const tenant_middleware_1 = require("../middleware/tenant.middleware");
const user_service_1 = require("../services/user.service");
const router = (0, express_1.Router)();
// Get all staff for a business
router.get('/', auth_1.authenticate, tenant_middleware_1.requireTenant, async (req, res) => {
    try {
        const businessId = req.user.businessId;
        // Only admins and users can view staff
        if (req.user.role !== 'ADMIN' && req.user.role !== 'RECEPTIONIST') {
            return res.status(403).json({ error: 'Access denied' });
        }
        const users = await user_service_1.userService.getAllUsers(businessId);
        res.json(users);
    }
    catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ error: 'Failed to fetch staff' });
    }
});
// Get user by ID
router.get('/:id', auth_1.authenticate, tenant_middleware_1.requireTenant, async (req, res) => {
    try {
        const businessId = req.user.businessId;
        const { id } = req.params;
        const user = await user_service_1.userService.getUserById(id, businessId);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.json(user);
    }
    catch (error) {
        console.error('Error fetching user:', error);
        res.status(500).json({ error: 'Failed to fetch user' });
    }
});
// Create new staff member
router.post('/', auth_1.authenticate, tenant_middleware_1.requireTenant, async (req, res) => {
    try {
        const businessId = req.user.businessId;
        // Only admins can create staff
        if (req.user.role !== 'ADMIN') {
            return res.status(403).json({ error: 'Admin access required' });
        }
        const { email, password, name, role, phone, specialization, licenseNumber, department, } = req.body;
        // Validate required fields
        if (!email || !password || !name || !role) {
            return res.status(400).json({
                error: 'Email, password, name, and role are required',
            });
        }
        const input = {
            email,
            password,
            name,
            role,
            phone,
            specialization,
            licenseNumber,
            department,
        };
        const user = await user_service_1.userService.createUser(input, businessId);
        res.status(201).json({
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            phone: user.phone,
            specialization: user.specialization,
            licenseNumber: user.licenseNumber,
            department: user.department,
            isActive: user.isActive,
            createdAt: user.createdAt,
        });
    }
    catch (error) {
        console.error('Error creating user:', error);
        if (error.message === 'Email already in use') {
            return res.status(400).json({ error: error.message });
        }
        res.status(500).json({ error: 'Failed to create staff member' });
    }
});
// Update staff member
router.put('/:id', auth_1.authenticate, tenant_middleware_1.requireTenant, async (req, res) => {
    try {
        const businessId = req.user.businessId;
        const { id } = req.params;
        // Only admins can update staff
        if (req.user.role !== 'ADMIN') {
            return res.status(403).json({ error: 'Admin access required' });
        }
        const { email, name, role, phone, specialization, licenseNumber, department, isActive, } = req.body;
        const input = {
            email,
            name,
            role,
            phone,
            specialization,
            licenseNumber,
            department,
            isActive,
        };
        const user = await user_service_1.userService.updateUser(id, input, businessId);
        res.json({
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            phone: user.phone,
            specialization: user.specialization,
            licenseNumber: user.licenseNumber,
            department: user.department,
            isActive: user.isActive,
            updatedAt: user.updatedAt,
        });
    }
    catch (error) {
        console.error('Error updating user:', error);
        if (error.message === 'User not found') {
            return res.status(404).json({ error: error.message });
        }
        if (error.message === 'Email already in use') {
            return res.status(400).json({ error: error.message });
        }
        res.status(500).json({ error: 'Failed to update staff member' });
    }
});
// Delete staff member (soft delete)
router.delete('/:id', auth_1.authenticate, tenant_middleware_1.requireTenant, async (req, res) => {
    try {
        const businessId = req.user.businessId;
        const { id } = req.params;
        // Only admins can delete staff
        if (req.user.role !== 'ADMIN') {
            return res.status(403).json({ error: 'Admin access required' });
        }
        await user_service_1.userService.deleteUser(id, businessId);
        res.status(204).send();
    }
    catch (error) {
        console.error('Error deleting user:', error);
        if (error.message === 'User not found') {
            return res.status(404).json({ error: error.message });
        }
        res.status(500).json({ error: 'Failed to delete staff member' });
    }
});
// Activate staff member
router.post('/:id/activate', auth_1.authenticate, tenant_middleware_1.requireTenant, async (req, res) => {
    try {
        const businessId = req.user.businessId;
        const { id } = req.params;
        // Only admins can activate staff
        if (req.user.role !== 'ADMIN') {
            return res.status(403).json({ error: 'Admin access required' });
        }
        const user = await user_service_1.userService.activateUser(id, businessId);
        res.json({
            id: user.id,
            email: user.email,
            name: user.name,
            isActive: user.isActive,
        });
    }
    catch (error) {
        console.error('Error activating user:', error);
        if (error.message === 'User not found') {
            return res.status(404).json({ error: error.message });
        }
        res.status(500).json({ error: 'Failed to activate staff member' });
    }
});
// Deactivate staff member
router.post('/:id/deactivate', auth_1.authenticate, tenant_middleware_1.requireTenant, async (req, res) => {
    try {
        const businessId = req.user.businessId;
        const { id } = req.params;
        // Only admins can deactivate staff
        if (req.user.role !== 'ADMIN') {
            return res.status(403).json({ error: 'Admin access required' });
        }
        const user = await user_service_1.userService.deactivateUser(id, businessId);
        res.json({
            id: user.id,
            email: user.email,
            name: user.name,
            isActive: user.isActive,
        });
    }
    catch (error) {
        console.error('Error deactivating user:', error);
        if (error.message === 'User not found') {
            return res.status(404).json({ error: error.message });
        }
        res.status(500).json({ error: 'Failed to deactivate staff member' });
    }
});
// Get staff by role
router.get('/role/:role', auth_1.authenticate, tenant_middleware_1.requireTenant, async (req, res) => {
    try {
        const businessId = req.user.businessId;
        const { role } = req.params;
        const users = await user_service_1.userService.getUsersByRole(role, businessId);
        res.json(users);
    }
    catch (error) {
        console.error('Error fetching users by role:', error);
        res.status(500).json({ error: 'Failed to fetch staff' });
    }
});
exports.default = router;
//# sourceMappingURL=users.routes.js.map