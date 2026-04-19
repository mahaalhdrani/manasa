import { fetchCities, fetchCountries, fetchGovernorates } from "@/services/api/location";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import type {
    CityOption,
    CountryOption,
    GovernorateOption,
} from "@/types/models/location";
import { useEffect, useState } from "react";

interface LocationSelectFieldsProps {
    countryId: string;
    governorateId: string;
    cityId: string;
    onFieldChange: (
        field: "country_id" | "governorate_id" | "city_id",
        value: string,
    ) => void;
    errors?: Partial<
        Record<"country_id" | "governorate_id" | "city_id", string>
    >;
    disabled?: boolean;
}

function FieldError({ message }: { message?: string }) {
    if (!message) {
        return null;
    }

    return <p className="text-xs text-destructive">{message}</p>;
}

export function LocationSelectFields({
    countryId,
    governorateId,
    cityId,
    onFieldChange,
    errors,
    disabled = false,
}: LocationSelectFieldsProps) {
    const [countries, setCountries] = useState<CountryOption[]>([]);
    const [governorates, setGovernorates] = useState<GovernorateOption[]>([]);
    const [cities, setCities] = useState<CityOption[]>([]);
    const [isLoadingCountries, setIsLoadingCountries] = useState(false);
    const [isLoadingGovernorates, setIsLoadingGovernorates] = useState(false);
    const [isLoadingCities, setIsLoadingCities] = useState(false);

    useEffect(() => {
        let isMounted = true;

        setIsLoadingCountries(true);

        void fetchCountries()
            .then((data) => {
                if (!isMounted) {
                    return;
                }

                setCountries(data);
            })
            .catch(() => {
                if (!isMounted) {
                    return;
                }

                setCountries([]);
            })
            .finally(() => {
                if (!isMounted) {
                    return;
                }

                setIsLoadingCountries(false);
            });

        return () => {
            isMounted = false;
        };
    }, []);

    useEffect(() => {
        if (countryId === "") {
            setGovernorates([]);

            return;
        }

        let isMounted = true;

        setIsLoadingGovernorates(true);

        void fetchGovernorates(countryId)
            .then((data) => {
                if (!isMounted) {
                    return;
                }

                setGovernorates(data);
            })
            .catch(() => {
                if (!isMounted) {
                    return;
                }

                setGovernorates([]);
            })
            .finally(() => {
                if (!isMounted) {
                    return;
                }

                setIsLoadingGovernorates(false);
            });

        return () => {
            isMounted = false;
        };
    }, [countryId]);

    useEffect(() => {
        if (governorateId === "") {
            setCities([]);

            return;
        }

        let isMounted = true;

        setIsLoadingCities(true);

        void fetchCities(governorateId)
            .then((data) => {
                if (!isMounted) {
                    return;
                }

                setCities(data);
            })
            .catch(() => {
                if (!isMounted) {
                    return;
                }

                setCities([]);
            })
            .finally(() => {
                if (!isMounted) {
                    return;
                }

                setIsLoadingCities(false);
            });

        return () => {
            isMounted = false;
        };
    }, [governorateId]);

    return (
        <div className="grid gap-4 md:grid-cols-3">
            <label className="space-y-2">
                <span className="text-sm font-medium">الدولة</span>
                <Select
                    value={countryId || undefined}
                    onValueChange={(value) => {
                        onFieldChange("country_id", value);
                        onFieldChange("governorate_id", "");
                        onFieldChange("city_id", "");
                    }}
                    disabled={disabled || isLoadingCountries}
                >
                    <SelectTrigger>
                        <SelectValue
                            placeholder={
                                isLoadingCountries
                                    ? "جارٍ تحميل الدول..."
                                    : "اختر الدولة"
                            }
                        />
                    </SelectTrigger>
                    <SelectContent>
                        {countries.map((country) => (
                            <SelectItem
                                key={country.id}
                                value={String(country.id)}
                            >
                                {country.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <FieldError message={errors?.country_id} />
            </label>

            <label className="space-y-2">
                <span className="text-sm font-medium">المحافظة / المنطقة</span>
                <Select
                    value={governorateId || undefined}
                    onValueChange={(value) => {
                        onFieldChange("governorate_id", value);
                        onFieldChange("city_id", "");
                    }}
                    disabled={
                        disabled || countryId === "" || isLoadingGovernorates
                    }
                >
                    <SelectTrigger>
                        <SelectValue
                            placeholder={
                                countryId === ""
                                    ? "اختر الدولة أولًا"
                                    : isLoadingGovernorates
                                      ? "جارٍ تحميل المحافظات..."
                                      : "اختر المحافظة"
                            }
                        />
                    </SelectTrigger>
                    <SelectContent>
                        {governorates.map((governorate) => (
                            <SelectItem
                                key={governorate.id}
                                value={String(governorate.id)}
                            >
                                {governorate.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <FieldError message={errors?.governorate_id} />
            </label>

            <label className="space-y-2">
                <span className="text-sm font-medium">المدينة</span>
                <Select
                    value={cityId || undefined}
                    onValueChange={(value) => {
                        onFieldChange("city_id", value);
                    }}
                    disabled={
                        disabled || governorateId === "" || isLoadingCities
                    }
                >
                    <SelectTrigger>
                        <SelectValue
                            placeholder={
                                governorateId === ""
                                    ? "اختر المحافظة أولًا"
                                    : isLoadingCities
                                      ? "جارٍ تحميل المدن..."
                                      : "اختر المدينة"
                            }
                        />
                    </SelectTrigger>
                    <SelectContent>
                        {cities.map((city) => (
                            <SelectItem key={city.id} value={String(city.id)}>
                                {city.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <FieldError message={errors?.city_id} />
            </label>
        </div>
    );
}
