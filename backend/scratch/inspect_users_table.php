<?php
require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

$columns = Schema::getColumnListing('users');
echo "Columns in 'users' table:\n";
print_r($columns);

$res = DB::table('users')->limit(1)->first();
echo "\nFirst user raw data:\n";
print_r($res);
