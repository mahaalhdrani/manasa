import {
    frontLocationCities,
    frontLocationCountries,
    frontLocationGovernorates,
} from "@/routes";
import type { ApiCollectionResponse } from "@/types/api";
import type {
    CityOption,
    CountryOption,
    GovernorateOption,
} from "@/types/models/location";
import { getJson } from "./apiClient";

export async function fetchCountries(): Promise<CountryOption[]> {
    const response = await getJson<ApiCollectionResponse<CountryOption>>(
        frontLocationCountries(),
    );

    return response.data;
}

export async function fetchGovernorates(
    countryId: number | string,
): Promise<GovernorateOption[]> {
    const response = await getJson<ApiCollectionResponse<GovernorateOption>>(
        frontLocationGovernorates(),
        {
            country_id: countryId,
        },
    );

    return response.data;
}

export async function fetchCities(
    governorateId: number | string,
): Promise<CityOption[]> {
    const response = await getJson<ApiCollectionResponse<CityOption>>(
        frontLocationCities(),
        {
            governorate_id: governorateId,
        },
    );

    return response.data;
}
