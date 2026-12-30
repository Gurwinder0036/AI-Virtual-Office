<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>AI Virtual Office</title>
    <link rel="icon" type="image/svg+xml" href="/assets/office/images/logo.svg">
    <link rel="stylesheet" href="/assets/office/app.css">
</head>
<body>
    <div id="app"></div>
    <script>
        window.AIO_CONFIG = {
            apiBase: '/api',
            user: null,
            reverb: {
                key: @json(config('broadcasting.connections.reverb.key')),
                host: @json(config('broadcasting.connections.reverb.options.host') ?: request()->getHost()),
                port: @json((int) (config('broadcasting.connections.reverb.options.port') ?: 8080)),
                scheme: @json(config('broadcasting.connections.reverb.options.scheme') ?: 'http')
            },
            isLocal: @json(config('app.env') === 'local')@if(config('app.env') === 'local')
            , demoCredentials: {
                email: @json(env('CEO_DEFAULT_EMAIL', 'ceo@example.com')),
                password: @json(env('CEO_DEFAULT_PASSWORD'))
            }@endif
        };
    </script>
    <script type="module" src="/assets/office/app.js"></script>
</body>
</html>
