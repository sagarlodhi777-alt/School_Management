<?php

namespace App\Services\Tenancy;

use App\Models\Tenant;

class TenantContext
{
    private static ?Tenant $currentTenant = null;

    public static function setTenant(?Tenant $tenant): void
    {
        static::$currentTenant = $tenant;
    }

    public static function setById(?int $tenantId): void
    {
        if ($tenantId === null) {
            static::$currentTenant = null;

            return;
        }

        static::$currentTenant = Tenant::find($tenantId);
    }

    public static function tenant(): ?Tenant
    {
        return static::$currentTenant;
    }

    public static function id(): ?int
    {
        return static::$currentTenant?->id;
    }

    public static function clear(): void
    {
        static::$currentTenant = null;
    }

    /**
     * Execute a callback within a specific tenant context, then restore the previous context.
     */
    public static function runForTenant(?int $tenantId, callable $callback): mixed
    {
        $previous = static::$currentTenant;
        static::setById($tenantId);

        try {
            return $callback();
        } finally {
            static::$currentTenant = $previous;
        }
    }

    /**
     * Execute a callback without global tenant scoping (for Super Admin / platform operations).
     */
    public static function withoutTenant(callable $callback): mixed
    {
        $previous = static::$currentTenant;
        static::$currentTenant = null;

        try {
            return $callback();
        } finally {
            static::$currentTenant = $previous;
        }
    }
}
