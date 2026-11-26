IF DB_ID(N'PWBWatchsData') IS NULL
BEGIN
    CREATE DATABASE [PWBWatchsData];
END
GO

USE [PWBWatchsData];
GO

IF OBJECT_ID(N'dbo.products', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.products (
        id INT IDENTITY(1,1) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description NVARCHAR(MAX) NOT NULL,
        price FLOAT NOT NULL,
        image_url VARCHAR(500) NOT NULL
    );
END
GO
