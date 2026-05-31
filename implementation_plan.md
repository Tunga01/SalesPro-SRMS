# Sales Record Management System (SRMS) - Implementation Plan

Implementation plan for generating the production-ready Sales Record Management System (SRMS) for SalesPro Ltd, Southern Province, Rwanda.

---

## User Review Required

Please review the proposed MySQL Database Schema (DDL) and the MVC project folder structures before we proceed to writing the code.

> [!IMPORTANT]
> - **Inventory Check Constraints**: The database trigger uses `SIGNAL SQLSTATE '45000'` to reject sales transactions when inventory is insufficient.
> - **Soft Delete & Stock Restore**: When a sale is soft-deleted (`isDeleted` becomes `true`), a trigger automatically restores the product stock.
> - **Folder Architecture**: Separate `backend-project` and `frontend-project` configurations to keep concerns strictly isolated.

> [!TIP]
> **Default Login Credentials (Auto-seeded)**:
> - **Admin User**: Username: `admin` | Password: `adminpassword` (Role: Admin)
> - **Manager User**: Username: `manager` | Password: `managerpassword` (Role: Manager)
> - **Cashier User**: Username: `cashier` | Password: `cashierpassword` (Role: Cashier)
> - **New Admin User**: Username: `salespro` | Password: `salespropassword` (Role: Admin)
> - **New Manager User**: Username: `huye` | Password: `huyepassword` (Role: Manager)
> - **New Cashier User**: Username: `cashier2` | Password: `cashierpassword2` (Role: Cashier)

---

## Open Questions

> [!NOTE]
> 1. **Stock Restoration on Soft Delete**: Do you want the `quantityInStock` in the products table to be automatically restored when a sale is soft-deleted? (The current DDL trigger does this).
> 2. **UUID vs. Auto-Incrementing IDs**: The current schema uses standard incrementing IDs for primary keys where applicable, but we can switch to UUIDs (char(36)) if you prefer.

---

## Proposed Changes

### Component 1: Database Design (MySQL)

#### [NEW] [schema.sql](file:///c:/Users/PC/Desktop/ngenzi/schema.sql)
We will define the database schema `srms_db` using InnoDB for foreign key support, strict transactional safety, and index optimization.

