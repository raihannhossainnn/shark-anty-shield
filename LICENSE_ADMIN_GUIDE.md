# 🦈 Shark Anty — License System Guide

## How It Works

1. **User opens the app** → App shows their **Hardware ID** (unique per device)
2. **User sends Hardware ID to you (admin)**
3. **You generate a license key** using the API endpoint below
4. **User enters the key** in the License Manager modal → Activated!

---

## Admin: Generate a License Key

### API Endpoint
```
POST http://localhost:3000/api/license/generate
```

### Request Body
```json
{
  "adminSecret": "shark-admin-2024",
  "hardwareId": "HWID-A1B2C3D4-E5F6G7",
  "days": 30
}
```

### Available Subscription Plans
| Days | Description |
|------|-------------|
| 1    | 1 Day trial |
| 3    | 3 Days      |
| 7    | 1 Week      |
| 15   | 2 Weeks     |
| 30   | 1 Month     |

### Example Response
```json
{
  "success": true,
  "key": "SHARK-ABCDE-FGHIJ-KLMNO-PQRST",
  "hardwareId": "HWID-A1B2C3D4-E5F6G7",
  "days": 30,
  "expiresAt": "2026-07-27T00:00:00.000Z"
}
```

---

## Change Admin Secret

In your backend `.env` file:
```
ADMIN_SECRET=your-strong-secret-here
```

---

## List All Licenses (Admin)

```
GET http://localhost:3000/api/license/list?adminSecret=shark-admin-2024
```

---

## User Flow

1. Open Shark Anty app
2. Click **Manage License** in the sidebar
3. **Copy the Hardware ID** shown in the modal
4. Send it to admin → receive a license key like `SHARK-XXXXX-XXXXX-XXXXX-XXXXX`
5. Paste the key and click **Activate License**
6. When the license expires, the app shows **"License Expired"** and blocks profile creation

---

## Notes

- License keys are **hardware-bound** — a key generated for one device won't work on another
- Expired licenses show a clear warning in the sidebar and dashboard
- Profile creation, bulk create, and bulk import all require an active license
