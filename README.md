# Watch Products Catalog Application

A complete full-stack watch catalog application with:

- React frontend
- Flask REST API
- Microsoft SQL Server integration via SQLAlchemy + pyodbc

## Project Structure

```text
backend/   Flask API, SQL Server configuration, and database bootstrap
frontend/  React single-page app built with Vite
```

## Features

- Add watch products with validation
- View all products in a responsive card layout
- Live search using jQuery AJAX
- SQL Server database auto-creation on backend startup
- Automatic `products` table creation

## Backend Setup

1. Make sure SQL Server is running locally and the `sa` login works with this configuration:

   - Server: `.`
   - Database: `PWBWatchsData`
   - User Id: `sa`
   - Password: Set using the `SQLSERVER_PASSWORD` environment variable.
   - TrustServerCertificate: `True`

2. Install an SQL Server ODBC driver if needed:

   - `ODBC Driver 18 for SQL Server`, or
   - `ODBC Driver 17 for SQL Server`

3. Create and activate a virtual environment:

   ```powershell
   cd "C:\Users\WINDOWS\Documents\New project\backend"
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   ```

4. Install Python dependencies:

   ```powershell
   pip install -r requirements.txt
   ```

5. Start the Flask API:

   ```powershell
   python app.py
   ```

The backend runs on `http://127.0.0.1:5000`.

The app will:

- create the `PWBWatchsData` database if it does not exist
- create the `products` table if it does not exist

If you prefer to create the database manually, run `backend/database_setup.sql`.

## Frontend Setup

1. Open a new terminal:

   ```powershell
   cd "C:\Users\WINDOWS\Documents\New project\frontend"
   ```

2. Install frontend dependencies:

   ```powershell
   npm install
   ```

3. Optional: create a `.env` file from `.env.example` if you want to override the API URL:

   ```powershell
   copy .env.example .env
   ```

4. Start the React development server:

   ```powershell
   npm run dev
   ```

The frontend runs on `http://127.0.0.1:5173`.

## API Endpoints

- `POST /products` creates a product
- `GET /products` returns all products
- `GET /products/search?name=ro` returns ordered search results with matching products first

## Notes

- The frontend validates required fields, positive price values, and image URLs.
- The backend repeats validation so invalid data cannot be inserted directly through the API.
- Search uses jQuery AJAX on every keystroke and shows matches before remaining products.
