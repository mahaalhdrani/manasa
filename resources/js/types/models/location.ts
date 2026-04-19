export interface CountryOption {
    id: number;
    name: string;
}

export interface GovernorateOption {
    id: number;
    country_id: number;
    name: string;
}

export interface CityOption {
    id: number;
    governorate_id: number;
    name: string;
}
