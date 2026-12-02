<?php

namespace App\Models\Concerns;

use App\Notifications\PanelResetPasswordNotification;

trait HasPanelAuthentication
{
    public function isActive(): bool
    {
        return $this->status === 'active';
    }

    public function sendPasswordResetNotification($token): void
    {
        $this->notify(new PanelResetPasswordNotification(
            token: $token,
            panel: static::PANEL_KEY,
            panelLabel: static::PANEL_LABEL,
            broker: static::PASSWORD_BROKER,
        ));
    }
}

