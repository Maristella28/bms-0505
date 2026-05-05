<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Password View Permission Request</title>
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
        .info-box {
            background-color: #f8f9fa;
            border-left: 4px solid #007bff;
            padding: 15px;
            margin: 20px 0;
            border-radius: 0 5px 5px 0;
        }
        .warning-box {
            background-color: #fff3cd;
            border: 1px solid #ffeaa7;
            border-radius: 5px;
            padding: 15px;
            margin: 20px 0;
        }
        .warning-box h4 {
            margin: 0 0 10px 0;
            color: #856404;
            font-size: 14px;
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
            color: white;
            text-decoration: none;
            border-radius: 5px;
            font-weight: 600;
            margin: 10px 5px;
            text-align: center;
        }
        .btn-approve {
            background-color: #28a745;
        }
        .btn-approve:hover {
            background-color: #218838;
        }
        .btn-deny {
            background-color: #dc3545;
        }
        .btn-deny:hover {
            background-color: #c82333;
        }
        .button-container {
            text-align: center;
            margin: 30px 0;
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
                margin: 10px 0;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🔐 Password View Permission Request</h1>
            <p>Barangay e-Governance System</p>
        </div>
        
        <div class="content">
            <h2>Dear {{ $accountHolder->name ?? 'User' }},</h2>
            
            <p>An administrator has requested permission to view your account password.</p>
            
            <div class="info-box">
                <h3>Request Details:</h3>
                <p><strong>Requested By:</strong> {{ $admin->name }} ({{ $admin->email }})</p>
                <p><strong>Requested At:</strong> {{ $request->requested_at->format('F j, Y \a\t g:i A') }}</p>
                @if($request->reason)
                <p><strong>Reason:</strong> {{ $request->reason }}</p>
                @endif
            </div>
            
            <div class="warning-box">
                <h4>⚠️ Important Security Notice</h4>
                <p>By approving this request, you are granting the administrator permission to view your account password. This action should only be approved if you trust the requesting administrator and understand the security implications.</p>
            </div>
            
            <p>Please review this request and choose one of the following options:</p>
            
            <div class="button-container">
                <a href="{{ $approveUrl }}" class="btn btn-approve">
                    ✅ Approve Request
                </a>
                <a href="{{ $denyUrl }}" class="btn btn-deny">
                    ❌ Deny Request
                </a>
            </div>
            
            <p><strong>Note:</strong> If you did not expect this request, please deny it and contact your system administrator immediately.</p>
            
            <p>Thank you for your attention to this security matter.</p>
            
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

