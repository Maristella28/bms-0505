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

class PasswordViewRequestMail extends Mailable
{
    use Queueable, SerializesModels;

    public $accountHolder;
    public $admin;
    public $request;
    public $approveUrl;
    public $denyUrl;

    /**
     * Create a new message instance.
     * $accountHolder can be Staff, Resident, or User object
     */
    public function __construct($accountHolder, User $admin, $request, $approveUrl, $denyUrl)
    {
        $this->accountHolder = $accountHolder;
        $this->admin = $admin;
        $this->request = $request;
        $this->approveUrl = $approveUrl;
        $this->denyUrl = $denyUrl;
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            from: env('MAIL_FROM_ADDRESS', 'brgymamatid.egovsystem@gmail.com'),
            subject: 'Password View Permission Request - Barangay e-Governance',
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            view: 'emails.password-view-request',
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