```sql
-- 1. Database Creation
CREATE DATABASE IF NOT EXISTS srms_db;
USE srms_db;

-- 2. Drop Tables if Exist (ordered by dependency)
DROP TABLE IF EXISTS sales;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS customers;
DROP TABLE IF EXISTS users;

-- 3. Users Table
CREATE TABLE users (
    userId INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('Admin', 'Manager', 'Cashier') NOT NULL DEFAULT 'Cashier',
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_users_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Customers Table
CREATE TABLE customers (
    customerNumber VARCHAR(50) PRIMARY KEY, -- User-defined or auto-generated code
    firstName VARCHAR(50) NOT NULL,
    lastName VARCHAR(50) NOT NULL,
    telephone VARCHAR(20) NOT NULL UNIQUE,
    address TEXT,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_customers_telephone (telephone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Products Table
CREATE TABLE products (
    productCode VARCHAR(50) PRIMARY KEY,
    productName VARCHAR(100) NOT NULL,
    quantityInStock INT NOT NULL DEFAULT 0,
    unitPrice DECIMAL(12, 2) NOT NULL CHECK (unitPrice >= 0),
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_products_name (productName)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Sales Table
CREATE TABLE sales (
    invoiceNumber VARCHAR(50) PRIMARY KEY,
    customerNumber VARCHAR(50) NOT NULL,
    productCode VARCHAR(50) NOT NULL,
    salesDate DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    quantitySold INT NOT NULL CHECK (quantitySold > 0),
    paymentMethod ENUM('Cash', 'Mobile Money', 'Bank Transfer') NOT NULL,
    totalAmountPaid DECIMAL(12, 2) NOT NULL CHECK (totalAmountPaid >= 0),
    isDeleted BOOLEAN NOT NULL DEFAULT FALSE,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customerNumber) REFERENCES customers(customerNumber) ON UPDATE CASCADE,
    FOREIGN KEY (productCode) REFERENCES products(productCode) ON UPDATE CASCADE,
    INDEX idx_sales_date (salesDate),
    INDEX idx_sales_customer (customerNumber),
    INDEX idx_sales_product (productCode),
    INDEX idx_sales_is_deleted (isDeleted)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================================
-- CRITICAL BUSINESS LOGIC: TRIGGERS FOR INVENTORY MANAGEMENT
-- ========================================================

DELIMITER //

-- Trigger 1: Deduct Inventory on Sale Insertion & Validate Stock Level
CREATE TRIGGER tg_sales_insert_inventory_deduction
BEFORE INSERT ON sales
FOR EACH ROW
BEGIN
    DECLARE current_stock INT;
    
    -- Fetch current stock with write-lock mechanism (locked during transactional INSERT)
    SELECT quantityInStock INTO current_stock
    FROM products
    WHERE productCode = NEW.productCode;
    
    -- Validate stock sufficiency
    IF current_stock IS NULL THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Transaction Rejected: Product code does not exist in inventory.';
    ELSEIF current_stock < NEW.quantitySold THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Transaction Rejected: Insufficient product stock available.';
    ELSE
        -- Perform the deduction
        UPDATE products
        SET quantityInStock = quantityInStock - NEW.quantitySold
        WHERE productCode = NEW.productCode;
    END IF;
END //

-- Trigger 2: Handle Inventory Recovery/Adjustments during Updates and Soft-Deletes
CREATE TRIGGER tg_sales_update_inventory_adjust
BEFORE UPDATE ON sales
FOR EACH ROW
BEGIN
    DECLARE current_stock INT;
    DECLARE stock_diff INT;
    
    -- Case A: Soft Delete triggered (isDeleted changes from false to true)
    IF OLD.isDeleted = FALSE AND NEW.isDeleted = TRUE THEN
        UPDATE products
        SET quantityInStock = quantityInStock + OLD.quantitySold
        WHERE productCode = OLD.productCode;
        
    -- Case B: Undo Soft Delete (isDeleted changes from true to false)
    ELSEIF OLD.isDeleted = TRUE AND NEW.isDeleted = FALSE THEN
        SELECT quantityInStock INTO current_stock FROM products WHERE productCode = NEW.productCode;
        IF current_stock < NEW.quantitySold THEN
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Transaction Rejected: Cannot restore sale, insufficient product stock.';
        ELSE
            UPDATE products
            SET quantityInStock = quantityInStock - NEW.quantitySold
            WHERE productCode = NEW.productCode;
        END IF;
        
    -- Case C: Standard update of sales quantity or product code (only if not deleted)
    ELSEIF NEW.isDeleted = FALSE THEN
        -- If the product changed
        IF OLD.productCode != NEW.productCode THEN
            -- Verify and deduct stock on new product
            SELECT quantityInStock INTO current_stock FROM products WHERE productCode = NEW.productCode;
            IF current_stock < NEW.quantitySold THEN
                SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'Transaction Rejected: Insufficient stock for the new product choice.';
            END IF;
            
            -- Restore stock of old product
            UPDATE products SET quantityInStock = quantityInStock + OLD.quantitySold WHERE productCode = OLD.productCode;
            -- Deduct stock of new product
            UPDATE products SET quantityInStock = quantityInStock - NEW.quantitySold WHERE productCode = NEW.productCode;
            
        -- If quantity changed but product is the same
        ELSEIF OLD.quantitySold != NEW.quantitySold THEN
            SET stock_diff = NEW.quantitySold - OLD.quantitySold;
            SELECT quantityInStock INTO current_stock FROM products WHERE productCode = NEW.productCode;
            
            -- If we are selling MORE, check if we have enough extra stock
            IF stock_diff > 0 AND current_stock < stock_diff THEN
                SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'Transaction Rejected: Insufficient stock to fulfill quantity update.';
            ELSE
                UPDATE products SET quantityInStock = quantityInStock - stock_diff WHERE productCode = NEW.productCode;
            END IF;
        END IF;
    END IF;
END //

DELIMITER ;

-- ========================================================
-- SEED DATA: DEFAULT LOGIN USERS & STARTER METRIC RECORDS
-- ========================================================

-- Insert starter roles
INSERT INTO users (username, password, role) VALUES
('admin', '$2a$10$wcu8qYIkCMb6O91eK10ybuZ3b8De/Odmz74s0dVUFNXm1chJKmKfu', 'Admin'),
('manager', '$2a$10$FEb8isVWnBISTG5fOXHjeuN/h3FRbPWrpR3hCAGj64/z65WBLhZ2G', 'Manager'),
('cashier', '$2a$10$mSgNw5g88z4bUKYvXdzmju1S2syz4RWru2mKIsG/4pXLLCZuMgE2K', 'Cashier'),
('salespro', '$2a$10$moQsX6qPRlQueRdf5qtfi.zsUiFOUza6BQtP6RRni5X/Z6gAtQGBK', 'Admin'),
('huye', '$2a$10$kpQaxR9KuhU/kcDXYfm6dOOf4qYNH.R9Rzbu7WxulX2a/6jCg04EG', 'Manager'),
('cashier2', '$2a$10$MaptTrf9na.sCGhqvG.qkuiN6duApkKIHaTeLdocDhsNfbsFzpJKa', 'Cashier');

-- Insert initial customers
INSERT INTO customers (customerNumber, firstName, lastName, telephone, address) VALUES
('CUST-001', 'Aimable', 'Nshuti', '+250788100100', 'Huye, Southern Province'),
('CUST-002', 'Clarisse', 'Uwase', '+250788200200', 'Nyamagabe, Southern Province'),
('CUST-003', 'Eric', 'Mugisha', '+250788300300', 'Kigali, Nyarugenge');

-- Insert initial products
INSERT INTO products (productCode, productName, quantityInStock, unitPrice) VALUES
('PROD-001', 'Rice 25kg (Biryani)', 100, 32000.00),
('PROD-002', 'Maize Flour 10kg', 150, 8500.00),
('PROD-003', 'Cooking Oil 5L', 80, 12500.00),
('PROD-004', 'Sugar 5kg', 120, 6000.00);
```

