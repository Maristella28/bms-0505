<?php

use App\Models\User;
use Illuminate\Support\Facades\Hash;

require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$email = 'celismasalve@gmail.com';
$newPassword = 'Password123!';

$user = User::where('email', $email)->first();

if ($user) {
    $hashed = Hash::make($newPassword);
    $user->password = $hashed;
    $saved = $user->save();
    
    if ($saved) {
        echo "Password reset successfully for $email\n";
        echo "New Password: $newPassword\n";
        echo "New Hash stored: " . $user->password . "\n";
        echo "Verification check: " . (Hash::check($newPassword, $user->password) ? 'SUCCESS' : 'FAILED') . "\n";
    } else {
        echo "FAILED to save user model.\n";
    }
} else {
    echo "User not found: $email\n";
}
