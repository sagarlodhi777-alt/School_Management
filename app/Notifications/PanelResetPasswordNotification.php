<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class PanelResetPasswordNotification extends Notification
{
    use Queueable;

    public function __construct(
        public readonly string $token,
        public readonly string $panel,
        public readonly string $panelLabel,
        public readonly string $broker,
    ) {}

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $url = url(route("{$this->panel}.password.reset", [
            'token' => $this->token,
            'email' => $notifiable->getEmailForPasswordReset(),
        ], false));

        $expireMinutes = config("auth.passwords.{$this->broker}.expire", 60);

        return (new MailMessage)
            ->subject("{$this->panelLabel} Password Reset Request")
            ->greeting("Hello {$notifiable->name},")
            ->line("We received a request to reset the password for your {$this->panelLabel} account.")
            ->action('Reset Password', $url)
            ->line("This password reset link will expire in {$expireMinutes} minutes.")
            ->line('If you did not request a password reset, no further action is required.');
    }
}

