<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Application Status Update</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            width: 100% !important;
            height: 100% !important;
            -webkit-text-size-adjust: 100%;
            -ms-text-size-adjust: 100%;
            background-color: #f8fafc;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            color: #334155;
            line-height: 1.6;
        }
        
        .email-wrapper {
            background-color: #f8fafc;
            padding: 40px 20px;
        }
        
        .email-content {
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            border-radius: 20px;
            overflow: hidden;
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
        }
        
        .header {
            background: linear-gradient(135deg, #6366f1 0%, #4338ca 100%);
            padding: 48px 40px;
            text-align: center;
            color: #ffffff;
        }
        
        .header-icon {
            font-size: 40px;
            margin-bottom: 16px;
        }
        
        .header h1 {
            margin: 0;
            font-size: 28px;
            font-weight: 800;
            letter-spacing: -0.025em;
        }
        
        .header p {
            margin: 8px 0 0;
            font-size: 16px;
            color: #e0e7ff;
            font-weight: 500;
        }
        
        .body {
            padding: 48px 40px;
        }
        
        .greeting {
            font-size: 24px;
            font-weight: 700;
            color: #1e293b;
            margin-bottom: 16px;
        }
        
        .status-section {
            text-align: center;
            padding: 32px;
            border-radius: 16px;
            margin: 32px 0;
        }
        
        .status-approved {
            background-color: #f0fdf4;
            border: 1px solid #bbf7d0;
        }
        
        .status-rejected {
            background-color: #fef2f2;
            border: 1px solid #fecaca;
        }
        
        .status-under_review {
            background-color: #eff6ff;
            border: 1px solid #bfdbfe;
        }
        
        .status-badge {
            display: inline-block;
            padding: 8px 20px;
            border-radius: 9999px;
            font-weight: 700;
            font-size: 14px;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            margin-bottom: 16px;
        }
        
        .badge-approved { background-color: #22c55e; color: #ffffff; }
        .badge-rejected { background-color: #ef4444; color: #ffffff; }
        .badge-under_review { background-color: #3b82f6; color: #ffffff; }
        
        .status-title {
            font-size: 20px;
            font-weight: 800;
            margin-bottom: 8px;
        }
        
        .status-approved .status-title { color: #15803d; }
        .status-rejected .status-title { color: #b91c1c; }
        .status-under_review .status-title { color: #1d4ed8; }
        
        .details-card {
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            padding: 24px;
            margin-bottom: 32px;
        }
        
        .details-title {
            font-size: 12px;
            font-weight: 700;
            color: #64748b;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            margin-bottom: 16px;
            display: block;
        }
        
        .detail-row {
            margin-bottom: 12px;
            display: flex;
            justify-content: bween;
            font-size: 14px;
        }
        
        .detail-label { color: #64748b; font-weight: 500; }
        .detail-value { color: #1e293b; font-weight: 600; text-align: right; margin-left: auto; }
        
        .btn {
            display: inline-block;
            background-color: #6366f1;
            color: #ffffff !important;
            padding: 16px 32px;
            border-radius: 12px;
            font-weight: 700;
            text-decoration: none;
            text-align: center;
            font-size: 16px;
            box-shadow: 0 4px 6px -1px rgba(99, 102, 241, 0.4);
            margin: 24px 0;
            transition: transform 0.2s;
        }
        
        .footer {
            padding: 40px;
            background-color: #f8fafc;
            border-top: 1px solid #e2e8f0;
            text-align: center;
            color: #94a3b8;
            font-size: 13px;
        }
        
        @media only screen and (max-width: 600px) {
            .email-wrapper { padding: 20px 10px; }
            .body { padding: 40px 24px; }
            .status-section { padding: 24px 16px; }
        }
    </style>
</head>
<body>
    <div class="email-wrapper">
        <div class="email-content">
            <div class="header">
                <div class="header-icon">🏛️</div>
                <h1>Barangay e-Governance</h1>
                <p>Application Status Notification</p>
            </div>
            
            <div class="body">
                <div class="greeting">Hello {{ $user->name ?? 'Resident' }},</div>
                <p>We've processed an update regarding your recent program application. Below are the current details and the status of your submission.</p>
                
                <div class="details-card">
                    <span class="details-title">Application Information</span>
                    <div class="detail-row">
                        <span class="detail-label">Application ID</span>
                        <span class="detail-value">#{{ $submission->id }}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Program</span>
                        <span class="detail-value">{{ $submission->form->title ?? 'N/A' }}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Date Submitted</span>
                        <span class="detail-value">{{ $submission->submitted_at->format('F j, Y') }}</span>
                    </div>
                </div>
                
                <!-- Status Section -->
                <div class="status-section status-{{ $status }}">
                    <span class="status-badge badge-{{ $status }}">
                        {{ str_replace('_', ' ', $status) }}
                    </span>
                    
                    @if($status === 'approved')
                        <div class="status-title">🎉 Congratulations!</div>
                        <p style="margin: 0; color: #166534;">Your application has been approved. You can now access your benefits through your resident portal.</p>
                    @elseif($status === 'rejected')
                        <div class="status-title">Application Update</div>
                        <p style="margin: 0; color: #991b1b;">Unfortunately, your application was not approved at this time.</p>
                        @if($adminNotes)
                            <div style="margin-top: 20px; padding: 16px; background-color: #ffffff; border-radius: 8px; font-style: italic; font-size: 14px; color: #7f1d1d; border: 1px dashed #fca5a5;">
                                " {{ $adminNotes }} "
                            </div>
                        @endif
                    @elseif($status === 'under_review')
                        <div class="status-title">Review in Progress</div>
                        <p style="margin: 0; color: #1e40af;">Our team is currently reviewing your application. We will notify you once a decision is made.</p>
                    @endif
                </div>
                
                <div style="text-align: center; margin-top: 40px;">
                    <a href="{{ env('APP_URL', 'http://localhost:5173') }}/residents/my-benefits" class="btn">
                        View Application Status
                    </a>
                </div>
                
                <p style="margin-top: 40px; font-size: 14px; color: #64748b;">
                    If you have any questions regarding this update, please contact the Barangay Administration office during regular business hours.
                </p>
                
                <p style="font-size: 14px; font-weight: 600; color: #1e293b; margin-bottom: 0;">
                    Best regards,<br>
                    <span style="color: #6366f1;">Barangay Administration Team</span>
                </p>
            </div>
            
            <div class="footer">
                <p style="margin-bottom: 12px;">© {{ date('Y') }} Barangay e-Governance System. All rights reserved.</p>
                <p style="font-size: 11px;">This is an automated system notification. Please do not reply directly to this email as the inbox is not monitored.</p>
            </div>
        </div>
    </div>
</body>
</html>