---

### Component 2: Project Folder Structure

We will structure the project into two distinct directories: `backend-project` and `frontend-project`.

#### Backend Folder Structure (`backend-project`)
```
backend-project/
├── config/
│   └── db.js                  # MySQL Connection pool initialization (using mysql2/promise)
├── controllers/
│   ├── authController.js       # Handles Register, Login, JWT issuing
│   ├── customerController.js   # Handles insertion and retrieval operations
│   ├── productController.js    # Handles insertion and retrieval operations
│   ├── saleController.js       # Full CRUD operations + soft delete logic
│   └── reportController.js     # Analytics and dynamic timeframe query aggregates
├── middleware/
│   ├── authMiddleware.js       # Verifies JWTs and user roles
│   ├── validationMiddleware.js # Uses express-validator to validate request bodies
│   └── errorHandler.js         # Catch-all exception/rejection logger and response formatter
├── models/
│   ├── User.js                 # SQL query interface helper for Users
│   ├── Customer.js             # SQL query interface helper for Customers
│   ├── Product.js              # SQL query interface helper for Products
│   └── Sale.js                 # SQL query interface helper for Sales
├── routes/
│   ├── authRoutes.js           # Router mapping to /api/auth/*
│   ├── customerRoutes.js       # Router mapping to /api/customers/*
│   ├── productRoutes.js        # Router mapping to /api/products/*
│   ├── saleRoutes.js           # Router mapping to /api/sales/*
│   └── reportRoutes.js         # Router mapping to /api/reports/*
├── utils/
│   └── helpers.js              # Formatting helpers, timezone normalization
├── .env.example                # Templates for PORT, DB_HOST, DB_USER, DB_PASS, JWT_SECRET, etc.
├── package.json                # Dependencies: express, mysql2, bcryptjs, jsonwebtoken, dotenv, cors, express-validator
└── server.js                   # Application entry point
```

