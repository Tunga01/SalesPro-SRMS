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
    customerNumber VARCHAR(50) PRIMARY KEY,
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
    
    -- Fetch current stock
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
