function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Sheet1");

    const row = [
      data.id || "",
      data.name || "",
      data.email || "",
      data.contactNumber || "",   // ✅ fixed
      data.comingFrom || "",      // ✅ added
      data.whomToMeet || "",      // ✅ added
      data.status || "",
      data.checkInTime ? new Date(data.checkInTime) : "",
      data.checkOutTime ? new Date(data.checkOutTime) : "",
      data.selfie || "",
      data.timestamp || ""
    ];

    sheet.appendRow(row);

    return ContentService
      .createTextOutput(JSON.stringify({ success: true })) // ✅ IMPORTANT
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, error: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
