# OpenAPI (Swagger)

> Standardizing and sharing REST API documentation.

If you build a REST API (as opposed to GraphQL or tRPC), you must provide documentation so frontend developers and third-party consumers know what endpoints exist and what data they require.

**OpenAPI** (formerly known as Swagger) is the industry standard specification for describing REST APIs.

## 1. The OpenAPI Specification

An OpenAPI document is a YAML or JSON file that strictly defines every aspect of your API.

```yaml
# openapi.yaml
openapi: 3.0.0
info:
  title: MERN App API
  version: 1.0.0
paths:
  /users:
    get:
      summary: Returns a list of users
      responses:
        '200':
          description: A JSON array of user objects
          content:
            application/json:
              schema:
                type: array
                items:
                  $ref: '#/components/schemas/User'
components:
  schemas:
    User:
      type: object
      properties:
        id:
          type: string
        name:
          type: string
```

## 2. Generating Documentation UI

You never want consumers to read the raw YAML. You use tools like **Swagger UI** or **Redoc** to parse the YAML and generate a beautiful, interactive webpage.

In Express, you can serve this UI directly:

```typescript
// app.ts
import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';

const swaggerDocument = YAML.load('./openapi.yaml');

// Now your API docs are available at localhost:3000/api-docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
```

## 3. Code-First vs Design-First

There are two ways to maintain your OpenAPI documentation:

### Design-First (Recommended for large teams)
You write the `openapi.yaml` file *before* you write any code. The frontend team uses the YAML to generate mock servers and start building the UI. The backend team uses the YAML to know exactly what they need to build.

### Code-First (Easier for small teams)
You write your Express routes and Zod schemas, and a tool automatically generates the OpenAPI YAML file for you.

If you are using Zod for validation, you can use `@asteasolutions/zod-to-openapi` to automatically generate your Swagger documentation directly from your Zod schemas! This guarantees your documentation is never out of sync with your actual validation logic.

```typescript
import { z } from 'zod';
import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';

extendZodWithOpenApi(z);

const UserSchema = z.object({
  name: z.string(),
  age: z.number().openapi({ description: 'User age in years', example: 25 }),
}).openapi('User');
```

## Interview Questions

1. **What is the difference between Swagger and OpenAPI?** — OpenAPI is the formal specification (the rules for how to write the YAML file). Swagger is a set of tools built around that specification (like Swagger UI, which generates the webpage, or Swagger Editor). They are often used interchangeably, but OpenAPI is the spec.

2. **Why is it critical to use a tool to generate OpenAPI specs from code (or vice-versa)?** — If you manually maintain a YAML file and manually write Express routes, they will inevitably fall out of sync. A developer will update the code but forget to update the documentation. Generating one from the other ensures a Single Source of Truth.

## Checklist

- [ ] OpenAPI specification maintained for all public REST endpoints
- [ ] Swagger UI or Redoc used to render documentation for consumers
- [ ] Code-generation tools (like `zod-to-openapi`) utilized to prevent documentation drift

## References
- [OpenAPI Specification](https://swagger.io/specification/)
- [zod-to-openapi](https://github.com/asteasolutions/zod-to-openapi)


## Commands & Suggestions

### Installation
```bash
npm install swagger-ui-express @asteasolutions/zod-to-openapi
npm install -D @types/swagger-ui-express
```

### Practical Suggestions
- **Single Source of Truth:** Do not write YAML/JSON Swagger docs by hand. Since you are already using Zod to validate incoming requests, use `zod-to-openapi` to automatically generate the Swagger specification from your validation schemas. This ensures your documentation never drifts from reality.

