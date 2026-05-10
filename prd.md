# Product Requirements Document (PRD)
## Electronic Manufacturer Inventory Management System

**Project Name:** SmartStock IMS (Inventory Management System)  
**Client:** Electronic Manufacturing Company  
**Agency:** DevNexus Agency  
**Developer:** Satish  
**Date:** May 9, 2026  
**Version:** 1.0

---

## 📋 Executive Summary

A comprehensive web-based inventory management system designed for an electronic manufacturing company to replace Excel-based inventory tracking. The system will handle stock tracking, purchase orders, supplier management, and multi-user access with role-based permissions.

---

## 🎯 Project Objectives

### Primary Goals
1. Replace manual Excel-based inventory tracking
2. Real-time stock level monitoring
3. Automated purchase order generation
4. Supplier relationship management
5. Multi-user access with role-based controls
6. Reduce stock-outs and overstocking
7. Generate detailed reports and analytics

### Success Metrics
- 80% reduction in inventory tracking time
- 100% real-time stock accuracy
- Zero manual data entry errors
- Complete audit trail for all transactions

---

## 👥 User Personas

### 1. Admin/Owner
- **Needs:** Complete system control, financial reports, analytics
- **Permissions:** Full access to all modules
- **Key Actions:** User management, system configuration, reports

### 2. Warehouse Manager
- **Needs:** Stock updates, inventory audits, stock transfers
- **Permissions:** Stock management, view reports
- **Key Actions:** Add/update stock, generate stock reports

### 3. Purchase Manager
- **Needs:** Purchase order creation, supplier management
- **Permissions:** PO creation, supplier CRUD, approve orders
- **Key Actions:** Create POs, manage suppliers, track orders

### 4. Staff/Operator
- **Needs:** View stock, update stock movements
- **Permissions:** Limited view, basic stock updates
- **Key Actions:** Stock in/out entries, view product info

---

## 🎨 Core Features & Modules

### Module 1: Dashboard (Home)
**Priority:** HIGH | **Phase:** 1

#### Features:
- Real-time inventory overview
- Low stock alerts (visual indicators)
- Recent transactions log
- Quick stats cards:
  - Total Products
  - Total Stock Value
  - Low Stock Items
  - Pending Purchase Orders
  - Out of Stock Items
- Quick action buttons (Add Product, Create PO, Stock In/Out)

---

### Module 2: Product Management
**Priority:** HIGH | **Phase:** 1

#### Features:
**Product Master:**
- Product ID (auto-generated: PROD-XXXX)
- Product Name
- Category/Sub-category
- Description
- Unit of Measurement (pieces, kg, meters, etc.)
- SKU/Part Number
- Barcode/QR Code (optional)
- Minimum Stock Level (reorder point)
- Maximum Stock Level
- Current Stock Quantity
- Unit Price (purchase)
- Selling Price (if applicable)
- Supplier (primary supplier reference)
- Location/Bin (warehouse location)
- Product Image (optional)
- Status (Active/Inactive)
- Created Date, Last Updated

**Actions:**
- Add New Product
- Edit Product Details
- Delete Product (soft delete)
- Import Products (CSV/Excel upload)
- Export Products (CSV/Excel/PDF)
- Search & Filter (by category, supplier, stock status)
- Bulk Update Products

**Validations:**
- Unique Product ID
- Required fields: Name, Category, Unit, Min Stock
- Price validations (non-negative)

---

### Module 3: Stock Management
**Priority:** HIGH | **Phase:** 1

#### Features:
**Stock Transactions:**
1. **Stock In (Receiving):**
   - Transaction ID (auto: TXN-IN-XXXX)
   - Product selection
   - Quantity received
   - Supplier reference
   - Purchase Order reference (optional)
   - Invoice Number
   - Date of receipt
   - Notes/Remarks
   - User who entered

2. **Stock Out (Dispatch/Usage):**
   - Transaction ID (auto: TXN-OUT-XXXX)
   - Product selection
   - Quantity dispatched
   - Reason (Sale, Production, Wastage, Return)
   - Destination/Customer (if applicable)
   - Date of dispatch
   - Notes/Remarks
   - User who entered

