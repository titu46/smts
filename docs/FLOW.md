# SMTS (Stolen Mobile Tracking System) - System Flow Architecture

```mermaid
sequenceDiagram
    autonumber
    actor Citizen as Citizen / Seller
    actor Shop as Shopkeeper
    participant Client as Frontend (Shop Portal)
    participant Server as Backend API (Express)
    participant DB as Database (Prisma / SQLite)
    participant Socket as Socket.IO Hub
    actor Police as Police Officer (Live Dispatch)

    Police->>Server: 1. Record Stolen Mobile (FIR #, IMEI, Victim details)
    Server->>DB: Save StolenReport (Status: ACTIVE)

    Citizen->>Shop: 2. Brings phone to sell/repair
    Shop->>Client: 3. Enter IMEI, Citizen CNIC, Name, Phone
    Client->>Client: 4. Real-time Luhn Checksum validation (15 digits)
    Client->>Server: 5. POST /api/shop/entries

    Server->>DB: 6. Find or Create Device record
    Server->>DB: 7. Save Transaction (CNIC AES-256-GCM encrypted + Pepper Hash)
    Server->>DB: 8. Query active StolenReport for IMEI1 / IMEI2

    alt Stolen Match Found
        Server->>DB: 9a. Create Alert (Severity: HIGH, Status: NEW)
        Server->>DB: 10a. Log Audit (ALERT_TRIGGERED_STOLEN_MATCH)
        Server->>Socket: 11a. Emit "new-alert" (Room: police-room)
        Socket-->>Police: 12a. Instant Siren + Toast Notification + Counter Increment
    else No Stolen Match
        Server->>DB: 9b. Check Fraud Patterns (Multi-shop sales, rapid selling)
        opt Suspicious Pattern Detected
            Server->>DB: 10b. Create Alert (Severity: SUSPICIOUS)
            Server->>Socket: 11b. Emit "new-alert" to Police
        end
    end

    Server-->>Client: 13. NEUTRAL SUCCESS: {"success": true, "message": "Entry saved successfully"}
    Client-->>Shop: 14. Displays Neutral Receipt Slip (Seller NEVER tipped off)

    Police->>Server: 15. Open Alert Drawer & View Decrypted Citizen CNIC
    Server->>DB: 16. Record Mandatory Audit Log (VIEW_DECRYPTED_CNIC)
    Police->>Server: 17. Update Alert Status to "RECOVERED"
    Server->>DB: 18. Synchronize StolenReport to "RECOVERED" (recoveredAt timestamp)
```
