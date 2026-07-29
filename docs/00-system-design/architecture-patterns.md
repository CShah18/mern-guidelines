# Architecture Patterns

> Choosing the right architecture pattern determines how maintainable, scalable, and testable your application will be.

## Purpose

Architecture patterns provide proven blueprints for organizing code, managing dependencies, and structuring applications. The right pattern depends on your team size, project complexity, and scaling requirements.

---

## Monolith

### What It Is

A single deployable unit containing all application logic — frontend, backend, database access, business rules — in one codebase and one deployment.

### Architecture

```mermaid
graph TB
    subgraph "Monolith"
        A[Frontend] --> B[API Layer]
        B --> C[Business Logic]
        C --> D[Data Access]
        D --> E[(Database)]
    end
    F[User] --> A
```

### When to Use
- ✅ Small teams (1-5 developers)
- ✅ Early-stage startups and MVPs
- ✅ Applications with simple domains
- ✅ When deployment simplicity is critical

### When NOT to Use
- ❌ Large teams needing independent deployments
- ❌ Applications requiring different scaling per component
- ❌ When a single failure shouldn't bring down everything

### Trade-offs

| Advantage | Cost |
|-----------|------|
| Simple to develop and deploy | Hard to scale individual components |
| Easy debugging (one codebase) | Deployment risk (all-or-nothing) |
| No network overhead between services | Team coupling |
| Simpler testing | Eventually becomes a "big ball of mud" |

---

## Microservices

### What It Is

Application decomposed into small, independently deployable services, each owning its own data and communicating via APIs or messaging.

### Architecture

```mermaid
graph TB
    A[API Gateway] --> B[User Service]
    A --> C[Product Service]
    A --> D[Order Service]
    A --> E[Payment Service]

    B --> F[(User DB)]
    C --> G[(Product DB)]
    D --> H[(Order DB)]
    E --> I[(Payment DB)]

    D -->|Events| J[Message Queue]
    J --> E
    J --> B
```

### When to Use
- ✅ Large teams (10+ developers) needing independent deployments
- ✅ Components with different scaling requirements
- ✅ Systems requiring technology diversity (Node for APIs, Python for ML)
- ✅ Organizations needing fault isolation

### When NOT to Use
- ❌ Small teams (overhead outweighs benefits)
- ❌ Early-stage projects (premature optimization)
- ❌ When you don't have DevOps expertise
- ❌ Simple CRUD applications

### Trade-offs

| Advantage | Cost |
|-----------|------|
| Independent deployment | Network complexity |
| Technology freedom | Distributed debugging |
| Fault isolation | Data consistency challenges |
| Independent scaling | Operational overhead (monitoring, logging) |
| Team autonomy | Need for service discovery, API gateways |

---

## MVC (Model-View-Controller)

### What It Is

Separates application into three layers: Model (data), View (UI), and Controller (logic connecting them).

```mermaid
flowchart LR
    A[User] -->|Request| B[Controller]
    B -->|Query| C[Model]
    C -->|Data| B
    B -->|Render| D[View]
    D -->|Response| A
```

### In Express

```typescript
// Model — Data access
class UserModel {
  static async findById(id: string) {
    return prisma.user.findUnique({ where: { id } });
  }
}

// Controller — Request handling
class UserController {
  static async getUser(req: Request, res: Response) {
    const user = await UserModel.findById(req.params.id);
    res.json(user); // View is the JSON response
  }
}

// Route — Maps URL to Controller
router.get('/users/:id', UserController.getUser);
```

### When to Use
- ✅ Simple to medium CRUD applications
- ✅ Teams familiar with MVC from other frameworks (Rails, Django, Laravel)
- ✅ Applications with clear request-response cycles

---

## Clean Architecture

### What It Is

Dependency rule: outer layers depend on inner layers, never the reverse. Business logic is isolated from frameworks, databases, and UI.

```mermaid
graph TB
    subgraph "Clean Architecture Layers"
        A[Frameworks & Drivers<br/>Express, Prisma, React] --> B[Interface Adapters<br/>Controllers, Presenters, Gateways]
        B --> C[Use Cases<br/>Application Business Rules]
        C --> D[Entities<br/>Enterprise Business Rules]
    end

    style D fill:#4CAF50,color:#fff
    style C fill:#8BC34A,color:#000
    style B fill:#FFC107,color:#000
    style A fill:#FF5722,color:#fff
```

### Key Rule

> Dependencies point INWARD. Inner layers know nothing about outer layers.

```typescript
// ✅ Use case depends on interface, NOT on Prisma directly
interface UserRepository {
  findById(id: string): Promise<User | null>;
  save(user: User): Promise<User>;
}

// Use case — pure business logic, no framework dependency
class CreateUserUseCase {
  constructor(private userRepo: UserRepository) {}

  async execute(data: CreateUserDTO): Promise<User> {
    const existing = await this.userRepo.findById(data.email);
    if (existing) throw new Error('User already exists');
    return this.userRepo.save(new User(data));
  }
}

// Infrastructure — implements the interface with Prisma
class PrismaUserRepository implements UserRepository {
  async findById(id: string) {
    return prisma.user.findUnique({ where: { id } });
  }
  async save(user: User) {
    return prisma.user.create({ data: user });
  }
}
```

### When to Use
- ✅ Complex business domains
- ✅ Applications requiring high testability
- ✅ Long-lived applications expected to outlast their frameworks
- ✅ When the database or framework might change

