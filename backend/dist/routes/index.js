"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.routes = void 0;
const express_1 = require("express");
const auth_routes_js_1 = require("./auth.routes.js");
const appointments_routes_js_1 = require("./appointments.routes.js");
const clients_routes_js_1 = require("./clients.routes.js");
const services_routes_js_1 = require("./services.routes.js");
const slots_routes_js_1 = require("./slots.routes.js");
const dashboard_routes_js_1 = require("./dashboard.routes.js");
const owner_routes_js_1 = require("./owner.routes.js");
const business_routes_js_1 = require("./business.routes.js");
const workPeriods_routes_js_1 = require("./workPeriods.routes.js");
const whatsapp_routes_js_1 = __importDefault(require("./whatsapp.routes.js"));
const feature_flags_routes_js_1 = __importDefault(require("./feature-flags.routes.js"));
const users_routes_js_1 = __importDefault(require("./users.routes.js"));
const lab_tests_routes_js_1 = __importDefault(require("./lab-tests.routes.js"));
const lab_results_routes_js_1 = __importDefault(require("./lab-results.routes.js"));
const prescriptions_routes_js_1 = __importDefault(require("./prescriptions.routes.js"));
const medical_records_routes_js_1 = __importDefault(require("./medical-records.routes.js"));
const settings_routes_js_1 = __importDefault(require("./settings.routes.js"));
const router = (0, express_1.Router)();
exports.routes = router;
// Owner routes (platform administration)
router.use('/owner', owner_routes_js_1.ownerRoutes);
// Public business routes
router.use('/business', business_routes_js_1.businessRoutes);
// Business routes (tenant-scoped)
router.use('/auth', auth_routes_js_1.authRoutes);
router.use('/appointments', appointments_routes_js_1.appointmentsRoutes);
router.use('/clients', clients_routes_js_1.clientsRoutes);
router.use('/services', services_routes_js_1.servicesRoutes);
router.use('/slots', slots_routes_js_1.slotsRoutes);
router.use('/dashboard', dashboard_routes_js_1.dashboardRoutes);
router.use('/work-periods', workPeriods_routes_js_1.workPeriodsRoutes);
router.use('/whatsapp', whatsapp_routes_js_1.default);
router.use('/feature-flags', feature_flags_routes_js_1.default);
router.use('/users', users_routes_js_1.default);
router.use('/lab-tests', lab_tests_routes_js_1.default);
router.use('/lab-results', lab_results_routes_js_1.default);
router.use('/prescriptions', prescriptions_routes_js_1.default);
router.use('/medical-records', medical_records_routes_js_1.default);
router.use('/settings', settings_routes_js_1.default);
//# sourceMappingURL=index.js.map