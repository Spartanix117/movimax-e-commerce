export type Category = {
  id: string
  slug: string
  name: string
  comingSoon?: boolean
}

export type Product = {
    id: string
    name: string
    slug: string
    description: string
    spec: string
    priceCents: number
    stock: number
    categoryId: string
    isActive?: boolean
    imageUrl?: string
    // Set to a vendedor's uid when they created it from their own
    // /admin/productos (they only ever see/manage their own products from
    // there). Absent for the general catalog an admin manages — admin sees
    // and can edit everything either way.
    ownerId?: string
}

export type ProductWithCategory = Product & { category: Category }

export type OrderItem = {
    productId: string
    name: string
    priceCents: number
    quantity: number
    // Snapshot of the product's Product.ownerId at the moment of purchase —
    // lets a vendedor see which of their own products were sold without
    // ever exposing another vendedor's items or the customer's info (see
    // GET /api/admin/orders). Absent for general-catalog (admin-owned)
    // products, same as Product.ownerId itself.
    ownerId?: string
}

// Only set once status is "paid" — an order that hasn't been paid for yet
// has nothing to prepare or ship.
export type FulfillmentStatus = "preparando" | "enviado" | "entregado"

export type Order = {
    id: string
    status: "pending" | "paid" | "failed"
    provider: string
    totalCents: number
    items: OrderItem[]
    paymentMethod?: string
    fulfillmentStatus?: FulfillmentStatus
    trackingCarrier?: string
    trackingNumber?: string
    // Only set when the customer was signed in at checkout — a guest
    // checkout order has no userId, and stays reachable only by its id
    // (see /api/orders/[id]/track).
    userId?: string
}

// Saved shipping address — lives at users/{uid}/addresses/{id}, so it's
// always scoped by the owner's own uid and never reachable by anyone else.
export type Address = {
    id: string
    label: string
    fullName: string
    phone: string
    street: string
    city: string
    state: string
    zip: string
    isDefault: boolean
}

// "vendedor" manages only their own products (see Product.ownerId) and can
// see which of those were sold, read-only — Movimax ships everything
// centrally, so shipping/tracking and creating other accounts stay
// admin-only. "cliente" is the self-serve signup role everyone gets by
// default.
export type UserRole = "admin" | "vendedor" | "cliente"

export type AppUser = {
    uid: string
    email: string
    name?: string
    role: UserRole
}