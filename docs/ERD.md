# SMTS (Stolen Mobile Tracking System) - Entity Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ TRANSACTION : enters
    USER ||--o{ STOLEN_REPORT : reports
    USER ||--o{ ALERT : "assigned to"
    USER ||--o{ AUDIT_LOG : triggers
    SHOP ||--o{ USER : employs
    SHOP ||--o{ TRANSACTION : conducts
    SHOP ||--o{ ALERT : "flagged at"
    DEVICE ||--o{ TRANSACTION : "logged in"
    STOLEN_REPORT ||--o{ ALERT : "triggers hit"
    TRANSACTION ||--o{ ALERT : "triggers hit"

    USER {
        string id PK
        string username UK
        string passwordHash
        string fullName
        string role
        string shopId FK
        boolean isActive
        boolean mustChangePassword
        int failedLoginAttempts
        datetime lockedUntil
        datetime lastLoginAt
        datetime createdAt
    }

    SHOP {
        string id PK
        string shopCode UK
        string shopName
        string ownerName
        string ownerCnicEncrypted
        string phone
        string city
        string area
        string address
        string licenseNo
        string status
        datetime createdAt
    }

    DEVICE {
        string id PK
        string imei1 UK
        string imei2
        string brand
        string model
        string color
        datetime createdAt
    }

    TRANSACTION {
        string id PK
        string deviceId FK
        string shopId FK
        string enteredByUserId FK
        string type
        string personName
        string personCnicEncrypted
        string personCnicHash
        string personPhone
        float price
        string notes
        datetime createdAt
    }

    STOLEN_REPORT {
        string id PK
        string imei1
        string imei2
        string brand
        string model
        string ownerName
        string ownerPhone
        string ownerCnicEncrypted
        string firNumber UK
        string policeStation
        string city
        datetime dateStolen
        string status
        string reportedByUserId FK
        datetime createdAt
        datetime recoveredAt
    }

    ALERT {
        string id PK
        string stolenReportId FK
        string transactionId FK
        string shopId FK
        string severity
        string status
        string assignedToUserId FK
        string policeNotes
        datetime createdAt
        datetime updatedAt
    }

    AUDIT_LOG {
        string id PK
        string userId FK
        string role
        string action
        string entity
        string entityId
        string ipAddress
        string userAgent
        string details
        datetime createdAt
    }
```
