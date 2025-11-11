# Nested Tag Tree – Full Stack Example

Tech stack:

- **Frontend**: React (Vite)
- **Backend**: FastAPI
- **Database**: MySQL (SQLAlchemy ORM, PyMySQL driver)

The backend automatically creates the `tree_hierarchies` table on startup using
SQLAlchemy's `Base.metadata.create_all`.

## 1. Backend – Setup & Run

```bash
cd backend
python -m venv venv
source venv/bin/activate  # on Windows: venv\Scripts\activate
pip install -r requirements.txt

# Run FastAPI server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The backend reads `DATABASE_URL` from the environment. By default, it uses:

```text
mysql+pymysql://cv_ml:pPAFNeIZhaccpCca@192.168.4.74:3306/cv3_ml
```

Make sure that:
- MySQL is running and accessible
- The database `cv3_ml` already exists
- The user `cv_ml` has appropriate permissions

On first startup, FastAPI will call `init_db()` and create the
`tree_hierarchies` table automatically.

## 2. Frontend – Setup & Run

```bash
cd frontend
npm install
npm run dev
```

By default, Vite runs on `http://localhost:5173` and expects the backend at
`http://localhost:8000`.

You can customize the backend URL by creating a `.env` file in the frontend
folder:

```text
VITE_API_BASE=http://localhost:8000
```

## 3. API Overview

- `GET /health` – simple health check
- `GET /trees` – list all saved tree hierarchies
- `POST /trees` – create a new tree hierarchy
- `PUT /trees/{id}` – update an existing tree hierarchy

Payload structure:

```json
{
  "name": "Sample Tree",
  "tree": {
    "name": "root",
    "children": [
      {
        "name": "child1",
        "children": [
          { "name": "child1-child1", "data": "c1-c1 Hello" },
          { "name": "child1-child2", "data": "c1-c2 JS" }
        ]
      },
      { "name": "child2", "data": "c2 World" }
    ]
  }
}
```

Only `name`, `children`, and `data` are stored inside the `tree_json` column.

## 4. Frontend Behavior

- Renders nested **TagView** components for each tree
- Each tag:
  - Can be collapsed / expanded
  - Has editable `data` field (leaf)
  - Has `Add Child` button to create nested tags
  - Allows renaming by clicking on the tag name
- The **Export & Save** button:
  - Cleans the tree to only `{ name, children, data }`
  - Shows the JSON on screen
  - Sends the tree to the backend (POST / PUT)

This project is intentionally kept **simple and readable** while still covering:

- React component-based UI
- FastAPI REST backend
- MySQL persistence with automatic table creation