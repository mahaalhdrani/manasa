<?php

namespace App\Enums;

enum UserRole: string
{
    case Admin = 'admin';
    case Craftsman = 'craftsman';
    case Customer = 'customer';

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_map(static fn (self $role): string => $role->value, self::cases());
    }
}
