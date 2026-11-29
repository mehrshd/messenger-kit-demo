# Messenger Kit Showcase

A real-world messaging application built with **[messenger-kit](https://www.npmjs.com/package/messenger-kit)** — demonstrating how a reusable backend toolkit can power a complete messaging experience.

## Overview

Messenger Kit Showcase is a frontend application built to demonstrate the practical capabilities of `messenger-kit`, a custom Node.js and TypeScript package developed to simplify backend integration and accelerate application development.

Rather than rebuilding backend infrastructure and communication logic from scratch, this project uses the package as its backend foundation, allowing the frontend to focus on the user experience and application features.

## Built With

- **React** — Component-based user interface
- **Vite** — Development environment and build tooling
- **TypeScript / JavaScript** — Application development
- **messenger-kit** — Custom backend toolkit
- **React Query** — Server-state management
- **Tailwind CSS** — Styling and UI development

## Project Purpose

This project serves as a practical showcase of `messenger-kit` in a real application environment.

It demonstrates the integration between a frontend application and a reusable backend package, highlighting the benefits of modular architecture, code reusability, and separation of concerns.

## Architecture

The application follows a package-driven architecture:

- **Frontend:** Handles the user interface and client-side interactions.
- **Backend:** Powered by `messenger-kit`.
- **Database:** Managed by the backend infrastructure.
- **Communication:** The frontend communicates with the backend through its API.

## Getting Started

### Prerequisites

- Node.js
- npm
- A configured and running `messenger-kit` backend
- Required database services configured for the backend

### Installation

Clone the repository:

```bash
git clone https://github.com/mehrshd/messenger-kit-showcase.git
cd messenger-kit-demo
```

Install dependencies:

```bash
npm install
```

### Environment Variables

Create a `.env` file in the project root and configure the required environment variables.

Example:

```env
VITE_API_URL=http://localhost:4000
```

Replace the URL with your deployed backend address when running against a production environment.

### Run Development Server

```bash
npm run dev
```

### Initialize Database

```bash
npx messenger-kit migrate
```

### Check Migration Status
```bash
npx messenger-kit migrate:status
```

### run package

```bash
npx messenger-kit
```

## Related Project

**messenger-kit** is the custom backend package powering this application.

- [messenger-kit on npm](https://www.npmjs.com/package/messenger-kit)

## License

This project is currently available for demonstration and development purposes. Licensing details will be added when finalized.
