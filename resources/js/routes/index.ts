export function home(): string {
    return "/";
}

export function login(): string {
    return "/login";
}

export function register(): string {
    return "/register";
}

export function logout(): string {
    return "/logout";
}

export function dashboard(): string {
    return "/dashboard";
}

export function craftsmanDashboard(): string {
    return "/craftsman/dashboard";
}

export function craftsmanDashboardAnalytics(): string {
    return "/craftsman/dashboard/analytics";
}

export function craftsmanDashboardEarnings(): string {
    return "/craftsman/dashboard/earnings";
}

export function adminUsersIndex(): string {
    return "/admin/users";
}

export function craftsmanProductsIndex(): string {
    return "/craftsman/products";
}

export function craftsmanProductsCreate(): string {
    return "/craftsman/products/create";
}

export function craftsmanProductsShow(productId: number | string): string {
    return `/craftsman/products/${productId}`;
}

export function craftsmanProductsEdit(productId: number | string): string {
    return `/craftsman/products/${productId}/edit`;
}

export function craftsmanProductsToggleAvailability(
    productId: number | string,
): string {
    return `/craftsman/products/${productId}/toggle-availability`;
}

export function craftsmanServicesIndex(): string {
    return "/craftsman/services";
}

export function craftsmanServicesCreate(): string {
    return "/craftsman/services/create";
}

export function craftsmanServicesShow(serviceId: number | string): string {
    return `/craftsman/services/${serviceId}`;
}

export function craftsmanServicesEdit(serviceId: number | string): string {
    return `/craftsman/services/${serviceId}/edit`;
}

export function craftsmanServicesToggleAvailability(
    serviceId: number | string,
): string {
    return `/craftsman/services/${serviceId}/toggle-availability`;
}

export function craftsmanOrdersIndex(): string {
    return "/craftsman/orders";
}

export function craftsmanOrdersShow(orderId: number | string): string {
    return `/craftsman/orders/${orderId}`;
}

export function craftsmanOrdersUpdateStatus(orderId: number | string): string {
    return `/craftsman/orders/${orderId}/status`;
}

export function craftsmanReviewsIndex(): string {
    return "/craftsman/reviews";
}

export function craftsmanReviewsShow(reviewId: number | string): string {
    return `/craftsman/reviews/${reviewId}`;
}

export function craftsmanReviewsReply(reviewId: number | string): string {
    return `/craftsman/reviews/${reviewId}/reply`;
}

export function craftsmanSubscriptionIndex(): string {
    return "/craftsman/subscription";
}

export function craftsmanSubscriptionRenew(): string {
    return "/craftsman/subscription/renew";
}

export function craftsmanSettingsProfile(): string {
    return "/craftsman/settings/profile";
}

export function craftsmanSettingsStore(): string {
    return "/craftsman/settings/store";
}

export function craftsmanSettingsShipping(): string {
    return "/craftsman/settings/shipping";
}

export function frontCraftsmenIndex(): string {
    return "/craftsmen";
}

export function frontCraftsmanShow(storeId: number | string): string {
    return `/craftsmen/${storeId}`;
}

export function frontAbout(): string {
    return "/about";
}

export function frontFaq(): string {
    return "/faq";
}

export function frontPrivacy(): string {
    return "/privacy";
}

export function frontTerms(): string {
    return "/terms";
}

export function frontCart(): string {
    return "/cart";
}

export function frontCartStoreItem(): string {
    return "/cart/items";
}

export function frontCartUpdateItem(itemKey: string): string {
    return `/cart/items/${itemKey}`;
}

export function frontCartDestroyItem(itemKey: string): string {
    return `/cart/items/${itemKey}`;
}

export function frontCartCheckout(): string {
    return "/checkout";
}

export function frontCartPlaceOrder(): string {
    return "/checkout";
}

export function frontCustomerOrdersIndex(): string {
    return "/orders";
}

export function frontCustomerOrdersShow(orderId: number | string): string {
    return `/orders/${orderId}`;
}
