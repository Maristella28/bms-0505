<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Official Barangay Notice - Case {{ $case_number }}</title>
    <style>
        /* Base styles for email compatibility */
        body {
            margin: 0;
            padding: 0;
            width: 100% !important;
            height: 100% !important;
            -webkit-text-size-adjust: 100%;
            -ms-text-size-adjust: 100%;
            background-color: #f3f4f6;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            color: #1f2937;
            line-height: 1.6;
        }
        
        table {
            border-spacing: 0;
            border-collapse: collapse;
            width: 100%;
        }
        
        img {
            border: 0;
            -ms-interpolation-mode: bicubic;
        }
        
        .email-wrapper {
            background-color: #f3f4f6;
            padding: 40px 20px;
        }
        
        .email-content {
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
        }
        
        .header {
            background: linear-gradient(135deg, #059669 0%, #065f46 100%);
            padding: 40px 30px;
            text-align: center;
            color: #ffffff;
        }
        
        .header-logo {
            font-size: 28px;
            font-weight: 800;
            letter-spacing: -0.025em;
            margin-bottom: 8px;
            text-transform: uppercase;
        }
        
        .header-subtitle {
            font-size: 14px;
            font-weight: 500;
            color: #d1fae5;
            text-transform: uppercase;
            letter-spacing: 0.1em;
        }
        
        .body {
            padding: 40px 30px;
        }
        
        .greeting {
            font-size: 24px;
            font-weight: 700;
            color: #111827;
            margin-bottom: 24px;
        }
        
        .intro-text {
            font-size: 16px;
            color: #4b5563;
            margin-bottom: 32px;
        }
        
        .card {
            background-color: #f9fafb;
            border: 1px solid #e5e7eb;
            border-radius: 12px;
            padding: 24px;
            margin-bottom: 32px;
        }
        
        .card-header {
            font-size: 12px;
            font-weight: 700;
            color: #6b7280;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            margin-bottom: 16px;
            display: block;
        }
        
        .info-row {
            margin-bottom: 12px;
            display: flex;
            align-items: center;
        }
        
        .info-label {
            font-weight: 600;
            color: #374151;
            width: 140px;
            font-size: 14px;
        }
        
        .info-value {
            color: #4b5563;
            font-size: 14px;
        }
        
        .notice-badge {
            background-color: #fee2e2;
            color: #991b1b;
            padding: 12px 16px;
            border-radius: 8px;
            font-weight: 700;
            font-size: 15px;
            text-align: center;
            margin-bottom: 32px;
            border: 1px solid #fecaca;
        }
        
        .appointment-box {
            background-color: #ecfdf5;
            border: 1px solid #a7f3d0;
            border-radius: 12px;
            padding: 24px;
            margin-bottom: 32px;
            text-align: center;
        }
        
        .appointment-title {
            color: #065f46;
            font-weight: 700;
            font-size: 18px;
            margin-bottom: 16px;
        }
        
        .appointment-datetime {
            font-size: 20px;
            font-weight: 800;
            color: #047857;
            margin-bottom: 8px;
        }
        
        .important-instructions {
            margin-bottom: 32px;
        }
        
        .instruction-title {
            font-size: 16px;
            font-weight: 700;
            color: #111827;
            margin-bottom: 16px;
        }
        
        .instruction-list {
            margin: 0;
            padding: 0;
            list-style-type: none;
        }
        
        .instruction-item {
            position: relative;
            padding-left: 24px;
            margin-bottom: 12px;
            font-size: 14px;
            color: #4b5563;
        }
        
        .instruction-item:before {
            content: "•";
            position: absolute;
            left: 0;
            color: #059669;
            font-weight: bold;
            font-size: 20px;
            line-height: 1;
            top: 2px;
        }
        
        .action-button {
            display: inline-block;
            background-color: #059669;
            color: #ffffff !important;
            padding: 16px 32px;
            border-radius: 8px;
            font-weight: 700;
            text-decoration: none;
            text-align: center;
            font-size: 16px;
            transition: background-color 0.2s;
            margin: 24px 0;
        }
        
        .footer {
            padding: 40px 30px;
            background-color: #f9fafb;
            border-top: 1px solid #e5e7eb;
            text-align: center;
            color: #6b7280;
            font-size: 13px;
        }
        
        .footer-address {
            margin-bottom: 16px;
            line-height: 1.5;
        }
        
        .footer-legal {
            font-size: 11px;
            color: #9ca3af;
            margin-top: 24px;
        }
        
        @media only screen and (max-width: 600px) {
            .email-wrapper {
                padding: 20px 10px;
            }
            .body {
                padding: 30px 20px;
            }
            .info-label {
                width: 100px;
            }
        }
    </style>
</head>
<body>
    <div class="email-wrapper">
        <div class="email-content">
            <!-- Header -->
            <div class="header">
                <div class="header-logo">BARANGAY HALL</div>
                <div class="header-subtitle">Official Notice of Required Appearance</div>
            </div>
            
            <!-- Body -->
            <div class="body">
                <div class="greeting">Dear {{ $respondent_name }},</div>
                
                <p class="intro-text">
                    This is an official formal notification regarding a matter filed with the Barangay Justice System. 
                    You are hereby required to appear at the Barangay Hall for a mediation proceeding.
                </p>
                
                <div class="notice-badge">
                    REQUIRED APPEARANCE NOTICE
                </div>
                
                <!-- Case Information Card -->
                <div class="card">
                    <span class="card-header">Case Details</span>
                    <div class="info-row">
                        <span class="info-label">Case Number:</span>
                        <span class="info-value">#{{ $case_number }}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Complaint Type:</span>
                        <span class="info-value">{{ $complaint_type }}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Complainant:</span>
                        <span class="info-value">{{ $complainant_name }}</span>
                    </div>
                </div>
                
                <!-- Appointment Box -->
                <div class="appointment-box">
                    <div class="appointment-title">Scheduled Hearing Details</div>
                    <div class="appointment-datetime">{{ date('F j, Y', strtotime($appointment_date)) }}</div>
                    <div style="font-size: 18px; font-weight: 600; color: #059669;">at {{ $appointment_time }}</div>
                    <div style="margin-top: 12px; color: #4b5563; font-size: 14px;">
                        Location: <strong>{{ $barangay_hall_address }}</strong>
                    </div>
                </div>
                
                @if($custom_message)
                <div class="card" style="border-left: 4px solid #f59e0b; background-color: #fffbeb;">
                    <span class="card-header" style="color: #b45309;">Additional Administrator Notes</span>
                    <p style="font-size: 14px; color: #78350f; margin: 0;">{{ $custom_message }}</p>
                </div>
                @endif
                
                <!-- Important Instructions -->
                <div class="important-instructions">
                    <div class="instruction-title">Important Instructions</div>
                    <ul class="instruction-list">
                        <li class="instruction-item">Please present this notice and a <strong>valid government-issued ID</strong> upon arrival.</li>
                        <li class="instruction-item">Arrive at least <strong>15 minutes early</strong> to complete the required documentation.</li>
                        <li class="instruction-item">Bring any <strong>relevant evidence or documents</strong> that support your position.</li>
                        <li class="instruction-item">Your attendance is mandatory. Failure to appear without valid cause may result in further legal proceedings.</li>
                    </ul>
                </div>
                
                <p class="intro-text" style="font-size: 14px; color: #6b7280; margin-bottom: 0;">
                    Your cooperation is essential for the peaceful and fair resolution of this matter in accordance with the Lupon Tagapamayapa procedures.
                </p>
            </div>
            
            <!-- Footer -->
            <div class="footer">
                <div class="footer-address">
                    <strong>BARANGAY HALL OFFICE</strong><br>
                    {{ $barangay_hall_address }}<br>
                    Contact: {{ $contact_number }}
                </div>
                
                <div class="footer-legal">
                    This is an automated legal notification from the Barangay e-Governance System. 
                    Please do not reply to this email address.<br>
                    Generated on {{ date('F j, Y') }} at {{ date('g:i A') }}
                </div>
                
                <div style="margin-top: 24px; font-weight: 600; font-size: 12px; color: #374151;">
                    © {{ date('Y') }} Barangay Hall. All rights reserved.
                </div>
            </div>
        </div>
    </div>
</body>
</html>