### When NOT to Use
- ❌ Simple CRUD applications (massive over-engineering)
- ❌ Prototypes and MVPs
- ❌ Small teams that need to move fast

---

## Hexagonal Architecture (Ports and Adapters)

### What It Is

Similar to Clean Architecture but emphasizes **ports** (interfaces) and **adapters** (implementations). The application core defines ports; adapters connect to the outside world.

```mermaid
graph TB
    subgraph "Driving Adapters (Primary)"
        A[REST API]
        B[GraphQL]
        C[CLI]
    end

    subgraph "Application Core"
        D[Ports<br/>Interfaces]
        E[Use Cases]
        F[Domain Models]
    end

    subgraph "Driven Adapters (Secondary)"
        G[PostgreSQL]
        H[MongoDB]
        I[Email Service]
    end

    A --> D
    B --> D
    C --> D
    D --> E
    E --> F
    E --> D
    D --> G
    D --> H
    D --> I
```

### When to Use
- ✅ Same as Clean Architecture
- ✅ When you need to swap external services (change database, change email provider)
- ✅ Systems with multiple entry points (REST + GraphQL + CLI)

---

## Event-Driven Architecture

### What It Is

Components communicate through events rather than direct calls. Producers emit events; consumers react to them asynchronously.

```mermaid
flowchart LR
    A[Order Service] -->|OrderCreated| B[Message Queue]
    B -->|OrderCreated| C[Payment Service]
    B -->|OrderCreated| D[Inventory Service]
    B -->|OrderCreated| E[Email Service]
    C -->|PaymentProcessed| B
    B -->|PaymentProcessed| A
```

### Example with Node.js

```typescript
import { EventEmitter } from 'events';

const eventBus = new EventEmitter();

// Producer
async function createOrder(orderData: OrderDTO) {
  const order = await OrderService.create(orderData);
  eventBus.emit('order.created', order);  // Fire and forget
  return order;
}

// Consumers (decoupled)
eventBus.on('order.created', async (order) => {
  await PaymentService.processPayment(order);
});

eventBus.on('order.created', async (order) => {
  await EmailService.sendConfirmation(order);
});

eventBus.on('order.created', async (order) => {
  await InventoryService.reserveItems(order);
});
```

### When to Use
- ✅ Systems requiring loose coupling between components
- ✅ Workflows with multiple side effects (order → payment → email → inventory)
- ✅ Real-time applications
- ✅ Microservices communication

### When NOT to Use
- ❌ Simple request-response APIs
- ❌ When you need synchronous, guaranteed ordering
- ❌ Small teams that can't manage the complexity

---

## Decision Matrix

| Pattern | Team Size | Complexity | Scalability | Learning Curve |
|---------|-----------|-----------|-------------|---------------|
| Monolith | 1-5 | Low-Medium | Vertical | Low |
| MVC | 1-10 | Low-Medium | Vertical | Low |
| Clean Architecture | 5-20 | High | Both | High |
| Hexagonal | 5-20 | High | Both | High |
| Microservices | 10+ | Very High | Horizontal | Very High |
| Event-Driven | 5+ | High | Horizontal | High |

```mermaid
flowchart TD
    A[New Project] --> B{Team size?}
    B -->|1-5| C{Complex domain?}
    C -->|No| D[Monolith + MVC]
    C -->|Yes| E[Monolith + Clean Architecture]
    B -->|5-15| F{Need independent deployments?}
    F -->|No| E
    F -->|Yes| G[Modular Monolith → Microservices]
    B -->|15+| H[Microservices]
```

## FAQ

### Should I start with microservices?

**No.** Start with a well-structured monolith. Extract microservices only when you have clear scaling bottlenecks or team coordination problems. This is the path Netflix, Amazon, and Uber followed.

### What's the best architecture for a startup?

**Monolith with clean boundaries.** Use feature-based folder structure with clear interfaces between features. This lets you extract microservices later without a rewrite.

### MVC or Clean Architecture?

**MVC** for simple CRUD apps. **Clean Architecture** when your business logic is complex enough that you want it isolated from frameworks and databases.

## Interview Questions

1. **Compare monolith vs microservices.** — See decision matrix above. Key: monolith is simpler, microservices offer independent scaling and deployment at the cost of operational complexity.

2. **Explain the dependency inversion principle in Clean Architecture.** — High-level modules (business logic) should not depend on low-level modules (database, HTTP). Both should depend on abstractions (interfaces). This makes business logic testable and framework-independent.

3. **What is eventual consistency?** — In distributed systems, data is not immediately consistent across all services after a write. It will become consistent eventually. Event-driven systems often use eventual consistency.

4. **How would you decompose a monolith into microservices?** — Identify bounded contexts (domain-driven design), extract the most independent feature first, ensure each service owns its data, introduce an API gateway, and use events for inter-service communication.

## Checklist

- [ ] Architecture pattern chosen based on team size and complexity
- [ ] Decision documented in ADR (Architecture Decision Record)
- [ ] Clear boundaries between layers/modules
- [ ] Dependencies flow inward (toward business logic)
- [ ] External services accessed through interfaces/adapters
- [ ] Communication patterns defined (sync vs async)

## References

- [Clean Architecture by Robert C. Martin](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [Microservices.io Patterns](https://microservices.io/patterns/)
- [Martin Fowler — Monolith First](https://martinfowler.com/bliki/MonolithFirst.html)
