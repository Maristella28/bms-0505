<?php

namespace App\Mail;

use App\Models\Staff;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class PasswordViewResponseMail extends Mailable
{
    use Queueable, SerializesModels;

    public $accountHolder;
    public $admin;
    public $status;
    public $accountResponse;

    /**
     * Create a new message instance.
     * $accountHolder can be Staff, Resident, or User object
     */
    public function __construct($accountHolder, User $admin, string $status, string $accountResponse = null)
    {
        $this->accountHolder = $accountHolder;
        $this->admin = $admin;
        $this->status = $status; // 'approved' or 'denied'
        $this->accountResponse = $accountResponse;
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        $subject = $this->status === 'approved' 
            ? 'Password View Permission Approved - Barangay e-Governance'
            : 'Password View Permission Denied - Barangay e-Governance';

        return new Envelope(
            from: env('MAIL_FROM_ADDRESS', 'brgymamatid.egovsystem@gmail.com'),
            subject: $subject,
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            view: 'emails.password-view-response',
        );
    }

    /**
     * Get the attachments for the message.
     *
     * @return array<int, \Illuminate\Mail\Mailables\Attachment>
     */
    public function attachments(): array
    {
        return [];
    }
}
