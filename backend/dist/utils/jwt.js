"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateToken = generateToken;
exports.verifyToken = verifyToken;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const index_js_1 = require("../config/index.js");
function generateToken(payload) {
    const options = {
        expiresIn: index_js_1.config.jwtExpiresIn,
    };
    return jsonwebtoken_1.default.sign(payload, index_js_1.config.jwtSecret, options);
}
function verifyToken(token) {
    return jsonwebtoken_1.default.verify(token, index_js_1.config.jwtSecret);
}
//# sourceMappingURL=jwt.js.map