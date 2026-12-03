<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class SchoolNotificationMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public readonly string $mailSubject,
        public readonly string $mailBody,
        public readonly string $schoolName = 'SchoolOS',
        public readonly ?string $actionUrl = null
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: $this->mailSubject,
        );
    }

    public function content(): Content
    {
        return new Content(
            htmlString: $this->buildHtml(),
            textString: $this->mailBody . ($this->actionUrl ? "\n\nOpen: {$this->actionUrl}" : ''),
        );
    }

    private function buildHtml(): string
    {
        $title = e($this->mailSubject);
        $body = nl2br(e($this->mailBody));
        $school = e($this->schoolName);
        $button = $this->actionUrl
            ? '<p style="margin-top:20px;"><a href="' . e($this->actionUrl) . '" style="background:#2563eb;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:600;display:inline-block;">View in SchoolOS</a></p>'
            : '';

        return "<div style=\"font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#f8fafc;border-radius:12px;\">"
            . "<h2 style=\"color:#0f172a;margin-top:0;\">{$school}</h2>"
            . "<h3 style=\"color:#1e293b;\">{$title}</h3>"
            . "<div style=\"color:#334155;line-height:1.6;\">{$body}</div>"
            . $button
            . "<p style=\"margin-top:24px;font-size:12px;color:#64748b;\">Automated notification from {$school}.</p>"
            . '</div>';
    }
}
