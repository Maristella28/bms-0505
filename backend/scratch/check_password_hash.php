<?php

use App\Models\User;
use Illuminate\Support\Facades\Hash;

require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$email = 'celismasalve@gmail.com';
$user = User::where('email', $email)->first();

if ($user) {
    echo "User: " . $user->email . "\n";
    echo "Password Hash: " . $user->password . "\n";
    echo "Matches 'Password123!': " . (Hash::check('Password123!', $user->password) ? 'YES' : 'NO') . "\n";
    
    // Check if there are other users with the same email (unlikely but worth checking)
    $allUsers = User::where('email', $email)->get();
    echo "Total users with this email: " . $allUsers->count() . "\n";
} else {
    echo "User not found: $email\n";
}
