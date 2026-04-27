// Google Apps Script Configuration
export const GOOGLE_APPS_SCRIPT_CONFIG = {
  // Use environment variable for webhook URL, fallback to provided URL
  WEBHOOK_URL: (import.meta as any).env.VITE_GOOGLE_APPS_SCRIPT_WEBHOOK_URL || "https://script.google.com/macros/s/AKfycbwda_Qg5qKJAiJjZDTWop1j8DrE-S-c_roN3alD-xz_JrGSdWSJX502v0F7wzDgEsLr/exec",
  
  // Enable/disable Google Apps Script integration
  ENABLED: !!((import.meta as any).env.VITE_GOOGLE_APPS_SCRIPT_WEBHOOK_URL || "https://script.google.com/macros/s/AKfycbwda_Qg5qKJAiJjZDTWop1j8DrE-S-c_roN3alD-xz_JrGSdWSJX502v0F7wzDgEsLr/exec"),
  
  // Retry configuration
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // milliseconds
  
  // Timeout configuration
  TIMEOUT: 10000, // 10 seconds
};

// Visitor data transformation for Google Apps Script
export function transformVisitorDataForGAS(visitor: any) {
  return {
    id: visitor.id,
    name: visitor.name,
    comingFrom: visitor.comingFrom,
    whomToMeet: visitor.whomToMeet,
    contactNumber: visitor.contactNumber,
    email: visitor.email,
    checkInTime: visitor.checkInTime?.toDate ? visitor.checkInTime.toDate().toISOString() : visitor.checkInTime,
    checkOutTime: visitor.checkOutTime?.toDate ? visitor.checkOutTime.toDate().toISOString() : visitor.checkOutTime,
    status: visitor.status,
    selfie: visitor.selfie || null,
    timestamp: new Date().toISOString()
  };
}

// Send data to Google Apps Script webhook
export async function sendToGoogleAppsScript(visitorData: any): Promise<boolean> {
  if (!GOOGLE_APPS_SCRIPT_CONFIG.ENABLED || !GOOGLE_APPS_SCRIPT_CONFIG.WEBHOOK_URL || GOOGLE_APPS_SCRIPT_CONFIG.WEBHOOK_URL === "YOUR_GOOGLE_APPS_SCRIPT_URL_HERE") {
    console.log('Google Apps Script integration disabled or not configured');
    return false;
  }

  const transformedData = transformVisitorDataForGAS(visitorData);
  
  for (let attempt = 1; attempt <= GOOGLE_APPS_SCRIPT_CONFIG.RETRY_ATTEMPTS; attempt++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), GOOGLE_APPS_SCRIPT_CONFIG.TIMEOUT);

      const response = await fetch(GOOGLE_APPS_SCRIPT_CONFIG.WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(transformedData),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log('Google Apps Script response:', result);
      
      if (result.success) {
        return true;
      } else {
        throw new Error(result.error || 'Unknown error from Google Apps Script');
      }

    } catch (error) {
      console.error(`Google Apps Script attempt ${attempt} failed:`, error);
      
      if (attempt === GOOGLE_APPS_SCRIPT_CONFIG.RETRY_ATTEMPTS) {
        console.error('All Google Apps Script attempts failed');
        return false;
      }
      
      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, GOOGLE_APPS_SCRIPT_CONFIG.RETRY_DELAY * attempt));
    }
  }

  return false;
}
