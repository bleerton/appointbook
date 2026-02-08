"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app_js_1 = require("./app.js");
const index_js_1 = require("./config/index.js");
const start = async () => {
    try {
        app_js_1.app.listen(index_js_1.config.port, () => {
            console.log(`Server running on http://localhost:${index_js_1.config.port}`);
            console.log(`Health check: http://localhost:${index_js_1.config.port}/health`);
        });
    }
    catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};
start();
//# sourceMappingURL=index.js.map