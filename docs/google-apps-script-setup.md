# Google Apps Script Integration Setup Guide

This guide will help you set up the Google Apps Script integration for the Visitor Management System.

## Overview

The integration allows your visitor management system to:
- Log visitor data to Google Sheets
- Send email notifications for check-ins/check-outs
- Track visitor statistics
- Create automated workflows

## Step 1: Set up Google Apps Script

1. **Open Google Apps Script**
   - Go to [script.google.com](https://script.google.com)
   - Click "New Project"

2. **Copy the Code**
   - Copy the contents of `google-apps-script/visitor-webhook.gs`
   - Paste it into the Google Apps Script editor

3. **Configure the Script**
   - Replace `YOUR_SPREADSHEET_ID_HERE` with your Google Sheet ID
   - Replace `ADMIN_EMAIL` with your admin email address

4. **Create Google Sheet**
   - Create a new Google Sheet named "Visitor Management"
   - Copy the Sheet ID from the URL (e.g., `https://docs.google.com/spreadsheets/d/SPREADSHEET_ID_HERE/edit`)
   - Update the SPREADSHEET_ID in the script

5. **Deploy as Web App**
   - Click "Deploy" > "New Deployment"
   - Select "Web App" as the deployment type
   - Set "Execute as: Me" (your Google account)
   - Set "Who has access: Anyone" (for webhook access)
   - Click "Deploy"
   - Copy the Web app URL

## Step 2: Configure Environment Variables

1. **Update .env file**
   ```bash
   # Add this to your .env file
   VITE_GOOGLE_APPS_SCRIPT_WEBHOOK_URL="YOUR_WEB_APP_URL_HERE"
   ```

2. **Or update .env.example** (already done)
   ```bash
   GOOGLE_APPS_SCRIPT_WEBHOOK_URL="YOUR_GOOGLE_APPS_SCRIPT_URL_HERE"
   ```

## Step 3: Test the Integration

1. **Start your application**
   ```bash
   npm run dev
   ```

2. **Test check-in**
   - Fill out the visitor form
   - Submit a check-in
   - Check your Google Sheet for the new entry

3. **Test check-out**
   - Use the check-out functionality
   - Verify the visitor status updates in the sheet

## Features

### Automatic Logging
- All visitor check-ins and check-outs are automatically logged
- Data includes: name, contact info, check-in/out times, status

### Email Notifications
- Check-in notifications sent to admin email
- Check-out notifications with visit summary

### Statistics
- Total visitor count
- Currently checked-in visitors
- Today's visitor count

### Error Handling
- Automatic retry for failed requests
- Graceful fallback if Google Apps Script is unavailable
- Detailed error logging

## Customization

### Modify Email Templates
Edit the `sendCheckInNotification` and `sendCheckOutNotification` functions in the Google Apps Script to customize email content.

### Add More Data Fields
1. Update the Visitor interface in `src/types.ts`
2. Update the `logVisitorToSheet` function in Google Apps Script
3. Update the `transformVisitorDataForGAS` function

### Custom Workflows
Add custom logic to the Google Apps Script for:
- Slack notifications
- Calendar events
- Badge printing integration
- Custom reports

## Troubleshooting

### Common Issues

1. **"Webhook URL not configured" error**
   - Make sure `VITE_GOOGLE_APPS_SCRIPT_WEBHOOK_URL` is set in your environment
   - Restart your development server after changing environment variables

2. **"Permission denied" error**
   - Ensure the Google Apps Script web app is deployed with "Anyone" access
   - Check that the web app URL is correct

3. **No data in Google Sheet**
   - Verify the SPREADSHEET_ID is correct
   - Check the Google Apps Script execution logs
   - Ensure the sheet name matches exactly

### Debug Mode
To debug the integration, temporarily enable it in development:
```typescript
// In src/config/google-apps-script.ts
ENABLED: true, // Force enable for debugging
```

## Security Considerations

- The webhook URL should be kept secret
- Consider adding authentication tokens for additional security
- Regularly review the Google Apps Script permissions
- Monitor the execution logs for suspicious activity

## Advanced Features

### Multi-Sheet Organization
Modify the script to use different sheets for different purposes:
- Active visitors
- Historical data
- Daily summaries

### Automated Reports
Add scheduled triggers in Google Apps Script to:
- Generate daily/weekly reports
- Send summary emails
- Archive old data

### Integration with Other Google Services
- Google Calendar for meeting schedules
- Google Drive for document storage
- Google Forms for pre-registration
