"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const swagger_1 = require("@nestjs/swagger");
const fs = require("fs");
const path = require("path");
const app_module_1 = require("./app.module");
const main_1 = require("./main");
async function exportOpenApi() {
    process.env.SKIP_DB_CONNECT = 'true';
    const app = await core_1.NestFactory.create(app_module_1.AppModule, { logger: false });
    app.setGlobalPrefix('api');
    const document = swagger_1.SwaggerModule.createDocument(app, (0, main_1.buildSwaggerConfig)());
    const outPath = path.resolve(__dirname, '../openapi.json');
    fs.writeFileSync(outPath, JSON.stringify(document, null, 2), 'utf-8');
    await app.close();
    console.log(`OpenAPI spec exported to ${outPath}`);
}
exportOpenApi().catch((err) => {
    console.error('Failed to export OpenAPI spec:', err);
    process.exit(1);
});
//# sourceMappingURL=export-openapi.js.map