<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Password View Permission Response</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f8f9fa;
        }
        .container {
            background-color: white;
            border-radius: 10px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            overflow: hidden;
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            text-align: center;
        }
        .header h1 {
            margin: 0;
            font-size: 24px;
            font-weight: 600;
        }
        .content {
            padding: 30px;
        }
        .status-badge {
            display: inline-block;
            padding: 8px 16px;
            border-radius: 20px;
            font-weight: 600;
            font-size: 14px;
            text-transform: uppercase;
            margin: 10px 0;
        }
        .status-approved {
            background-color: #d4edda;
            color: #155724;
            border: 1px solid #c3e6cb;
        }
        .status-denied {
            background-color: #f8d7da;
            color: #721c24;
            border: 1px solid #f5c6cb;
        }
        .info-box {
            background-color: #f8f9fa;
            border-left: 4px solid #007bff;
            padding: 15px;
            margin: 20px 0;
            border-radius: 0 5px 5px 0;
        }
        .footer {
            background-color: #f8f9fa;
            padding: 20px;
            text-align: center;
            color: #6c757d;
            font-size: 12px;
        }
        .btn {
            display: inline-block;
            padding: 12px 24px;
            background-color: #007bff;
            color: white;
            text-decoration: none;
            border-radius: 5px;
            font-weight: 600;
            margin: 20px 0;
        }
        .btn:hover {
            background-color: #0056b3;
        }
        @media only screen and (max-width: 600px) {
            body {
                padding: 10px;
            }
            .header {
                padding: 20px 15px;
            }
            .header h1 {
                font-size: 20px;
            }
            .content {
                padding: 20px 15px;
            }
            .btn {
                width: 100%;
                max-width: 100%;
                box-sizing: border-box;
                display: block;
                text-align: center;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🔐 Password View Permission Response</h1>
            <p>Barangay e-Governance System</p>
        </div>
        
        <div class="content">
            <h2>Dear {{ $admin->name }},</h2>
            
            <p>Your request to view the password for <strong>{{ $accountHolder->name ?? 'User' }}</strong> has been {{ $status === 'approved' ? 'approved' : 'denied' }}.</p>
            
            <div class="info-box">
                <h3>Request Details:</h3>
                <p><strong>Account:</strong> {{ $accountHolder->name ?? 'User' }} ({{ $accountHolder->email ?? 'N/A' }})</p>
                <p><strong>Status:</strong> 
                    <span class="status-badge status-{{ $status }}">
                        @if($status === 'approved')
                            ✅ Approved
                        @else
                            ❌ Denied
                        @endif
                    </span>
                </p>
            </div>
            
            @if($status === 'approved')
                <div class="info-box">
                    <h3>✅ Permission Granted</h3>
                    <p>The staff member has approved your request. You can now view their password through the staff management interface.</p>
                    @if($accountResponse)
                    <p><strong>Response:</strong> {{ $accountResponse }}</p>
                    @endif
                </div>
            @else
                <div class="info-box">
                    <h3>❌ Permission Denied</h3>
                    <p>The staff member has denied your request to view their password.</p>
                    @if($accountResponse)
                    <p><strong>Response:</strong> {{ $accountResponse }}</p>
                    @endif
                    <p>If you need to access this account, please contact the staff member directly or use the password reset functionality.</p>
                </div>
            @endif
            
            <div style="text-align: center; margin: 30px 0;">
                <a href="{{ env('APP_URL', 'http://localhost:5173') }}/admin/users" class="btn">
                    Go to Staff Management
                </a>
            </div>
            
            <p>Thank you for using the Barangay e-Governance System.</p>
            
            <p>Best regards,<br>
            <strong>Barangay Administration Team</strong></p>
        </div>
        
        <div class="footer">
            <p>This is an automated message. Please do not reply to this email.</p>
            <p>© {{ date('Y') }} Barangay e-Governance System. All rights reserved.</p>
        </div>
    </div>
</body>
</html>

