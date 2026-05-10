# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
┌─────────────────────────────────────────────────────────┐
│                  CREATE PURCHASE ORDER                  │
│                                                  [X]     │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ PO Number: PO-001 (Auto)    PO Date: 10/May/2026       │
│                                                         │
│ Supplier *                  Expected Delivery *         │
│ [pawan          ▼]          [06/May/2026     📅]       │
│                                                         │
│ Contact: 9876543210                                     │
│ Email: pawan@supplier.com                               │
│                                                         │
├─────────────────────────────────────────────────────────┤
│ Order Items                                             │
│                                                         │
│ Product       Qty  Unit Price  Tax%  Amount    Action  │
│ [resistor ▼]  [5]  [₹1.68]    [18%] ₹8.4      [🗑️]    │
│                                                         │
│ [+ Add Item]                                            │
│                                                         │
├─────────────────────────────────────────────────────────┤
│ Payment Terms: [Net 30 Days ▼]                         │
│                                                         │
│ Notes/Remarks:                                          │
│ [____________________________________________]          │
│                                                         │
├─────────────────────────────────────────────────────────┤
│                              Subtotal:      ₹8.40       │
│                              Tax (18%):     ₹1.51       │
│                              Total:         ₹9.91       │
├─────────────────────────────────────────────────────────┤
│                 [Cancel] [Save Draft] [Create PO]       │
└─────────────────────────────────────────────────────────┘