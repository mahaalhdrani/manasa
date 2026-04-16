<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" dir="{{ app()->getLocale() === 'ar' ? 'rtl' : 'ltr' }}"
    @class(['dark' => ($appearance ?? 'system') == 'dark'])>

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">

    {{-- Inline script to detect system dark mode preference and apply it immediately --}}

    <script>
        (function() {
            const appearance = '{{ $appearance ?? 'system' }}';

            if (appearance === 'system') {
                const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

                if (prefersDark) {
                    document.documentElement.classList.add('dark');
                }
            }
        })();
    </script>




    {{-- Inline style to set the HTML background color based on our theme in app.css --}}
    <style>
        html {
            background-color: oklch(1 0 0);
        }

        html.dark {
            background-color: oklch(0.145 0 0);
        }
    </style>

    {{-- @if (app()->getLocale() === 'en') --}}
    {{-- Arabic font (Tajawal or Cairo) --}}
    <link href="https://fonts.bunny.net/css?family=cairo:300,400,600,700,900" rel="stylesheet" />

    <style>
        body {
            font-family: 'Cairo', sans-serif;
        }
    </style>

    {{-- @else --}}
    {{-- English/Latin font --}}
    {{--
    <link href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600" rel="stylesheet" />
    <style>
        body {
            font-family: 'Instrument Sans', ui-sans-serif, system-ui, sans-serif;
        }
    </style> --}}
    {{-- @endif --}}
    <title inertia>{{ config('app.name', 'Laravel') }}</title>

    <link rel="icon" href="/favicon.ico" sizes="any">
    <link rel="icon" href="/favicon.svg" type="image/svg+xml">
    <link rel="apple-touch-icon" href="/apple-touch-icon.png">

    <link rel="preconnect" href="https://fonts.bunny.net">
    <link href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600" rel="stylesheet" />
    <meta name="google-site-verification" content="RUDLnC26ezG3XD1NJrs9m-L4ZJFDZtimW-R5sutjUyg" />
    @routes

    @viteReactRefresh
    @vite(['resources/js/app.tsx'])
    @inertiaHead
</head>

<body class="font-sans antialiased {{ app()->getLocale() === 'ar' ? 'text-right' : 'text-left' }}" dir="{{ app()->getLocale() === 'ar' ? 'rtl' : 'ltr' }}">
    @inertia
</body>

</html>










{{-- <!doctype html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>@yield('title', config('app.name'))</title>
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body class="min-h-screen bg-slate-50 text-slate-900">
@php($authenticatedUser = auth()->user())
<header class="border-b border-slate-200 bg-white">
    <div class="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <div class="flex items-center gap-6">
            <a class="text-lg font-semibold" href="{{ route('home') }}">Crafts Platform</a>
            <nav class="flex items-center gap-4 text-sm">
                @if ($authenticatedUser !== null)
                    <a class="hover:text-slate-700" href="{{ route('dashboard') }}">Dashboard</a>

                    @if ($authenticatedUser->hasRole(\App\Enums\UserRole::Admin))
                        <a class="hover:text-slate-700" href="{{ route('admin.users.index') }}">Admin Users</a>
                    @endif

                    @if ($authenticatedUser->hasRole(\App\Enums\UserRole::Craftsman))
                        <a class="hover:text-slate-700" href="{{ route('craftsman.dashboard') }}">Craftsman</a>
                    @endif
                @endif
            </nav>
        </div>

        <div class="flex items-center gap-3 text-sm">
            @if ($authenticatedUser === null)
                <a class="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-100" href="{{ route('login') }}">Login</a>
                <a class="rounded-md bg-slate-900 px-3 py-1.5 text-white hover:bg-slate-700" href="{{ route('register') }}">Register</a>
            @else
                <span class="text-slate-600">{{ $authenticatedUser->profile?->name ?? $authenticatedUser->name }}</span>

                <form method="POST" action="{{ route('logout') }}">
                    @csrf
                    <button class="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-100" type="submit">Logout</button>
                </form>
            @endif
        </div>
    </div>
</header>

<main class="mx-auto max-w-6xl px-4 py-8">
    @if (session('status'))
        <div class="mb-6 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {{ session('status') }}
        </div>
    @endif

    @yield('content')
</main>
</body>
</html> --}}
