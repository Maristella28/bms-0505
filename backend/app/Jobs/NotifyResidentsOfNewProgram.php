<?php

namespace App\Jobs;

use App\Models\Program;
use App\Models\User;
use App\Notifications\ProgramCreatedNotification;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Notification;

class NotifyResidentsOfNewProgram implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected $program;

    /**
     * Create a new job instance.
     */
    public function __construct(Program $program)
    {
        $this->program = $program;
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        try {
            $notification = new ProgramCreatedNotification($this->program);
            
            // Chunking to handle large numbers of residents without memory issues
            User::whereIn('role', ['resident', 'residents'])
                ->whereNotNull('email')
                ->chunk(100, function ($users) use ($notification) {
                    Notification::send($users, $notification);
                });

            Log::info('Background job: Program notifications sent to all residents', [
                'program_id' => $this->program->id
            ]);
        } catch (\Exception $e) {
            Log::error('Background job failed: Failed to send program notifications', [
                'program_id' => $this->program->id,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }
}
