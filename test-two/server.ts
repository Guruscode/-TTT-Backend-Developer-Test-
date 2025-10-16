import dotenv from 'dotenv';
import express, { Express, Request, Response } from 'express';
import swaggerJSDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import fs from 'fs';
import yaml from 'js-yaml';
import connectDB from './config/database';
import authRoutes from './routes/auth';
import transferRoutes from './routes/transfer';
import errorHandler from './middleware/errorHandler';
import limiter from './middleware/rateLimiter';


interface SwaggerDefinition {
  openapi: string;
  info: {
    title: string;
    version: string;
    description: string;
  };
  servers: Array<{
    url: string;
  }>;
  paths: {
    [key: string]: any;
  };
  components: {
    securitySchemes?: {
      [key: string]: any;
    };
  };
}

dotenv.config({ quiet: true });
const app: Express = express();

// Connect to database
connectDB();

// Swagger setup (before other middleware to avoid interference)
try {
  const swaggerDefinition = yaml.load(fs.readFileSync('./docs/swagger.yaml', 'utf8')) as SwaggerDefinition;
  console.log('Swagger YAML loaded successfully:', JSON.stringify(swaggerDefinition, null, 2));
  const swaggerOptions: swaggerJSDoc.Options = {
    definition: swaggerDefinition,
    apis: [],
  };
  const swaggerSpec = swaggerJSDoc(swaggerOptions);
  console.log('Swagger spec generated successfully');
  app.use('/api-docs', (req: Request, res: Response, next) => {
    console.log(`Accessing /api-docs from IP: ${req.ip}`);
    swaggerUi.serve(req, res, next);
  }, swaggerUi.setup(swaggerSpec));
  console.log('Swagger UI middleware set up at /api-docs');
} catch (error) {
  console.error('Error loading Swagger YAML:', error);
}

// Middleware
app.use(express.json());
app.use(limiter);

// Root route
app.get('/', (_req: Request, res: Response) => {
  res.redirect('/api-docs');
});

// Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/transfer', transferRoutes);

// Error handling
app.use(errorHandler);

const PORT: number = parseInt(process.env.PORT || '3000', 10);
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

export default app; 