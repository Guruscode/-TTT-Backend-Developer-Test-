# Bank API Project Documentation

This document provides a comprehensive overview of the **Bank API** project, including its purpose, architecture, endpoints, setup and installation process, encountered problems, and solutions. The project was developed iteratively through a series of requests and fixes, starting from a basic ExpressJS API in JavaScript and evolving to a TypeScript-based application with Dockerized databases, authentication, authorization, and Swagger documentation.

---

## Project Overview

The **Bank API** is a versioned RESTful API for a banking system built using **ExpressJS (Node.js)** with **TypeScript** for type safety. It supports authentication, authorization, and basic banking operations like fund transfers.

### Key Features

- **API Versioning:** Routes prefixed with `/api/v1/`
- **Authentication:** JWT access tokens (15m) + Redis-stored refresh tokens (7d)
- **Authorization:** Role-based (user/admin)
- **Rate Limiting:** 100 requests per 15 minutes per IP
- **Persistent Storage:** MongoDB for users and accounts
- **Cache/Token Storage:** Redis for refresh tokens
- **Documentation:** Swagger UI at `/api-docs`
- **Security:** bcrypt password hashing, input validation
- **Containerization:** MongoDB & Redis via Docker
- **Project Structure:** Organized into `config/`, `controllers/`, `middleware/`, `models/`, `routes/`, `docs/`

---


## Problems i encountered and Solutions

- MongoDB in Docker:

**Problem**: Decision on which MongoDB to use ;

**Solution**: Added docker-compose.yml with MongoDB service.


- Redis Setup:

**Problem**: redis-cli ping failed (Redis not running).
**Solution**: Added Redis service to docker-compose.yml, updated REDIS_URL in .env.



- Empty Accounts in /transfer/all:

**Problem**: Endpoint returned [] due to no data.

**Solution**: Added seeder in config/database.ts to insert test accounts on init if collection is empty.


- MongoDB Warnings:

**Problem**: rlimits and swappiness warnings in mongosh.

**Solution**: Updated docker-compose.yml with ulimits and vm.swappiness=1 on host.


- Dependency Warnings:

**Problem**: Unmet peer dependency for openapi-types.

**Solution**: Added openapi-types to package.json.

## License

[MIT](https://choosealicense.com/licenses/mit/)