3. **Stock Adjustment:**
   - For corrections/audits
   - Increase/Decrease quantity
   - Reason for adjustment
   - Approval workflow (requires manager approval)

4. **Stock Transfer:**
   - Between warehouse locations
   - From location → To location
   - Product + Quantity

**Real-time Features:**
- Auto-update product stock levels
- Transaction history log
- Low stock alerts (when stock < minimum level)
- Out-of-stock notifications

**Stock Audit:**
- Physical count vs System count
- Variance report
- Adjustment entries

---

### Module 4: Purchase Order Management
**Priority:** HIGH | **Phase:** 2

#### Features:
**Create Purchase Order:**
- PO Number (auto: PO-XXXX)
- Supplier selection
- PO Date
- Expected Delivery Date
- Products table:
  - Product Name
  - Quantity Ordered
  - Unit Price
  - Total Price
  - Tax (GST %)
- Sub Total
- Tax Amount
- Total Amount
- Terms & Conditions
- Notes/Special Instructions
- Status: Draft → Sent → Approved → Received → Completed

**PO Workflow:**
1. Draft → Save as draft
2. Send to Supplier → Email/PDF
3. Receive Goods → Convert to Stock In
4. Complete → Close PO

**Actions:**
- Create PO
- Edit PO (only in Draft status)
- Send PO (Email/Download PDF)
- Receive Against PO (partial/full receiving)
- Cancel PO
- Duplicate PO
- View PO History

**Automatic Features:**
- Auto-create PO when stock < minimum level (optional)
- Suggested order quantity = (Max Stock - Current Stock)

---

### Module 5: Supplier Management
**Priority:** MEDIUM | **Phase:** 2

#### Features:
**Supplier Master:**
- Supplier ID (auto: SUP-XXXX)
- Supplier Name
- Contact Person
- Email
- Phone Number
- Address (full address with GST state)
- GST Number
- PAN Number (optional)
- Payment Terms (Net 30, Net 60, etc.)
- Credit Limit
- Status (Active/Inactive)
- Rating (1-5 stars)
- Notes

**Supplier Analytics:**
- Total Purchase Value
- Total Orders Placed
- Average Delivery Time
- On-Time Delivery Rate
- Products Supplied (list)

**Actions:**
- Add Supplier
- Edit Supplier
- Deactivate Supplier
- View Purchase History
- Export Supplier List

---

### Module 6: Reports & Analytics
**Priority:** MEDIUM | **Phase:** 2

#### Reports:
1. **Stock Summary Report:**
   - All products with current stock
   - Filter by category, supplier, location
   - Export to Excel/PDF

2. **Low Stock Report:**
   - Products below minimum level
   - Suggested reorder quantities

3. **Stock Valuation Report:**
   - Total inventory value
   - Category-wise breakdown
   - Value by supplier

4. **Transaction History Report:**
   - Date range filter
   - Stock In/Out/Adjustment
   - User-wise activity

5. **Purchase Order Report:**
   - All POs with status
   - Pending POs
   - Completed POs
   - Date range filter
   - Supplier-wise PO summary

6. **Supplier Performance Report:**
   - On-time delivery percentage
   - Total purchase value
   - Quality rating

7. **Movement Analysis:**
   - Fast-moving products
   - Slow-moving products
   - Dead stock (no movement in 90+ days)

8. **ABC Analysis:**
   - A Category: High value products
   - B Category: Medium value
   - C Category: Low value

**Export Options:**
- PDF (formatted reports)
- Excel (raw data)
- CSV

---

### Module 7: User Management & Permissions
**Priority:** MEDIUM | **Phase:** 2

#### Features:
**User Roles:**
1. **Admin** - Full access
2. **Warehouse Manager** - Product & Stock management
3. **Purchase Manager** - PO & Supplier management
4. **Staff** - View only + basic stock updates

**User CRUD:**
- Add User (Name, Email, Role, Password)
- Edit User
- Deactivate User
- Reset Password

