<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(): Response
    {
        $users = User::query()
            ->with('roles:id,name')
            ->latest()
            ->paginate(15)
            ->through(function (User $user): array {
                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'phone' => $user->phone,
                    'is_active' => (bool) $user->is_active,
                    'roles' => $user->roles
                        ->pluck('name')
                        ->values()
                        ->all(),
                ];
            });

        return Inertia::render('admin/users/index', [
            'users' => $users,
        ]);
    }
}
