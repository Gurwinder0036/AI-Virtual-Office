# AI Virtual Office

An interactive 3D Virtual Office and multi-agent orchestration platform powered by **Laravel 12**, **Laravel Reverb**, **Redis**, **Python / FastAPI**, **Ollama / OpenAI-compatible LLMs**, and **Three.js**.

## Architecture

- **Backend Control Plane (`backend/`)**: Laravel 12 REST API, Sanctum authentication, role-based access control (`ceo`, `administrator`), MariaDB/MySQL persistence, Redis-backed queues (`orchestration`, `meetings`, `agent-execution`, `default`), and Laravel Reverb WebSockets (`office` private channel).
- **Agent Runtime (`agent-engine/`)**: Python 3 / FastAPI service running async task execution lifecycles, AI Manager planning, QA/Manager reviews, multi-agent meetings, CEO/peer chat, sandboxed tools, and hybrid local/cloud model routing.
- **3D Frontend (`frontend/`)**: Bootstrap 5 + Three.js SPA bundled via `esbuild` into `backend/public/assets/office/` and `backend/resources/views/office.blade.php`.

Detailed design docs live in:
- [docs/architecture.md](docs/architecture.md)
- [docs/database-notes.md](docs/database-notes.md)
- [docs/implementation-contract.md](docs/implementation-contract.md)

## Prerequisites (Windows Local Dev)

- **XAMPP** (PHP at `D:\Xampp\php\php.exe` and MariaDB/MySQL on `127.0.0.1:3306`)
- **Node.js & npm** (`C:\Program Files\nodejs`)
- **Python 3** (used to create `agent-engine/.venv`)
- **Ollama** (`ollama serve` on `127.0.0.1:11434`, default model `llama3.2:3b`)
- Portable Redis and `composer.phar` are included under `infrastructure/`.

## Installation

1. Start MariaDB in XAMPP and ensure the `ai_virtual_office` database and user configured in `backend/.env` exist.
2. Run the Windows installer script:

```powershell
powershell -ExecutionPolicy Bypass -File .\infrastructure\scripts\install.ps1
```

This syncs `INTERNAL_API_TOKEN` and `WORKSPACE_ROOT` across `backend/.env` and `agent-engine/.env`, installs Composer/npm/Python dependencies, runs migrations and seeders, and builds the frontend bundle.

## Running & Stopping

Start all local services (Redis, Laravel API, Reverb WebSocket server, 3 Laravel queue workers, and Python Agent Engine):

```powershell
powershell -ExecutionPolicy Bypass -File .\infrastructure\scripts\start-dev.ps1
```

Endpoints:
- **Office UI / API**: `http://127.0.0.1:8000`
- **Reverb WebSocket**: `ws://127.0.0.1:8080`
- **Agent Engine Docs**: `http://127.0.0.1:8765/docs`

Default local seeded accounts (configurable in `backend/.env`):
- **CEO**: `ceo@example.com` / `CeoLocal!2026`
- **Administrator**: `admin@example.com` / `AdminLocal!2026`

Stop local services:

```powershell
powershell -ExecutionPolicy Bypass -File .\infrastructure\scripts\stop-dev.ps1
```

## Running Tests

```powershell
# Backend (Laravel PHPUnit on SQLite :memory:)
cd backend
D:\Xampp\php\php.exe artisan test

# Agent Engine (Python pytest)
cd agent-engine
.\.venv\Scripts\python.exe -m pytest -q

# Frontend (Node test runner + production bundle)
cd frontend
npm test
npm run build
```