**Permissions Matrix:**
| Feature | Admin | Warehouse Mgr | Purchase Mgr | Staff |
|---------|-------|---------------|--------------|-------|
| Dashboard | ✅ | ✅ | ✅ | ✅ |
| Add/Edit Products | ✅ | ✅ | ❌ | ❌ |
| Stock In/Out | ✅ | ✅ | ❌ | ✅ (view only) |
| Stock Adjustment | ✅ | ✅ (with approval) | ❌ | ❌ |
| Create PO | ✅ | ❌ | ✅ | ❌ |
| Manage Suppliers | ✅ | ❌ | ✅ | ❌ |
| View Reports | ✅ | ✅ | ✅ | ❌ |
| User Management | ✅ | ❌ | ❌ | ❌ |

**Activity Log:**
- Track all user actions
- Timestamp, user, action, changes made

---

### Module 8: Notifications & Alerts
**Priority:** LOW | **Phase:** 3

#### Features:
- Low Stock Alerts (in-app + email)
- Out of Stock Alerts
- New PO Created
- PO Received
- Stock Adjustment Approval Required
- System notifications (upcoming maintenance, etc.)

**Notification Preferences:**
- User can enable/disable specific alerts
- Email notifications on/off

---

## 💻 Technical Architecture

### Frontend Stack:
- **Framework:** React.js 18+
- **Routing:** React Router v6
- **State Management:** React Context API / Zustand
- **UI Library:** Tailwind CSS + shadcn/ui components
- **Forms:** React Hook Form + Zod validation
- **Tables:** TanStack Table (for complex data grids)
- **Charts:** Recharts (for analytics)
- **PDF Generation:** react-pdf / jsPDF
- **Excel Export:** xlsx library
- **Icons:** Lucide React

### Backend Stack:
- **Database:** Supabase (PostgreSQL)
- **Authentication:** Supabase Auth (Email/Password)
- **Real-time:** Supabase Realtime subscriptions
- **Storage:** Supabase Storage (for images, PDFs)
- **API:** Supabase REST API / RPC functions

### Hosting & Deployment:
- **Frontend:** Vercel / Netlify
- **Database:** Supabase Cloud (Free tier → Pro tier)
- **Domain:** Client's domain (or devnexusagency subdomain)
- **SSL:** Auto SSL certificate

---

## 🗄️ Database Schema

### Tables:

#### 1. users
```sql
- id (uuid, PK)
- email (text, unique)
- full_name (text)
- role (enum: admin, warehouse_manager, purchase_manager, staff)
- status (enum: active, inactive)
- created_at (timestamp)
- updated_at (timestamp)
```

#### 2. products
```sql
- id (uuid, PK)
- product_id (text, unique, auto: PROD-XXXX)
- name (text)
- category (text)
- sub_category (text, nullable)
- description (text, nullable)
- sku (text, unique, nullable)
- barcode (text, unique, nullable)
- unit (text: pieces, kg, meters, etc.)
- min_stock_level (numeric)
- max_stock_level (numeric)
- current_stock (numeric, default: 0)
- unit_price (numeric)
- selling_price (numeric, nullable)
- primary_supplier_id (uuid, FK → suppliers)
- location (text, nullable)
- image_url (text, nullable)
- status (enum: active, inactive)
- created_by (uuid, FK → users)
- created_at (timestamp)
- updated_at (timestamp)
```

#### 3. stock_transactions
```sql
- id (uuid, PK)
- transaction_id (text, unique, auto: TXN-IN/OUT-XXXX)
- product_id (uuid, FK → products)
- transaction_type (enum: stock_in, stock_out, adjustment, transfer)
- quantity (numeric)
- previous_stock (numeric)
- new_stock (numeric)
- supplier_id (uuid, FK → suppliers, nullable)
- purchase_order_id (uuid, FK → purchase_orders, nullable)
- invoice_number (text, nullable)
- reason (text: sale, production, wastage, return, etc.)
- destination (text, nullable)
- notes (text, nullable)
- created_by (uuid, FK → users)
- approved_by (uuid, FK → users, nullable)
- created_at (timestamp)
```

