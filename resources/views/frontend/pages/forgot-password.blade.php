@extends('frontend.layouts.standalone')

@section('title', 'MATRA - Lupa password')

@push('head-scripts')
<script src="{{ asset('assets/js/auth.js') }}" defer></script>
<script src="{{ asset('assets/js/ui.js') }}" defer></script>
<script src="{{ asset('assets/js/password.js') }}" defer></script>
@endpush

@section('content')
    @include('frontend.components.password-form', ['mode' => 'forgot'])
@endsection
