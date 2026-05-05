<?php

use App\Models\User;
use Illuminate\Support\Facades\Hash;

require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$user = User::whereNotNull('plain_password')->latest()->first();

if ($user) {
    echo "Recent User with Plain Password found:\n";
    echo "ID: " . $user->id . "\n";
    echo "Name: " . $user->name . "\n";
    echo "Email: " . $user->email . "\n";
    echo "Role: " . $user->role . "\n";
    echo "Plain Password: " . $user->plain_password . "\n";
    echo "Email Verified At: " . ($user->email_verified_at ?: 'Not Verified') . "\n";
} else {
    echo "No user with plain_password found\n";
}