#### 4. purchase_orders
```sql
- id (uuid, PK)
- po_number (text, unique, auto: PO-XXXX)
- supplier_id (uuid, FK → suppliers)
- po_date (date)
- expected_delivery_date (date)
- status (enum: draft, sent, approved, received, completed, cancelled)
- sub_total (numeric)
- tax_amount (numeric)
- total_amount (numeric)
- terms_conditions (text, nullable)
- notes (text, nullable)
- created_by (uuid, FK → users)
- created_at (timestamp)
- updated_at (timestamp)
```

#### 5. purchase_order_items
```sql
- id (uuid, PK)
- purchase_order_id (uuid, FK → purchase_orders)
- product_id (uuid, FK → products)
- quantity_ordered (numeric)
- quantity_received (numeric, default: 0)
- unit_price (numeric)
- tax_percent (numeric)
- total_price (numeric)
```

#### 6. suppliers
```sql
- id (uuid, PK)
- supplier_id (text, unique, auto: SUP-XXXX)
- name (text)
- contact_person (text)
- email (text)
- phone (text)
- address (text)
- gst_number (text, unique, nullable)
- pan_number (text, nullable)
- payment_terms (text)
- credit_limit (numeric, nullable)
- rating (numeric, 1-5, nullable)
- status (enum: active, inactive)
- notes (text, nullable)
- created_at (timestamp)
- updated_at (timestamp)
```

#### 7. activity_logs
```sql
- id (uuid, PK)
- user_id (uuid, FK → users)
- action (text: created_product, updated_stock, etc.)
- entity_type (text: product, purchase_order, etc.)
- entity_id (uuid)
- changes (jsonb, nullable)
- ip_address (text, nullable)
- created_at (timestamp)
```

### Row Level Security (RLS) Policies:
- Users can only see data based on their role
- Staff can only view, not modify
- Warehouse Manager can manage products/stock
- Purchase Manager can manage POs/Suppliers
- Admin has full access

---

## 🎨 UI/UX Design

