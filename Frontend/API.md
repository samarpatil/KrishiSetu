# Web client API

The client calls /api on the same origin. Responses use { success, data } and errors use { success: false, message }. Protected endpoints use Authorization: Bearer TOKEN.

| Action | Endpoint |
| --- | --- |
| Authenticate | POST /auth/register or /auth/login, GET /auth/me |
| Public catalogue | GET /products and /products/:id |
| Farmer inventory | GET /inventory, POST /products, PATCH or DELETE /products/:id |
| Orders | POST /orders with product, quantity, deliveryAddress.address and optional notes |
| Order history | GET /orders/my for buyers, /orders/received for farmers, /platform-orders for admins |
| Change status | PATCH /orders/:id/status with status |
| Demand estimate | GET /forecast?productName=Tomatoes&days=30&unit=kg |
| Matching | GET /matches?productName=Tomatoes&quantity=50&quality=B&unit=kg |
| Role totals | GET /dashboard/farmer, /dashboard/buyer or /dashboard/admin |
| Alerts | GET /notifications, PATCH /notifications/read-all |
| Supplier verification | POST /suppliers, GET /admin/suppliers/pending, PATCH /admin/suppliers/:id/verify |