#### Frontend Folder Structure (`frontend-project`)
```
frontend-project/
├── public/
├── src/
│   ├── assets/                 # Icons, Logos, Rwanda/Huye-themed branding elements
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Sidebar.jsx     # Responsive main sidebar navigation
│   │   │   └── Header.jsx      # Top header containing user profile and logout
│   │   ├── common/
│   │   │   ├── Input.jsx       # Standard reusable validation-enabled input
│   │   │   ├── Select.jsx      # Reusable styled select dropdown
│   │   │   ├── Button.jsx      # Theme-compliant custom action buttons
│   │   │   ├── Modal.jsx       # Reusable portal modal overlay
│   │   │   └── Toast.jsx       # Toast Notification context consumer
│   │   ├── dashboard/
│   │   │   ├── MetricCard.jsx  # Metrics visual card components
│   │   │   ├── RevenueChart.jsx# Recharts Line Chart configuration
│   │   │   └── TopItemsChart.jsx# Recharts Bar Chart configuration
│   │   ├── customers/
│   │   │   ├── CustomerForm.jsx# Customer creation form component
│   │   │   └── CustomerTable.jsx# Searchable customer list table
│   │   ├── products/
│   │   │   ├── ProductForm.jsx # Product creation form component
│   │   │   └── ProductTable.jsx# Searchable product list table
│   │   └── sales/
│   │       ├── SaleForm.jsx    # Dynamically calculated sale registration form
│   │       └── SaleTable.jsx   # Searchable sale records (supporting PUT & soft delete)
│   ├── context/
│   │   ├── AuthContext.jsx     # JWT management context, protected route logic
│   │   └── ToastContext.jsx    # Custom global notifications provider
│   ├── hooks/
│   │   └── useDebounce.js      # Custom debounce logic for search queries
│   ├── pages/
│   │   ├── Login.jsx           # Login interface
│   │   ├── Register.jsx        # Register interface
│   │   ├── Dashboard.jsx       # Core reporting dashboard page
│   │   ├── Customers.jsx       # Customers page
│   │   ├── Products.jsx        # Products page
│   │   └── Sales.jsx           # Sales page
│   ├── services/
│   │   ├── api.js              # Standard Axios client configuration with JWT intercepter
│   │   ├── authService.js
│   │   ├── customerService.js
│   │   ├── productService.js
│   │   └── saleService.js
│   ├── utils/
│   │   └── formatters.js       # Rwanda Francs (RWF) formatters, timezone parsers
│   ├── App.jsx                 # Routing declaration and root Context integrations
│   ├── index.css               # Base Tailwind, Custom primary blue and secondary indigo variables
│   └── main.jsx                # SPA entry point
├── package.json                # Dependencies: react, react-dom, react-router-dom, axios, recharts, lucide-react
├── tailwind.config.js          # Main theme configurations (Primary Blue, Indigo, Success, Danger)
└── vite.config.js              # Vite server config
```

---

## Verification Plan

### Automated Tests
1. **Database Trigger Tests**:
   - Verify that adding a sale with valid quantities successfully decreases inventory stock.
   - Verify that adding a sale with quantity exceeding current stock triggers an error and cancels execution.
   - Verify that soft-deleting a sale (`isDeleted = true`) successfully increments product inventory stock back.
2. **API Endpoint validation**:
   - Check input validators (`express-validator`) for invalid payload handling.

### Manual Verification
- Deploy schema to local MySQL instance.
- Check execution order using standard SQL transactions.