### Design System:
**Color Palette:**
- Primary: Navy Blue (#1E3A8A) - professional, trust
- Secondary: Amber (#F59E0B) - alerts, warnings
- Success: Green (#10B981) - stock in, completed
- Danger: Red (#EF4444) - low stock, errors
- Background: White (#FFFFFF) / Light Gray (#F9FAFB)
- Text: Dark Gray (#1F2937)

**Typography:**
- Font: Inter (modern, clean)
- Headers: Bold, 24-32px
- Body: Regular, 14-16px
- Small text: 12-14px

**Layout:**
- Sidebar Navigation (collapsible)
- Top Header (user profile, notifications)
- Main Content Area
- Responsive Design (mobile-friendly)

### Key Pages Wireframe:

**1. Dashboard:**
```
+------------------+
| Stats Cards (4)  |
+------------------+
| Low Stock Alert  |
| Recent Activity  |
+------------------+
```

**2. Products List:**
```
+------------------------+
| Search | Filter | Add  |
+------------------------+
| Product Table          |
| Pagination             |
+------------------------+
```

**3. Stock Transaction Form:**
```
+------------------------+
| Type: Stock In/Out     |
| Product: Dropdown      |
| Quantity: Input        |
| Notes: Textarea        |
| Submit Button          |
+------------------------+
```

---

## 🔐 Security & Access Control

### Authentication:
- Email/Password login
- Session management (Supabase Auth)
- Auto logout after inactivity (30 min)
- Password reset via email

### Authorization:
- Role-based access control (RBAC)
- Row-level security (RLS) in Supabase
- API endpoints protected

### Data Security:
- HTTPS only
- Input validation (all forms)
- SQL injection prevention (parameterized queries)
- XSS protection
- CSRF protection

### Backup & Recovery:
- Daily automated backups (Supabase)
- Point-in-time recovery
- Data export functionality

---

## 📱 Additional Features (Optional Add-ons)

### Phase 3 Enhancements:
1. **Barcode Scanner Integration:**
   - Use phone camera to scan barcodes
   - Quick product lookup
   - Fast stock in/out entry
   - **Cost:** +₹15,000

2. **Advanced Analytics Dashboard:**
   - Interactive charts
   - Trend analysis
   - Forecasting
   - Custom date ranges
   - **Cost:** +₹10,000

3. **Mobile App (React Native):**
   - Android/iOS apps
   - Offline mode
   - Push notifications
   - **Cost:** +₹30,000

4. **Email/SMS Notifications:**
   - Low stock alerts via SMS
   - PO status via email
   - WhatsApp integration
   - **Cost:** +₹8,000

5. **Multi-warehouse Support:**
   - Multiple locations
   - Inter-warehouse transfers
   - Location-wise reporting
   - **Cost:** +₹20,000

---

## 📅 Project Timeline & Milestones

### Phase 1: Core System (4 weeks)
**Week 1-2:**
- Database design & setup
- Authentication & user management
- Product management module
- Basic UI components

**Week 3-4:**
- Stock management module
- Dashboard with stats
- Transaction history
- Basic reports
- Testing & bug fixes

**Deliverables:**
✅ Product CRUD
✅ Stock In/Out
✅ Dashboard
✅ Basic reports
✅ User roles

---

### Phase 2: Advanced Features (3 weeks)
**Week 5-6:**
- Purchase Order module
- Supplier management
- PO workflow
- Advanced reports

**Week 7:**
- Notifications system
- Export functionality (Excel/PDF)
- Audit logs
- Testing & refinement

**Deliverables:**
✅ Complete PO system
✅ Supplier management
✅ All reports
✅ Export features

---

### Phase 3: Polish & Launch (1 week)
**Week 8:**
- Final testing
- Performance optimization
- User training
- Documentation
- Deployment to production
- Post-launch support (1 month free)

**Deliverables:**
✅ Production-ready system
✅ User manual
✅ Training session
✅ 1-month support

**Total Timeline: 8 weeks (2 months)**

---

## 💰 Pricing Breakdown

### Base Package: ₹1,00,000

**Included:**
- Phase 1 & 2 features (all core modules)
- Multi-user access (up to 10 users)
- Responsive web app
- 1-month post-launch support
- Basic training (2 hours)
- User documentation

**Payment Terms:**
- 40% (₹40,000) - Advance (Project Start)
- 40% (₹40,000) - Phase 1 Delivery (Week 4)
- 20% (₹20,000) - Final Delivery (Week 8)

### Add-ons (Optional):
- Barcode Scanner: +₹15,000
- Advanced Analytics: +₹10,000
- Mobile App: +₹30,000
- Email/SMS Alerts: +₹8,000
- Multi-warehouse: +₹20,000

### Annual Maintenance (Post-launch):
**₹12,000/year** (₹1,000/month)
- Includes:
  - Bug fixes
  - Security updates
  - Server maintenance
  - Priority support
  - Minor feature updates

---

## 🎓 Training & Documentation

### User Training:
- 2-hour live training session (all staff)
- Screen-recorded video tutorials
- Written user manual (PDF)
- FAQs document

### Technical Documentation:
- System architecture
- Database schema
- API documentation (for future integrations)
- Deployment guide

---

## 🚀 Deployment & Hosting

### Infrastructure:
- **Frontend:** Vercel (Free tier → Pro if needed)
- **Database:** Supabase (Free tier → Pro $25/month)
- **Domain:** Client-provided or devnexusagency.in subdomain
- **SSL:** Auto (included)

### Estimated Monthly Costs:
- Supabase Pro: $25 (~₹2,100)
- Vercel: Free (or $20 if needed)
- **Total:** ~₹2,100 - ₹3,700/month

### Client Options:
1. DevNexus handles hosting (₹4,000/month including maintenance)
2. Client handles hosting (we provide setup support)

---

## ✅ Testing & Quality Assurance

### Testing Types:
1. **Unit Testing:**
   - Component testing
   - Function testing
   
2. **Integration Testing:**
   - API integration
   - Database operations

3. **User Acceptance Testing (UAT):**
   - Client testing before final delivery
   - Feedback & refinement

4. **Performance Testing:**
   - Load testing (100+ products, 1000+ transactions)
   - Speed optimization

### Quality Checklist:
- ✅ All CRUD operations working
- ✅ Real-time stock updates
- ✅ Role-based access working
- ✅ Reports generating correctly
- ✅ Export functions working
- ✅ Mobile responsive
- ✅ No security vulnerabilities
- ✅ Cross-browser compatibility

---

## 🎯 Success Criteria

### Functional Success:
- All modules working as per requirements
- Zero critical bugs
- User roles & permissions functioning correctly
- Reports accurate and exportable
- Real-time stock updates

### Performance Success:
- Page load time < 2 seconds
- Search results < 1 second
- Report generation < 5 seconds
- 99.9% uptime

### User Success:
- Client team trained successfully
- Positive user feedback
- Smooth migration from Excel
- Time savings achieved

---

## 📞 Support & Maintenance

### Post-Launch Support (1 month FREE):
- Bug fixes (critical & high priority)
- User support (email/WhatsApp)
- Minor adjustments

### Ongoing Maintenance (₹12,000/year):
- Monthly security updates
- Bug fixes (all priorities)
- Performance monitoring
- Database optimization
- Priority support (24-hour response)
- Quarterly feature updates (minor)

---

## 🤝 Terms & Conditions

1. **Payment:**
   - Advance non-refundable after project start
   - Milestone payments due within 7 days of delivery
   - No work proceeds without cleared payments

2. **Scope Changes:**
   - Additional features quoted separately
   - Change requests may affect timeline & cost

3. **Data Ownership:**
   - Client owns all data
   - DevNexus retains code ownership (source code transfer: +₹20,000)

4. **Support:**
   - Free support: 1 month post-launch
   - Extended support: Annual contract

5. **Hosting:**
   - Client responsible for hosting costs (unless managed by DevNexus)

6. **Confidentiality:**
   - Both parties maintain confidentiality
   - NDA available if required

---

## 📧 Contact & Next Steps

**DevNexus Agency**
- **Developer:** Satish
- **Email:** contact@devnexusagency.in
- **Phone:** [Your Phone]
- **Website:** www.devnexusagency.in

### Next Steps:
1. ✅ Review this PRD
2. ✅ Schedule kick-off meeting
3. ✅ Sign agreement & advance payment
4. ✅ Project starts Week 1
5. ✅ Weekly progress updates

---

## 📎 Appendix

### A. Competitor Analysis:
| Feature | Excel (Current) | Tally | Zoho Inventory | SmartStock IMS |
|---------|-----------------|-------|----------------|----------------|
| Real-time Updates | ❌ | ✅ | ✅ | ✅ |
| Multi-user | ❌ | Limited | ✅ | ✅ |
| Cloud Access | ❌ | ❌ | ✅ | ✅ |
| Custom Reports | ❌ | ✅ | ✅ | ✅ |
| Cost | Free | ₹54k/year | ₹1,500/month | ₹1,00,000 one-time |
| Industry-specific | ❌ | ❌ | ❌ | ✅ Electronics |

### B. Technology Justification:
**Why React + Supabase?**
- Fast development (2 months vs 4 months traditional)
- Real-time capabilities (instant stock updates)
- Scalable (handles 10,000+ products easily)
- Secure (enterprise-grade security)
- Cost-effective (no expensive servers)
- Modern UI (better user experience)

### C. Risk Assessment:
| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Scope creep | Medium | High | Clear PRD, change request process |
| Timeline delays | Low | Medium | Buffer time, weekly check-ins |
| Data migration issues | Medium | Medium | Thorough testing, backup plans |
| User adoption | Low | High | Training, support, easy UI |

---

**End of PRD**

---

**Document Version:** 1.0  
**Last Updated:** May 9, 2026  
**Prepared By:** DevNexus Agency - Satish  
**Status:** Draft for Client Review