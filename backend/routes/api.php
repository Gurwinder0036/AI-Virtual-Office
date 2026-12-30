<?php

use App\Http\Controllers\Api\AiConfigController;
use App\Http\Controllers\Api\ApprovalController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\DepartmentController;
use App\Http\Controllers\Api\EmployeeController;
use App\Http\Controllers\Api\InternalController;
use App\Http\Controllers\Api\MeetingController;
use App\Http\Controllers\Api\MessageController;
use App\Http\Controllers\Api\OfficeController;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Controllers\Api\SettingsController;
use App\Http\Controllers\Api\TaskController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function () {
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/me', [AuthController::class, 'me']);
    });
});

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index']);
    Route::get('/analytics', [DashboardController::class, 'analytics'])->middleware('role:ceo,administrator');

    Route::get('/departments', [DepartmentController::class, 'index']);
    Route::post('/departments', [DepartmentController::class, 'store'])->middleware('role:ceo,administrator');
    Route::get('/departments/{department}', [DepartmentController::class, 'show']);
    Route::put('/departments/{department}', [DepartmentController::class, 'update'])->middleware('role:ceo,administrator');
    Route::delete('/departments/{department}', [DepartmentController::class, 'destroy'])->middleware('role:ceo,administrator');

    // Employees / Agents
    Route::get('/employees', [EmployeeController::class, 'index']);
    Route::post('/employees', [EmployeeController::class, 'store'])->middleware('role:ceo,administrator');
    Route::post('/employees/bulk-control', [EmployeeController::class, 'bulkControl'])->middleware('role:ceo,administrator');
    Route::get('/employees/tool-catalog', [EmployeeController::class, 'toolCatalog']);
    Route::get('/employees/{agent}', [EmployeeController::class, 'show']);
    Route::put('/employees/{agent}', [EmployeeController::class, 'update'])->middleware('role:ceo,administrator');
    Route::patch('/employees/{agent}', [EmployeeController::class, 'update'])->middleware('role:ceo,administrator');
    Route::delete('/employees/{agent}', [EmployeeController::class, 'destroy'])->middleware('role:ceo,administrator');
    Route::patch('/employees/{agent}/status', [EmployeeController::class, 'updateStatus'])->middleware('role:ceo,administrator');
    Route::get('/employees/{agent}/activity', [EmployeeController::class, 'activity']);
    Route::get('/employees/{agent}/status', [EmployeeController::class, 'status']);
    Route::post('/employees/{agent}/start', [EmployeeController::class, 'control'])->defaults('action', 'start')->middleware('role:ceo,administrator');
    Route::post('/employees/{agent}/stop', [EmployeeController::class, 'control'])->defaults('action', 'stop')->middleware('role:ceo,administrator');
    Route::post('/employees/{agent}/pause', [EmployeeController::class, 'control'])->defaults('action', 'pause')->middleware('role:ceo,administrator');
    Route::post('/employees/{agent}/resume', [EmployeeController::class, 'control'])->defaults('action', 'resume')->middleware('role:ceo,administrator');
    Route::post('/employees/{agent}/messages', [EmployeeController::class, 'sendMessage'])->middleware('role:ceo');

    // Agent aliases
    Route::get('/agents/{agent}/status', [EmployeeController::class, 'status']);
    Route::post('/agents/{agent}/start', [EmployeeController::class, 'control'])->defaults('action', 'start')->middleware('role:ceo,administrator');
    Route::post('/agents/{agent}/stop', [EmployeeController::class, 'control'])->defaults('action', 'stop')->middleware('role:ceo,administrator');
    Route::post('/agents/{agent}/pause', [EmployeeController::class, 'control'])->defaults('action', 'pause')->middleware('role:ceo,administrator');
    Route::post('/agents/{agent}/resume', [EmployeeController::class, 'control'])->defaults('action', 'resume')->middleware('role:ceo,administrator');
    Route::post('/agents/{agent}/message', [EmployeeController::class, 'sendMessage'])->middleware('role:ceo');

    // Projects
    Route::get('/projects', [ProjectController::class, 'index']);
    Route::post('/projects', [ProjectController::class, 'store'])->middleware('role:ceo');
    Route::get('/projects/{project}', [ProjectController::class, 'show']);
    Route::put('/projects/{project}', [ProjectController::class, 'update'])->middleware('role:ceo');
    Route::patch('/projects/{project}', [ProjectController::class, 'update'])->middleware('role:ceo');
    Route::delete('/projects/{project}', [ProjectController::class, 'destroy'])->middleware('role:ceo');
    Route::post('/projects/{project}/plan', [ProjectController::class, 'plan'])->middleware('role:ceo');
    Route::post('/projects/{project}/start', [ProjectController::class, 'start'])->middleware('role:ceo');
    Route::post('/projects/{project}/approve', [ProjectController::class, 'approve'])->middleware('role:ceo');
    Route::post('/projects/{project}/reject', [ProjectController::class, 'reject'])->middleware('role:ceo');
    Route::get('/projects/{project}/reports', [ProjectController::class, 'reports']);
    Route::get('/projects/{project}/report/download', [ProjectController::class, 'downloadReport']);
    Route::get('/projects/{project}/attachments', [ProjectController::class, 'attachments']);
    Route::post('/projects/{project}/attachments', [ProjectController::class, 'uploadAttachment'])->middleware('role:ceo');
    Route::get('/projects/{project}/attachments/{attachment}/download', [ProjectController::class, 'downloadAttachment']);
    Route::get('/projects/{project}/timeline', [ProjectController::class, 'timeline']);

    // Tasks
    Route::get('/tasks', [TaskController::class, 'index']);
    Route::post('/tasks', [TaskController::class, 'store'])->middleware('role:ceo');
    Route::get('/tasks/{task}', [TaskController::class, 'show']);
    Route::put('/tasks/{task}', [TaskController::class, 'update'])->middleware('role:ceo');
    Route::patch('/tasks/{task}', [TaskController::class, 'update'])->middleware('role:ceo');
    Route::post('/tasks/{task}/assign', [TaskController::class, 'assign'])->middleware('role:ceo');
    Route::put('/tasks/{task}/assign', [TaskController::class, 'assign'])->middleware('role:ceo');
    Route::post('/tasks/{task}/reassign', [TaskController::class, 'reassign'])->middleware('role:ceo');
    Route::post('/tasks/{task}/cancel', [TaskController::class, 'cancel'])->middleware('role:ceo');
    Route::post('/tasks/{task}/approve', [TaskController::class, 'approve'])->middleware('role:ceo');
    Route::post('/tasks/{task}/reject', [TaskController::class, 'reject'])->middleware('role:ceo');
    Route::post('/tasks/{task}/rework', [TaskController::class, 'reject'])->middleware('role:ceo');
    Route::post('/tasks/{task}/retry', [TaskController::class, 'retry'])->middleware('role:ceo');
    Route::get('/tasks/{task}/history', [TaskController::class, 'history']);
    Route::get('/tasks/{task}/deliverables/{index}/download', [TaskController::class, 'downloadDeliverable']);

    // Approvals
    Route::get('/approvals', [ApprovalController::class, 'index']);
    Route::get('/approvals/{approval}', [ApprovalController::class, 'show']);
    Route::post('/approvals/{approval}/approve', [ApprovalController::class, 'approve'])->middleware('role:ceo');
    Route::post('/approvals/{approval}/reject', [ApprovalController::class, 'reject'])->middleware('role:ceo');

    // Office
    Route::get('/office/layout', [OfficeController::class, 'layout']);
    Route::get('/office/positions', [OfficeController::class, 'positions']);
    Route::get('/office/events', [OfficeController::class, 'events']);
    Route::post('/office/movement-completed', [OfficeController::class, 'movementCompleted']);
    Route::post('/office/agents/{agent}/move', [OfficeController::class, 'moveAgent'])->middleware('role:ceo,administrator');

    // Messages / communication
    Route::get('/messages', [MessageController::class, 'index']);
    Route::post('/messages', [MessageController::class, 'store'])->middleware('role:ceo');
    Route::post('/messages/{message}/read', [MessageController::class, 'markRead']);
    Route::post('/messages/read-all', [MessageController::class, 'markAllRead']);
    Route::get('/conversations', [MessageController::class, 'conversations']);
    Route::get('/channels', [MessageController::class, 'channels']);

    // Meetings
    Route::get('/meetings', [MeetingController::class, 'index']);
    Route::post('/meetings', [MeetingController::class, 'store'])->middleware('role:ceo');
    Route::get('/meetings/{meeting}', [MeetingController::class, 'show']);
    Route::put('/meetings/{meeting}', [MeetingController::class, 'update'])->middleware('role:ceo');
    Route::patch('/meetings/{meeting}', [MeetingController::class, 'update'])->middleware('role:ceo');
    Route::post('/meetings/{meeting}/start', [MeetingController::class, 'start'])->middleware('role:ceo');
    Route::post('/meetings/{meeting}/end', [MeetingController::class, 'end'])->middleware('role:ceo');
    Route::post('/meetings/{meeting}/cancel', [MeetingController::class, 'cancel'])->middleware('role:ceo');
    Route::get('/meetings/{meeting}/summary', [MeetingController::class, 'summary']);

    // AI config
    Route::get('/ai/providers', [AiConfigController::class, 'providers'])->middleware('role:ceo,administrator');
    Route::post('/ai/providers', [AiConfigController::class, 'saveProvider'])->middleware('role:ceo');
    Route::delete('/ai/providers/{model}', [AiConfigController::class, 'deleteProvider'])->middleware('role:ceo');
    Route::post('/ai/providers/test', [AiConfigController::class, 'testProvider'])->middleware('role:ceo,administrator');
    Route::get('/ai/models', [AiConfigController::class, 'providers'])->middleware('role:ceo,administrator');
    Route::post('/ai/models', [AiConfigController::class, 'saveProvider'])->middleware('role:ceo');
    Route::get('/ai/routing', [AiConfigController::class, 'getRouting'])->middleware('role:ceo,administrator');
    Route::post('/ai/routing', [AiConfigController::class, 'saveRouting'])->middleware('role:ceo');
    Route::get('/ai/usage', [AiConfigController::class, 'usage'])->middleware('role:ceo,administrator');

    // Settings / health / logs / notifications
    Route::get('/health/services', [SettingsController::class, 'health']);
    Route::get('/activity-logs', [SettingsController::class, 'activityLogs'])->middleware('role:ceo,administrator');
    Route::get('/tool-executions', [SettingsController::class, 'toolExecutions'])->middleware('role:ceo,administrator');
    Route::get('/notifications', [SettingsController::class, 'notifications']);
    Route::post('/notifications/{id}/read', [SettingsController::class, 'markNotificationRead']);
    Route::post('/notifications/read-all', [SettingsController::class, 'markAllNotificationsRead']);
    Route::get('/settings', [SettingsController::class, 'settings'])->middleware('role:ceo,administrator');
    Route::put('/settings', [SettingsController::class, 'updateSettings'])->middleware('role:ceo,administrator');
});

Route::prefix('internal')->middleware('internal.token')->group(function () {
    Route::post('/executions/progress', [InternalController::class, 'progress']);
    Route::post('/executions/complete', [InternalController::class, 'complete']);
    Route::post('/tool-executions', [InternalController::class, 'toolExecution']);
    Route::post('/messages', [InternalController::class, 'message']);
    Route::post('/approvals', [InternalController::class, 'approval']);
});
