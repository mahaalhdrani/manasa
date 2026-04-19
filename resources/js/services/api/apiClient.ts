export type QueryParamValue =
    | string
    | number
    | boolean
    | null
    | undefined;

function buildQueryString(
    params?: Record<string, QueryParamValue>,
): string {
    const searchParams = new URLSearchParams();

    Object.entries(params ?? {}).forEach(([key, value]) => {
        if (value === null || value === undefined || value === "") {
            return;
        }

        searchParams.set(key, String(value));
    });

    const queryString = searchParams.toString();

    return queryString !== "" ? `?${queryString}` : "";
}

export async function getJson<T>(
    endpoint: string,
    params?: Record<string, QueryParamValue>,
): Promise<T> {
    const response = await fetch(`${endpoint}${buildQueryString(params)}`, {
        credentials: "same-origin",
        headers: {
            Accept: "application/json",
            "X-Requested-With": "XMLHttpRequest",
        },
    });

    if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
    }

    return (await response.json()) as T;
}
