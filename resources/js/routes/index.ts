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

export function frontCraftsmenIndex(): string {
    return "/craftsmen";
}
