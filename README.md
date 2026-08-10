# NexaCRM

Hey there! Welcome to the NexaCRM repository. This is a Role-Based Access Control (RBAC) CRM and Project Management application built as a Full-Stack Developer assessment project. 

The goal here is to demonstrate a production-ready, secure SaaS product rather than just a basic tutorial app. I've focused heavily on backend-enforced security, clean architecture, and a polished user experience.

## What's inside?

The project is split into a monorepo structure:
- **`server/`**: The backend API. Built with Node.js, Express, TypeScript, and MongoDB. It handles authentication, authorization, and all the core business logic.
- **`web/`**: The frontend application. Built with Next.js 14 (App Router), React, TypeScript, and Tailwind CSS for a modern, responsive interface.

## Key Features

- **Backend-enforced RBAC**: Three distinct roles (Admin, Manager, Employee) with strict access controls enforced at the API level (not just hidden on the frontend).
- **Secure Authentication**: JWT access tokens paired with HTTP-only cookie refresh tokens, token rotation, and bcrypt password hashing.
- **Project & Task Management**: Managers can oversee projects and tasks, while employees interact only with what's assigned to them.
- **Audit Logging**: Comprehensive tracking of user actions across the system.
- **Modern UI**: A responsive, premium dashboard built with Tailwind CSS and Next.js.

## Tech Stack Overview

- **Frontend**: Next.js, React, TypeScript, Tailwind CSS, TanStack Query, React Hook Form, Zod.
- **Backend**: Node.js, Express, TypeScript, Mongoose, Zod, JWT.
- **Database**: MongoDB (Local via Docker for dev, Atlas for prod).
- **Tooling**: Docker, Docker Compose, Jest, Supertest, ESLint, Prettier, GitHub Actions (CI).

## Getting Started

*(More detailed instructions will be added as the project nears completion!)*

For now, you'll need Node.js and Docker installed.

1. Clone the repo
2. Set up your `.env` files (check the `.env.example` templates)
3. Run `npm install` in both `server/` and `web/` directories.
4. Fire up the database and services using Docker.

Feel free to poke around the codebase. Security and clean architecture were the main priorities here.
