"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildSwaggerConfig = buildSwaggerConfig;
require("dotenv/config");
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const swagger_1 = require("@nestjs/swagger");
const app_module_1 = require("./app.module");
const http_exception_filter_1 = require("./common/http-exception.filter");
function buildSwaggerConfig() {
    return new swagger_1.DocumentBuilder()
        .setTitle('Ajaia Docs API')
        .setDescription('Collaborative Document Editor REST API')
        .setVersion('1.0')
        .addBearerAuth()
        .build();
}
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.setGlobalPrefix('api');
    const allowedOrigins = process.env.FRONTEND_URL
        ? process.env.FRONTEND_URL.split(',').map((o) => o.trim())
        : ['http://localhost:5173'];
    app.enableCors({
        origin: allowedOrigins,
        credentials: true,
    });
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
    }));
    app.useGlobalFilters(new http_exception_filter_1.HttpExceptionFilter());
    const document = swagger_1.SwaggerModule.createDocument(app, buildSwaggerConfig());
    swagger_1.SwaggerModule.setup('api/docs', app, document);
    const port = process.env.PORT ? Number(process.env.PORT) : 3001;
    await app.listen(port);
    console.log(`Ajaia Docs API running on http://localhost:${port}/api`);
    console.log(`Swagger UI available at http://localhost:${port}/api/docs`);
}
if (require.main === module) {
    bootstrap();
}
//# sourceMappingURL=main.js.map