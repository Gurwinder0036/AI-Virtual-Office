<?php

use Illuminate\Support\Facades\Route;

Route::get('/{any?}', function () {
    return view('office');
})->where('any', '^(?!api|broadcasting|sanctum|up).*$');
